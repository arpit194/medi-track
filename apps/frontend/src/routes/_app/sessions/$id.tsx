import { createFileRoute } from '@tanstack/react-router'
import { SessionDetailPage } from '#/components/app/sessions/SessionDetailPage'

export const Route = createFileRoute('/_app/sessions/$id')({
  component: SessionDetailRoute,
})

function SessionDetailRoute() {
  const { id } = Route.useParams()
  return <SessionDetailPage sessionId={id} />
}
