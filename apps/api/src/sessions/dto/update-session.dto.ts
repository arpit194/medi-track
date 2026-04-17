import { z } from 'zod'
import type { UpdateSessionRequest } from '@medi-track/types'

export const UpdateSessionDto: z.ZodType<UpdateSessionRequest> = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
})
