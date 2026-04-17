import type { LucideIcon } from 'lucide-react'
import { FolderOpenIcon, Share2Icon, UserIcon } from 'lucide-react'

export type NavItem = {
  label: string
  icon: LucideIcon
  to: string
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Sessions', icon: FolderOpenIcon, to: '/sessions' },
  { label: 'Share', icon: Share2Icon, to: '/share' },
  { label: 'Profile', icon: UserIcon, to: '/profile' },
]

export const PAGE_TITLES: Record<string, string> = {
  '/sessions': 'Sessions',
  '/share': 'Share Links',
  '/profile': 'Profile',
  '/settings': 'Settings',
}

export function getPageTitle(pathname: string): string {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname]
  if (pathname.startsWith('/sessions/')) return 'Session'
  if (pathname.startsWith('/reports/')) return 'Report'
  return 'MediTrack'
}
