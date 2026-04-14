import {
  Injectable,
  Logger,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import type { ReportExtraction, ExtractedData } from '@medi-track/types'
import { PrismaService } from '../prisma/prisma.service'
import { AnthropicProvider } from './providers/anthropic.provider'
import { OpenAiProvider } from './providers/openai.provider'
import { extractPdfContent } from './providers/pdf-extractor'
import type { LlmProvider, LlmContent } from './providers/llm-provider.interface'

const EXTRACTION_PROMPT = `You are a medical document parser. Extract structured data from this medical report.

Return ONLY valid JSON matching this exact shape — no markdown, no explanation:
{
  "rows": [
    {
      "parameter": "string — test name or measurement",
      "value": "string — the result value",
      "unit": "string — unit of measurement (optional, omit if not applicable)",
      "referenceRange": "string — normal range e.g. '3.5-5.0' (optional, omit if not present)",
      "flag": "high" | "low" | "normal" (optional — include only if clearly indicated)
    }
  ],
  "summary": "string — one sentence plain-English summary of the key findings (optional)"
}

Rules:
- For blood tests, prescriptions, pathology: extract every row/parameter you can find
- For X-rays, scans, ECGs: rows may be empty [], put findings in summary instead
- Never invent data — only extract what is explicitly in the document
- flag should only be set if the document explicitly marks it as abnormal (H/L/high/low/↑/↓)`

function toReportExtraction(record: {
  id: string
  reportId: string
  status: string
  extractedData: unknown
  error: string | null
  extractedAt: Date | null
  createdAt: Date
  updatedAt: Date
}): ReportExtraction {
  return {
    id: record.id,
    reportId: record.reportId,
    status: record.status as ReportExtraction['status'],
    extractedData: record.extractedData as ExtractedData | null,
    error: record.error,
    extractedAt: record.extractedAt?.toISOString() ?? null,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  }
}

function parseExtractionJson(rawText: string): ExtractedData {
  try {
    return JSON.parse(rawText) as ExtractedData
  } catch {
    const match = rawText.match(/\{[\s\S]*\}/)
    const json = match ? match[0] : rawText
    try {
      return JSON.parse(json) as ExtractedData
    } catch {
      // Truncated output — salvage whatever rows completed before the cut-off
      const rowsMatch = json.match(/"rows"\s*:\s*(\[[\s\S]*)/)
      if (!rowsMatch) throw new Error('LLM did not return valid JSON')
      const partial = rowsMatch[1]
      const lastComma = partial.lastIndexOf('},')
      const salvaged = lastComma !== -1 ? partial.slice(0, lastComma + 1) + ']' : '[]'
      const summaryMatch = json.match(/"summary"\s*:\s*"([^"]*)"/)
      return {
        rows: JSON.parse(salvaged) as ExtractedData['rows'],
        summary: summaryMatch
          ? summaryMatch[1]
          : 'Note: output was truncated — some rows may be missing.',
      }
    }
  }
}

function buildProvider(config: ConfigService): LlmProvider | null {
  const provider = config.get<string>('LLM_PROVIDER') ?? 'anthropic'

  if (provider === 'openai') {
    const apiKey = config.get<string>('OPENAI_API_KEY')
    if (!apiKey) return null
    const model = config.get<string>('LLM_MODEL') || 'gpt-4o-mini'
    return new OpenAiProvider(apiKey, model)
  }

  const apiKey = config.get<string>('ANTHROPIC_API_KEY')
  if (!apiKey) return null
  const model = config.get<string>('LLM_MODEL') || 'claude-haiku-4-5-20251001'
  return new AnthropicProvider(apiKey, model)
}

@Injectable()
export class ExtractionService {
  private readonly logger = new Logger(ExtractionService.name)
  private readonly provider: LlmProvider | null

  constructor(
    private readonly prisma: PrismaService,
    config: ConfigService,
  ) {
    this.provider = buildProvider(config)
    if (!this.provider) {
      this.logger.warn('No LLM API key configured — extraction will be skipped')
    } else {
      const providerName = config.get<string>('LLM_PROVIDER') ?? 'anthropic'
      const model = config.get<string>('LLM_MODEL') ?? (providerName === 'openai' ? 'gpt-4o-mini' : 'claude-haiku-4-5-20251001')
      this.logger.log(`Extraction provider: ${providerName} / ${model}`)
    }
  }

  async assertReportAccess(userId: string, reportId: string): Promise<void> {
    const report = await this.prisma.report.findUnique({
      where: { id: reportId, deletedAt: null },
      select: { userId: true },
    })
    if (!report) throw new NotFoundException('Report not found.')
    if (report.userId !== userId) throw new ForbiddenException('Access denied.')
  }

  async getExtraction(
    userId: string,
    reportId: string,
  ): Promise<ReportExtraction | null> {
    await this.assertReportAccess(userId, reportId)
    const record = await this.prisma.reportExtraction.findUnique({
      where: { reportId },
    })
    return record ? toReportExtraction(record) : null
  }

  async triggerExtraction(reportId: string): Promise<void> {
    if (!this.provider) return

    await this.prisma.reportExtraction.upsert({
      where: { reportId },
      create: { reportId, status: 'processing' },
      update: {
        status: 'processing',
        error: null,
        extractedData: undefined,
        extractedAt: null,
      },
    })

    void this.runExtraction(reportId)
  }

  private async runExtraction(reportId: string): Promise<void> {
    if (!this.provider) return

    try {
      const report = await this.prisma.report.findUnique({
        where: { id: reportId },
        include: { files: true },
      })

      if (!report || report.files.length === 0) {
        await this.prisma.reportExtraction.update({
          where: { reportId },
          data: { status: 'failed', error: 'No files attached to this report.' },
        })
        return
      }

      const file = report.files[0]
      const fileResponse = await fetch(file.url)
      if (!fileResponse.ok)
        throw new Error(`Failed to fetch file: ${fileResponse.statusText}`)

      const buffer = Buffer.from(await fileResponse.arrayBuffer())
      const isPdf = file.name.toLowerCase().endsWith('.pdf')

      let content: LlmContent
      if (isPdf) {
        const extracted = await extractPdfContent(buffer)
        content = extracted.type === 'image'
          ? { type: 'image', base64: extracted.base64, mediaType: extracted.mediaType }
          : { type: 'text', text: extracted.text }
        this.logger.log(`PDF extraction strategy: ${extracted.type}`)
      } else {
        const mediaType = fileResponse.headers.get('content-type') ?? 'image/jpeg'
        content = { type: 'image', base64: buffer.toString('base64'), mediaType }
      }

      const { text: rawText, usage } = await this.provider.extract(content, EXTRACTION_PROMPT)

      this.logger.log(
        `Extraction usage — provider: ${usage.provider}, model: ${usage.model}, ` +
        `input: ${usage.inputTokens} tokens, output: ${usage.outputTokens} tokens`,
      )

      const extractedData = parseExtractionJson(rawText)

      await this.prisma.reportExtraction.update({
        where: { reportId },
        data: {
          status: 'done',
          extractedData: extractedData as object,
          extractedAt: new Date(),
          error: null,
          llmProvider: usage.provider,
          llmModel: usage.model,
          inputTokens: usage.inputTokens,
          outputTokens: usage.outputTokens,
        },
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      this.logger.error(`Extraction failed for report ${reportId}: ${message}`)
      await this.prisma.reportExtraction.update({
        where: { reportId },
        data: { status: 'failed', error: message },
      })
    }
  }
}
