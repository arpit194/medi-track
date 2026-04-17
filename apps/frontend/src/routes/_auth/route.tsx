import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { AuthLayout } from '#/components/shared/layout/AuthLayout'
import { userKeys } from '#/hooks/user'

export const Route = createFileRoute('/_auth')({
  beforeLoad: ({ context }) => {
    const user = context.queryClient.getQueryData(userKeys.current())
    if (user) throw redirect({ to: '/sessions' })
  },
  component: AuthRoot,
})

function AuthRoot() {
  return (
    <AuthLayout>
      <Outlet />
    </AuthLayout>
  )
}
