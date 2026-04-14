import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '#/api'
import type { ListReportsQuery, UpdateReportRequest } from '@medi-track/types'

export const reportKeys = {
  all: ['reports'] as const,
  filters: () => [...reportKeys.all, 'filters'] as const,
  list: (query?: ListReportsQuery) => [...reportKeys.all, 'list', query] as const,
  detail: (id: string) => [...reportKeys.all, 'detail', id] as const,
  extraction: (id: string) => [...reportKeys.all, 'extraction', id] as const,
  comparison: (a: string, b: string) => [...reportKeys.all, 'comparison', a < b ? a : b, a < b ? b : a] as const,
}

export function useReportFilters() {
  return useQuery({
    queryKey: reportKeys.filters(),
    queryFn: api.reports.getReportFilters,
  })
}

export function useReports(query: ListReportsQuery = {}) {
  return useQuery({
    queryKey: reportKeys.list(query),
    queryFn: () => api.reports.listReports(query),
  })
}

export function useReport(id: string) {
  return useQuery({
    queryKey: reportKeys.detail(id),
    queryFn: () => api.reports.getReport(id),
  })
}

export function useCreateReportMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.reports.createReport,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reportKeys.all })
    },
  })
}

export function useReplaceReportFileMutation(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (file: File) => api.reports.replaceReportFile(id, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reportKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: reportKeys.all })
    },
  })
}

export function useUpdateReportMutation(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdateReportRequest) => api.reports.updateReport(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reportKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: reportKeys.all })
    },
  })
}

export function useDeleteReportMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.reports.deleteReport,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reportKeys.all })
    },
  })
}

export function useReportExtraction(reportId: string) {
  return useQuery({
    queryKey: reportKeys.extraction(reportId),
    queryFn: () => api.reports.getExtraction(reportId),
    refetchInterval: (query) => {
      const status = query.state.data?.status
      if (status === 'pending' || status === 'processing') return 3000
      return false
    },
  })
}

export function useComparison(reportAId: string, reportBId: string) {
  return useQuery({
    queryKey: reportKeys.comparison(reportAId, reportBId),
    queryFn: () => api.reports.getComparison(reportAId, reportBId),
    enabled: !!reportAId && !!reportBId,
    refetchInterval: (query) => {
      const status = query.state.data?.status
      if (status === 'processing') return 3000
      return false
    },
  })
}

export function useTriggerComparisonMutation(reportAId: string, reportBId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => api.reports.compareReports(reportAId, reportBId),
    onSuccess: (data) => {
      queryClient.setQueryData(reportKeys.comparison(reportAId, reportBId), data)
    },
  })
}

export function useTriggerExtractionMutation(reportId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => api.reports.triggerExtraction(reportId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reportKeys.extraction(reportId) })
    },
  })
}
