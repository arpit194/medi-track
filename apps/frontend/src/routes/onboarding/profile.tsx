import { createFileRoute, redirect, isRedirect } from '@tanstack/react-router'
import { Activity } from 'lucide-react'
import { OnboardingProfileForm } from '#/components/app/onboarding/OnboardingProfileForm'
import { userKeys } from '#/hooks/user'
import { api } from '#/api'
import type { User } from '@medi-track/types'

export const Route = createFileRoute('/onboarding/profile')({
  beforeLoad: async ({ context }) => {
    try {
      const user = await context.queryClient.ensureQueryData({
        queryKey: userKeys.current(),
        queryFn: api.user.getUser,
      })
      if ((user as User).isOnboarded) throw redirect({ to: '/sessions' })
    } catch (error) {
      if (isRedirect(error)) throw error
      throw redirect({ to: '/login' })
    }
  },
  component: OnboardingProfilePage,
})

function OnboardingProfilePage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3">
            <Activity className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-primary">
                MediTrack
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">Let&apos;s set up your profile</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <OnboardingProfileForm />
      </main>
    </div>
  )
}
