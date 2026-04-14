import { Injectable, Logger, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import type { ReportComparison, ComparisonResult } from '@medi-track/types'
import { PrismaService } from '../prisma/prisma.service'
import { AnthropicProvider } from '../extraction/providers/anthropic.provider'
import { OpenAiProvider } from '../extraction/providers/openai.provider'
import type { LlmProvider } from '../extraction/providers/llm-provider.interface'

const COMPARISON_PROMPT = `You are a medical report analyst. You will be given extracted data from two medical reports for the same patient.

Compare the two reports and return ONLY valid JSON matching this exact shape — no markdown, no explanation:
{
  "rows": [
    {
      "parameter": "string — test name",
      "valueA": "string or null — value from report A",
      "valueB": "string or null — value from report B",
      "unit": "string or null — unit of measurement",
      "referenceRange": "string or null — normal range",
      "changeDirection": "improved" | "worsened" | "stable" | "inconclusive",
      "changeNote": "string or null — e.g. '↓ 34% — still above range' or 'Only in report B'"
    }
  ],
  "summary": "string — 2-3 sentence plain-English interpretation of the overall changes",
  "reportALabel": "string — short label for report A e.g. 'Blood Test — 04 Jan 2026'",
  "reportBLabel": "string — short label for report B"
}

Rules:
- Match parameters by name across both reports — include ALL parameters from both
- If a parameter only appears in one report: include it with null for the missing value, changeDirection: "inconclusive"
- changeDirection rules — apply in this exact order:
  1. If valueA and valueB are identical (same number, same string): changeDirection MUST be "stable", changeNote "No change"
  2. If either value is missing or non-numeric: changeDirection is "inconclusive"
  3. If no reference range is available: changeDirection is "inconclusive"
  4. Otherwise, compare movement relative to the reference range:
     - "improved": moved closer to the normal range compared to report A
     - "worsened": moved further from the normal range compared to report A
     - "stable": changed by 5% or less AND the in/out-of-range status did not change
- changeNote: when values differ, briefly state the direction and magnitude (e.g. "↑ 12%"). When both are out of range with no change, note "Unchanged — outside normal range". When values are identical, just "No change".
- changeNote should be concise and human-readable — no medical jargon
- summary should be warm and plain-English, as if explaining to the patient`

function buildProvider(config: ConfigService): LlmProvider | null {
  const provider = config.get<string>('LLM_PROVIDER') || 'anthropic'
  if (provider === 'openai') {
    const apiKey = config.get<string>('OPENAI_API_KEY')
    if (!apiKey) return null
    return new OpenAiProvider(apiKey, config.get<string>('LLM_MODEL') || 'gpt-4o-mini')
  }
  const apiKey = config.get<string>('ANTHROPIC_API_KEY')
  if (!apiKey) return null
  return new AnthropicProvider(apiKey, config.get<string>('LLM_MODEL') || 'claude-haiku-4-5-20251001')
}

function normaliseKey(a: string, b: string): { reportAId: string; reportBId: string } {
  return a < b ? { reportAId: a, reportBId: b } : { reportAId: b, reportBId: a }
}

function toReportComparison(record: {
  id: string
  reportAId: string
  reportBId: string
  status: string
  result: unknown
  error: string | null
  llmProvider: string | null
  llmModel: string | null
  inputTokens: number | null
  outputTokens: number | null
  createdAt: Date
  updatedAt: Date
}): ReportComparison {
  return {
    id: record.id,
    reportAId: record.reportAId,
    reportBId: record.reportBId,
    status: record.status as ReportComparison['status'],
    result: record.result as ComparisonResult | null,
    error: record.error,
    llmProvider: record.llmProvider,
    llmModel: record.llmModel,
    inputTokens: record.inputTokens,
    outputTokens: record.outputTokens,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  }
}

@Injectable()
export class ComparisonService {
  private readonly logger = new Logger(ComparisonService.name)
  private readonly provider: LlmProvider | null

  constructor(
    private readonly prisma: PrismaService,
    config: ConfigService,
  ) {
    this.provider = buildProvider(config)
  }

  async getComparison(userId: string, reportAId: string, reportBId: string): Promise<ReportComparison | null> {
    await this.assertAccess(userId, reportAId, reportBId)
    const { reportAId: a, reportBId: b } = normaliseKey(reportAId, reportBId)
    const record = await this.prisma.reportComparison.findUnique({ where: { reportAId_reportBId: { reportAId: a, reportBId: b } } })
    return record ? toReportComparison(record) : null
  }

  async triggerComparison(userId: string, reportAId: string, reportBId: string): Promise<ReportComparison> {
    if (!this.provider) throw new BadRequestException('LLM provider not configured.')
    if (reportAId === reportBId) throw new BadRequestException('Please select two different reports.')

    await this.assertAccess(userId, reportAId, reportBId)

    const [extractionA, extractionB] = await Promise.all([
      this.prisma.reportExtraction.findUnique({ where: { reportId: reportAId } }),
      this.prisma.reportExtraction.findUnique({ where: { reportId: reportBId } }),
    ])

    if (extractionA?.status !== 'done' || !extractionA.extractedData)
      throw new BadRequestException('Report A has not been extracted yet.')
    if (extractionB?.status !== 'done' || !extractionB.extractedData)
      throw new BadRequestException('Report B has not been extracted yet.')

    const { reportAId: a, reportBId: b } = normaliseKey(reportAId, reportBId)

    const record = await this.prisma.reportComparison.upsert({
      where: { reportAId_reportBId: { reportAId: a, reportBId: b } },
      create: { reportAId: a, reportBId: b, status: 'processing' },
      update: { status: 'processing', result: undefined, error: null },
    })

    void this.runComparison(a, b, reportAId, reportBId, extractionA, extractionB)

    return toReportComparison(record)
  }

  private async runComparison(
    a: string,
    b: string,
    reportAId: string,
    reportBId: string,
    extractionA: { extractedData: unknown },
    extractionB: { extractedData: unknown },
  ): Promise<void> {
    if (!this.provider) return

    try {
      const [reportA, reportB] = await Promise.all([
        this.prisma.report.findUnique({ where: { id: reportAId } }),
        this.prisma.report.findUnique({ where: { id: reportBId } }),
      ])

      const [normExtrA, normExtrB] = a === reportAId
        ? [extractionA, extractionB]
        : [extractionB, extractionA]
      const [normRepA, normRepB] = a === reportAId
        ? [reportA, reportB]
        : [reportB, reportA]

      const labelA = `${normRepA!.type} — ${new Date(normRepA!.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}`
      const labelB = `${normRepB!.type} — ${new Date(normRepB!.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}`

      const promptText = [
        `Report A: ${labelA}`,
        JSON.stringify(normExtrA.extractedData),
        `Report B: ${labelB}`,
        JSON.stringify(normExtrB.extractedData),
      ].join('\n\n')

      const { text: rawText, usage } = await this.provider.extract(
        { type: 'text', text: promptText },
        COMPARISON_PROMPT,
      )

      this.logger.log(
        `Comparison usage — provider: ${usage.provider}, model: ${usage.model}, ` +
        `input: ${usage.inputTokens} tokens, output: ${usage.outputTokens} tokens`,
      )

      let result: ComparisonResult
      try {
        result = JSON.parse(rawText) as ComparisonResult
      } catch {
        const match = rawText.match(/\{[\s\S]*\}/)
        if (!match) throw new Error('LLM did not return valid JSON')
        result = JSON.parse(match[0]) as ComparisonResult
      }

      // Deterministic override: identical values must always be "stable"
      result.rows = result.rows.map((row) => {
        if (row.valueA !== null && row.valueB !== null && row.valueA.trim() === row.valueB.trim()) {
          return { ...row, changeDirection: 'stable' as const, changeNote: 'No change' }
        }
        return row
      })

      await this.prisma.reportComparison.update({
        where: { reportAId_reportBId: { reportAId: a, reportBId: b } },
        data: {
          status: 'done',
          result: result as object,
          error: null,
          llmProvider: usage.provider,
          llmModel: usage.model,
          inputTokens: usage.inputTokens,
          outputTokens: usage.outputTokens,
        },
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      this.logger.error(`Comparison failed for ${a}/${b}: ${message}`)
      await this.prisma.reportComparison.update({
        where: { reportAId_reportBId: { reportAId: a, reportBId: b } },
        data: { status: 'failed', error: message },
      })
    }
  }

  private async assertAccess(userId: string, reportAId: string, reportBId: string): Promise<void> {
    const [a, b] = await Promise.all([
      this.prisma.report.findUnique({ where: { id: reportAId, deletedAt: null }, select: { userId: true } }),
      this.prisma.report.findUnique({ where: { id: reportBId, deletedAt: null }, select: { userId: true } }),
    ])
    if (!a || !b) throw new NotFoundException('One or both reports not found.')
    if (a.userId !== userId || b.userId !== userId) throw new ForbiddenException('Access denied.')
  }
}
