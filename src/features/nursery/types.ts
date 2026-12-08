import { z } from 'zod'

export const nurserySchema = z.object({
  id: z.string(),
  name: z.string(),
  logoUrl: z.string().nullable(),
  /** Brand colors (#rrggbb) for the nursery's dashboard and app; BabyCare's by default. */
  primaryColor: z.string(),
  accentColor: z.string(),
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

/** What the apps need to paint a nursery's screens: its name, logo and colors. */
export type NurseryBrand = Pick<Nursery, 'name' | 'logoUrl' | 'primaryColor' | 'accentColor'>

export const toBrand = ({ name, logoUrl, primaryColor, accentColor }: NurseryBrand): NurseryBrand => ({
  name,
  logoUrl,
  primaryColor,
  accentColor,
})
