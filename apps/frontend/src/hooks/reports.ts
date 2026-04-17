import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '#/api'

export const reportKeys = {
  all: () => ['reports'] as const,
  bySession: (sessionId: string) => ['reports', 'session', sessionId] as const,
  detail: (id: string) => ['reports', id] as const,
  extraction: (reportId: string) => ['reports', reportId, 'extraction'] as const,
}

export function useSessionReports(sessionId: string) {
  return useQuery({
    queryKey: reportKeys.bySession(sessionId),
    queryFn: () => api.reports.listReports({ sessionId, limit: 100, sortOrder: 'desc' }),
  })
}

export function useReport(id: string) {
  return useQuery({
    queryKey: reportKeys.detail(id),
    queryFn: () => api.reports.getReport(id),
  })
}

export function useCreateReportMutation(sessionId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.reports.createReport,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: reportKeys.bySession(sessionId) })
      void queryClient.invalidateQueries({ queryKey: ['sessions'] })
    },
  })
}

export function useExtraction(reportId: string) {
  return useQuery({
    queryKey: reportKeys.extraction(reportId),
    queryFn: () => api.reports.getExtraction(reportId),
    refetchInterval: (query) => {
      const status = query.state.data?.status
      return status === 'pending' || status === 'processing' ? 3000 : false
    },
  })
}

export function useRetryExtractionMutation(reportId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => api.reports.triggerExtraction(reportId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: reportKeys.extraction(reportId) })
    },
  })
}
