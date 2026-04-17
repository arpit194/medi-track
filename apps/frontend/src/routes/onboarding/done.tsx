import { createFileRoute, redirect, isRedirect } from '@tanstack/react-router'
import { Activity } from 'lucide-react'
import { OnboardingDone } from '#/components/app/onboarding/OnboardingDone'
import { userKeys } from '#/hooks/user'
import { api } from '#/api'

export const Route = createFileRoute('/onboarding/done')({
  beforeLoad: async ({ context }) => {
    try {
      await context.queryClient.ensureQueryData({
        queryKey: userKeys.current(),
        queryFn: api.user.getUser,
      })
    } catch (error) {
      if (isRedirect(error)) throw error
      throw redirect({ to: '/login' })
    }
  },
  component: OnboardingDonePage,
})

function OnboardingDonePage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3">
            <Activity className="h-8 w-8 text-primary" />
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-primary">
              MediTrack
            </h1>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <OnboardingDone />
      </main>
    </div>
  )
}
