import { Link, useRouter, useRouterState } from '@tanstack/react-router'
import { ChevronLeftIcon, Activity } from 'lucide-react'
import { getPageTitle } from '#/lib/nav'
import { useUser } from '#/hooks/user'
import { Avatar, AvatarFallback } from '#/components/ui/avatar'
import { Button } from '#/components/ui/button'
import { DropdownMenu, DropdownMenuTrigger } from '#/components/ui/dropdown-menu'
import { UserMenuContent } from '#/components/shared/layout/UserMenuContent'

function getInitials(name: string) {
  return name.split(' ').filter(Boolean).slice(0, 2).map((n) => n[0]).join('').toUpperCase()
}

export function AppHeader() {
  const router = useRouter()
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const historyIdx = useRouterState({ select: (s) => s.location.state.__TSR_index })
  const { data: user } = useUser()
  const initials = user ? getInitials(user.name) : ''
  const title = getPageTitle(pathname)
  const canGoBack = historyIdx > 0

  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-3 border-b border-border bg-background px-4">
      {/* Mobile: logo */}
      <Link to="/sessions" className="flex items-center gap-2 md:hidden">
        <Activity className="h-5 w-5 text-primary" />
        <span className="font-bold text-base text-foreground font-primary">MediTrack</span>
      </Link>

      {/* Desktop: back + page title */}
      <div className="hidden items-center gap-1 md:flex">
        {canGoBack && (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Go back"
            className="size-8 text-muted-foreground"
            onClick={() => router.history.back()}
          >
            <ChevronLeftIcon className="size-5" />
          </Button>
        )}
        <h1 className="text-base font-semibold text-foreground font-primary">{title}</h1>
      </div>

      <div className="ml-auto">
        <DropdownMenu>
          <DropdownMenuTrigger className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
            <Avatar className="size-8">
              <AvatarFallback className="bg-primary text-primary-foreground text-xs font-medium">
                {initials}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <UserMenuContent align="end" />
        </DropdownMenu>
      </div>
    </header>
  )
}
