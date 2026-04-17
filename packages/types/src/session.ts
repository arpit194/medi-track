import { z } from 'zod'

export const SessionSchema = z.object({
  id: z.string(),
  userId: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  reportCount: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
})
export type Session = z.infer<typeof SessionSchema>

export type CreateSessionRequest = {
  name: string
  description?: string
}

export type UpdateSessionRequest = Partial<CreateSessionRequest>
