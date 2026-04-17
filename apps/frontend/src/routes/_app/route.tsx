import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import type { User } from '@medi-track/types'
import { userKeys } from '#/hooks/user'
import { AppShell } from '#/components/shared/layout/AppShell'

export const Route = createFileRoute('/_app')({
  beforeLoad: ({ context }) => {
    const user = context.queryClient.getQueryData<User>(userKeys.current())
    if (!user) throw redirect({ to: '/login' })
    if (!user.isOnboarded) throw redirect({ to: '/onboarding/profile' as string })
  },
  component: AppLayout,
})

function AppLayout() {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  )
}
