import { Outlet, createRootRouteWithContext } from '@tanstack/react-router'
import type { QueryClient } from '@tanstack/react-query'
import { Toaster } from '#/components/ui/sonner'
import { userKeys } from '#/hooks/user'
import { api } from '#/api'
import '#/index.css'
import '#/hooks/use-theme'

interface RouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<RouterContext>()({
  beforeLoad: async ({ context }) => {
    try {
      await context.queryClient.ensureQueryData({
        queryKey: userKeys.current(),
        queryFn: api.user.getUser,
        staleTime: 60_000,
      })
    } catch {
      // Not logged in — clear any stale cache entry
      context.queryClient.removeQueries({ queryKey: userKeys.current() })
    }
  },
  component: RootComponent,
})

function RootComponent() {
  return (
    <>
      <Outlet />
      <Toaster position="top-right" />
    </>
  )
}
