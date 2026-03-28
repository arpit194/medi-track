import { createFileRoute, Outlet, redirect, isRedirect } from '@tanstack/react-router'
import { AppShell } from '#/components/shared/layout/AppShell'
import { Skeleton } from '#/components/ui/skeleton'
import { api } from '#/api'
import { userKeys } from '#/hooks/user'
import { getServerCookieHeader, serverRefresh } from '#/lib/server-fns/auth'

export const Route = createFileRoute('/_app')({
  beforeLoad: async ({ context }) => {
    const extraHeaders =
      typeof window === 'undefined'
        ? { cookie: await getServerCookieHeader() }
        : undefined

    try {
      const user = await context.queryClient.ensureQueryData({
        queryKey: userKeys.current(),
        queryFn: () => api.user.getUser(extraHeaders),
      })
      if (!user.isOnboarded) throw redirect({ to: '/onboarding/profile' })
    } catch (error) {
      if (isRedirect(error)) throw error

      // Server-side 401: access token may have expired — try refreshing
      if (typeof window === 'undefined') {
        const user = await serverRefresh()
        if (!user) throw redirect({ to: '/login' })
        if (!user.isOnboarded) throw redirect({ to: '/onboarding/profile' })
        context.queryClient.setQueryData(userKeys.current(), user)
        return
      }

      throw redirect({ to: '/login' })
    }
  },
  pendingComponent: AppLayoutPending,
  component: AppLayout,
})

function AppLayout() {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  )
}

function AppLayoutPending() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-6 w-full max-w-4xl mx-auto">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
  )
}
