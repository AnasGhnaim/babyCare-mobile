import { z } from 'zod'

export const nurserySchema = z.object({
  id: z.string(),
  name: z.string(),
  logoUrl: z.string().nullable(),
  phone: z.string(),
  address: z.string(),
  city: z.string(),
  timezone: z.string(),
  status: z.enum(['ACTIVE', 'SUSPENDED']),
  createdAt: z.string(),
})
export type Nursery = z.infer<typeof nurserySchema>

export const roomSchema = z.object({ id: z.string(), nurseryId: z.string(), name: z.string(), capacity: z.number() })
export type Room = z.infer<typeof roomSchema>
