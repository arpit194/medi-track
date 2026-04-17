import { z } from 'zod'

export const ExtractionStatusSchema = z.enum(['pending', 'processing', 'done', 'failed'])
export type ExtractionStatus = z.infer<typeof ExtractionStatusSchema>

export const ExtractedRowSchema = z.object({
  parameter: z.string(),
  value: z.string(),
  unit: z.string().optional(),
  referenceRange: z.string().optional(),
  flag: z.enum(['high', 'low', 'normal']).optional(),
})
export type ExtractedRow = z.infer<typeof ExtractedRowSchema>

export const ExtractedSectionSchema = z.object({
  heading: z.string(),
  description: z.string().optional(),
  rows: z.array(ExtractedRowSchema),
})
export type ExtractedSection = z.infer<typeof ExtractedSectionSchema>

export const ExtractedDataSchema = z.object({
  sections: z.array(ExtractedSectionSchema),
  summary: z.string().optional(),
})
export type ExtractedData = z.infer<typeof ExtractedDataSchema>

export const EXTRACTION_RETRY_LIMIT = 3

export const ReportExtractionSchema = z.object({
  id: z.string(),
  reportId: z.string(),
  status: ExtractionStatusSchema,
  extractedData: ExtractedDataSchema.optional().nullable(),
  error: z.string().optional().nullable(),
  extractedAt: z.string().optional().nullable(),
  retryCount: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
})
export type ReportExtraction = z.infer<typeof ReportExtractionSchema>
