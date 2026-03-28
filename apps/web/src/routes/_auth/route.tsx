import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { AuthLayout } from '#/components/shared/layout/AuthLayout'
import { userKeys } from '#/hooks/user'
import { hasAccessTokenCookie } from '#/lib/server-fns/auth'

export const Route = createFileRoute('/_auth')({
  beforeLoad: async ({ context }) => {
    if (typeof window === 'undefined') {
      if (await hasAccessTokenCookie()) throw redirect({ to: '/dashboard' })
      return
    }
    const cachedUser = context.queryClient.getQueryData(userKeys.current())
    if (cachedUser) throw redirect({ to: '/dashboard' })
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
