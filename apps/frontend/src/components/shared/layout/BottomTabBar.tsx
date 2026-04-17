import { Link, useRouterState } from '@tanstack/react-router'
import { cn } from '#/lib/utils'
import { NAV_ITEMS } from '#/lib/nav'

export function BottomTabBar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex border-t border-border bg-background md:hidden">
      {NAV_ITEMS.map((item) => {
        const isActive = pathname === item.to || (item.to !== '/sessions' && pathname.startsWith(item.to))
        return (
          <Link
            key={item.to}
            to={item.to}
            className={cn(
              'flex flex-1 flex-col items-center justify-center gap-1 py-2 min-h-14 transition-colors',
              isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <item.icon className="size-5" />
            <span className={cn('text-xs', isActive && 'font-medium')}>{item.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
