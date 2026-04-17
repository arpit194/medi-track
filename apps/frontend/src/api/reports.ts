import type { PaginatedReports, ListReportsQuery, Report, ReportExtraction } from '@medi-track/types'
import { client } from './client'

export async function listReports(query: ListReportsQuery = {}): Promise<PaginatedReports> {
  const res = await client.get<PaginatedReports>('/reports', { params: query })
  return res.data
}

export async function getReport(id: string): Promise<Report> {
  const res = await client.get<Report>(`/reports/${id}`)
  return res.data
}

export async function getExtraction(reportId: string): Promise<ReportExtraction> {
  const res = await client.get<ReportExtraction>(`/reports/${reportId}/extraction`)
  return res.data
}

export async function triggerExtraction(reportId: string): Promise<void> {
  await client.post(`/reports/${reportId}/extraction`)
}

export async function createReport(body: {
  sessionId: string
  type: string
  title: string
  date: string
  doctorName: string
  notes?: string
  file: File
}): Promise<Report> {
  const form = new FormData()
  form.append('sessionId', body.sessionId)
  form.append('type', body.type)
  form.append('title', body.title)
  form.append('date', body.date)
  form.append('doctorName', body.doctorName)
  if (body.notes) form.append('notes', body.notes)
  form.append('file', body.file)
  const res = await client.post<Report>('/reports', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data
}
