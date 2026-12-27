/**
 * MOCK — babycare-api has no registration endpoint yet. Only ./api.ts may import this file;
 * delete it when api.ts switches to the generated client (see docs/WEB_SYNC.md).
 *
 * Registrations are kept in the device's persistent storage so "fill it once" survives app
 * restarts. Real data lives on the server, per child, shared by every guardian.
 */
import { storage } from '@/lib/storage'
import type { ChildRegistration } from './types'

const key = (childId: string) => `babycare.mock.registration.${childId}`

/** A short wait, like a network call. */
export const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms))

export function readRegistration(childId: string): ChildRegistration | null {
  const raw = storage.getString(key(childId))
  if (!raw) return null
  try {
    return JSON.parse(raw) as ChildRegistration
  } catch {
    return null
  }
}

export function writeRegistration(registration: ChildRegistration) {
  storage.set(key(registration.childId), JSON.stringify(registration))
}
