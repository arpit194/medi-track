import { createServerFn } from '@tanstack/react-start'
import { getRequestHeaders, setCookie } from '@tanstack/react-start/server'
import type { User } from '@medi-track/types'

export const getServerCookieHeader = createServerFn({ method: 'GET' }).handler(() =>
  getRequestHeaders().get('cookie') ?? '',
)

export const hasAccessTokenCookie = createServerFn({ method: 'GET' }).handler(() =>
  (getRequestHeaders().get('cookie') ?? '').includes('mt_access_token='),
)

// Called server-side when the access token has expired.
// Forwards the refresh token cookie to the API, propagates new cookies to the
// browser response via setCookie, and returns the refreshed user or null.
export const serverRefresh = createServerFn({ method: 'POST' }).handler(async () => {
  const cookieHeader = getRequestHeaders().get('cookie') ?? ''
  const apiBase = import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api'

  const refreshRes = await fetch(`${apiBase}/auth/refresh`, {
    method: 'POST',
    headers: { cookie: cookieHeader },
  })

  if (!refreshRes.ok) return null

  // Forward the new Set-Cookie headers to the browser response
  const newCookies: string[] =
    typeof refreshRes.headers.getSetCookie === 'function'
      ? refreshRes.headers.getSetCookie()
      : (refreshRes.headers.get('set-cookie') ?? '').split(/,(?=[^ ])/).filter(Boolean)

  let newAccessToken: string | null = null

  for (const raw of newCookies) {
    const parts = raw.split(';').map((s) => s.trim())
    const [name, ...valueParts] = (parts[0] ?? '').split('=')
    const value = valueParts.join('=')
    if (!name) continue

    if (name === 'mt_access_token') newAccessToken = value

    const opts: Record<string, unknown> = {}
    for (const attr of parts.slice(1)) {
      const [k, v] = attr.split('=')
      const key = k.trim().toLowerCase()
      if (key === 'httponly') opts.httpOnly = true
      else if (key === 'secure') opts.secure = true
      else if (key === 'samesite') opts.sameSite = v?.trim().toLowerCase()
      else if (key === 'path') opts.path = v?.trim()
      else if (key === 'max-age') opts.maxAge = parseInt(v?.trim() ?? '0', 10)
      else if (key === 'domain') opts.domain = v?.trim()
    }

    setCookie(name, value, opts as Parameters<typeof setCookie>[2])
  }

  if (!newAccessToken) return null

  const userRes = await fetch(`${apiBase}/user/me`, {
    headers: { cookie: `mt_access_token=${newAccessToken}` },
  })
  if (!userRes.ok) return null

  return userRes.json() as Promise<User>
})
