import axios from 'axios'

export const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
})

let isRefreshing = false
type QueueEntry = { resolve: () => void; reject: (err: unknown) => void }
let refreshQueue: QueueEntry[] = []

function drainQueue() {
  refreshQueue.forEach(({ resolve }) => resolve())
  refreshQueue = []
}

function rejectQueue(err: unknown) {
  refreshQueue.forEach(({ reject }) => reject(err))
  refreshQueue = []
}

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (!axios.isAxiosError(error) || error.response?.status !== 401 || !error.config) {
      return Promise.reject(error)
    }

    const original = error.config

    // Don't retry auth endpoints or public share routes
    if (
      (original as unknown as Record<string, unknown>)['_retry'] ||
      original.url?.includes('/auth/') ||
      original.url?.startsWith('/s/') ||
      original.url?.includes('/user/me')
    ) {
      return Promise.reject(error)
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        refreshQueue.push({
          resolve: () => { resolve(client(original)) },
          reject,
        })
      })
    }

    ;(original as unknown as Record<string, unknown>)['_retry'] = true
    isRefreshing = true

    try {
      await client.post('/auth/refresh')
      drainQueue()
      return client(original)
    } catch (refreshError) {
      rejectQueue(refreshError)
      window.location.href = '/login'
      return Promise.reject(refreshError)
    } finally {
      isRefreshing = false
    }
  },
)

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message ?? error.message
  }
  if (error instanceof Error) return error.message
  return 'Something went wrong. Please try again.'
}
