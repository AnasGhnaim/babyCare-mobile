import { z } from 'zod'

export const reportSchema = z.object({
  id: z.string(),
  childId: z.string(),
  period: z.enum(['DAILY', 'WEEKLY', 'MONTHLY']),
  /** Calendar dates, yyyy-MM-dd. */
  fromDate: z.string(),
  toDate: z.string(),
  /** Null while the PDF is being prepared. */
  pdfUrl: z.string().nullable(),
})
export type Report = z.infer<typeof reportSchema>
