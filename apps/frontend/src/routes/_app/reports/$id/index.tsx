import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { ReportDetailPage } from '#/components/app/reports/ReportDetailPage'

const searchSchema = z.object({
  from: z.string().optional(),
})

export const Route = createFileRoute('/_app/reports/$id/')({
  validateSearch: searchSchema,
  component: ReportDetailRoute,
})

function ReportDetailRoute() {
  const { id } = Route.useParams()
  const { from } = Route.useSearch()
  return <ReportDetailPage reportId={id} sessionId={from} />
}
