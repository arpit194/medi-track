import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { ReportComparisonPage } from '#/components/app/reports/ReportComparisonPage'

const compareSearchSchema = z.object({
  a: z.string(),
  b: z.string(),
})

export const Route = createFileRoute('/_app/reports/compare')({
  validateSearch: compareSearchSchema,
  component: ReportComparisonPage,
})
