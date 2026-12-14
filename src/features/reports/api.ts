import { parentReportsControllerList } from '@/api/generated/parent/parent'
import type { Report } from './types'

/** Newest first. `pdfUrl` is null while the PDF is being prepared, and the row stays but cannot be opened. */
export async function listReports(childId: string): Promise<Report[]> {
  return parentReportsControllerList(childId)
}
