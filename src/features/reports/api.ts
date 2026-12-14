import { db } from '@/mocks/db'
import { delay } from '@/mocks/delay'
import { hasMockUser, requireGuardianOf } from '@/mocks/session'
import type { Report } from './types'

/** Newest first. `pdfUrl` is null while the PDF is being prepared. */
export async function listReports(childId: string): Promise<Report[]> {
  if (!hasMockUser()) return []
  await delay(300)
  const { child } = requireGuardianOf(childId)
  return db.reports
    .filter((r) => r.childId === child.id)
    .sort((a, b) => b.toDate.localeCompare(a.toDate) || a.period.localeCompare(b.period))
    .map((r) => ({ ...r }))
}
