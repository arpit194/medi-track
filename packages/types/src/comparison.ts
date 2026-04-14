import { z } from 'zod'

export const ComparisonRowSchema = z.object({
  parameter: z.string(),
  valueA: z.string().nullable(),
  valueB: z.string().nullable(),
  unit: z.string().optional().nullable(),
  referenceRange: z.string().optional().nullable(),
  changeDirection: z.enum(['improved', 'worsened', 'stable', 'inconclusive']),
  changeNote: z.string().optional().nullable(),
})
export type ComparisonRow = z.infer<typeof ComparisonRowSchema>

export const ComparisonResultSchema = z.object({
  rows: z.array(ComparisonRowSchema),
  summary: z.string(),
  reportALabel: z.string(),
  reportBLabel: z.string(),
})
export type ComparisonResult = z.infer<typeof ComparisonResultSchema>

export const ReportComparisonSchema = z.object({
  id: z.string(),
  reportAId: z.string(),
  reportBId: z.string(),
  status: z.enum(['processing', 'done', 'failed']),
  result: ComparisonResultSchema.nullable(),
  error: z.string().nullable(),
  llmProvider: z.string().nullable(),
  llmModel: z.string().nullable(),
  inputTokens: z.number().nullable(),
  outputTokens: z.number().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
})
export type ReportComparison = z.infer<typeof ReportComparisonSchema>

export type CompareReportsRequest = {
  reportAId: string
  reportBId: string
}
