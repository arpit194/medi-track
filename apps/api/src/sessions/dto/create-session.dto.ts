import { z } from 'zod'
import type { CreateSessionRequest } from '@medi-track/types'

export const CreateSessionDto: z.ZodType<CreateSessionRequest> = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
})
