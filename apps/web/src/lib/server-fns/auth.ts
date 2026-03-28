import { createServerFn } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'

export const getServerCookieHeader = createServerFn({ method: 'GET' }).handler(() =>
  getRequestHeaders().get('cookie') ?? '',
)

export const hasAccessTokenCookie = createServerFn({ method: 'GET' }).handler(() =>
  (getRequestHeaders().get('cookie') ?? '').includes('mt_access_token='),
)
