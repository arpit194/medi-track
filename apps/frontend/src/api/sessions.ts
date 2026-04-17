import type { Session, CreateSessionRequest, UpdateSessionRequest } from '@medi-track/types'
import { client } from './client'

export async function listSessions(): Promise<Session[]> {
  const res = await client.get<Session[]>('/sessions')
  return res.data
}

export async function getSession(id: string): Promise<Session> {
  const res = await client.get<Session>(`/sessions/${id}`)
  return res.data
}

export async function createSession(body: CreateSessionRequest): Promise<Session> {
  const res = await client.post<Session>('/sessions', body)
  return res.data
}

export async function updateSession(id: string, body: UpdateSessionRequest): Promise<Session> {
  const res = await client.patch<Session>(`/sessions/${id}`, body)
  return res.data
}

export async function deleteSession(id: string): Promise<void> {
  await client.delete(`/sessions/${id}`)
}
