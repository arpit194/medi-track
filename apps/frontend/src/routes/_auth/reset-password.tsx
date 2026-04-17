import { createFileRoute, redirect } from '@tanstack/react-router'
import { ResetPasswordForm } from '#/components/auth/ResetPasswordForm'

export const Route = createFileRoute('/_auth/reset-password')({
  validateSearch: (search: Record<string, unknown>) => ({
    token: typeof search['token'] === 'string' ? search['token'] : '',
  }),
  beforeLoad: ({ search }) => {
    if (!search.token) throw redirect({ to: '/forgot-password' })
  },
  component: ResetPasswordPage,
})

function ResetPasswordPage() {
  const { token } = Route.useSearch()
  return <ResetPasswordForm token={token} />
}
