import { Link } from '@tanstack/react-router'
import { Activity } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import type { User } from '@medi-track/types'
import { userKeys } from '#/hooks/user'
import { buttonVariants } from '#/components/ui/button'
import { cn } from '#/lib/utils'

export function LandingNav() {
  const queryClient = useQueryClient()
  const user = queryClient.getQueryData<User>(userKeys.current())

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
        <div className="flex items-center gap-2">
          <Activity className="h-6 w-6 text-primary" />
          <span className="text-lg font-semibold tracking-tight text-foreground font-primary">
            MediTrack
          </span>
        </div>
        <div className="flex items-center gap-2">
          {user ? (
            <Link
              to="/sessions"
              className={cn(buttonVariants(), 'rounded-full px-4 sm:px-6 text-sm')}
            >
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className={cn(buttonVariants({ variant: 'ghost' }), 'rounded-full px-3 sm:px-5 text-sm')}
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className={cn(buttonVariants(), 'rounded-full px-4 sm:px-6 text-sm')}
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
