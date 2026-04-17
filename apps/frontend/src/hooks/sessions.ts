import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { CreateSessionRequest, UpdateSessionRequest } from '@medi-track/types'
import { api } from '#/api'

export const sessionKeys = {
  all: () => ['sessions'] as const,
  detail: (id: string) => ['sessions', id] as const,
}

export function useSessions() {
  return useQuery({
    queryKey: sessionKeys.all(),
    queryFn: api.sessions.listSessions,
  })
}

export function useSession(id: string) {
  return useQuery({
    queryKey: sessionKeys.detail(id),
    queryFn: () => api.sessions.getSession(id),
  })
}

export function useCreateSessionMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: CreateSessionRequest) => api.sessions.createSession(body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: sessionKeys.all() })
    },
  })
}

export function useUpdateSessionMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateSessionRequest }) =>
      api.sessions.updateSession(id, body),
    onSuccess: (updated) => {
      queryClient.setQueryData(sessionKeys.detail(updated.id), updated)
      void queryClient.invalidateQueries({ queryKey: sessionKeys.all() })
    },
  })
}

export function useDeleteSessionMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.sessions.deleteSession(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: sessionKeys.all() })
    },
  })
}
