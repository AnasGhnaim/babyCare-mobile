/**
 * The server's clock, as seen from this device. Phones (and dev PCs) can be minutes off, and the
 * API refuses activity times more than a minute ahead of its own clock (`activityLocked`). Every
 * API response carries the server time in its `Date` header; http.ts reports it here, and
 * "now" in the app is `serverNow()`.
 *
 * The header has whole seconds, so gaps under 2 s are ignored. Until a response arrives (or on
 * web, where browsers hide the header from scripts) the device clock is used as is.
 */

const NOISE_MS = 2_000

/** Server time minus device time, in ms. */
let offsetMs = 0

/** Records the server time from a response sent at `sentAt` and received at `receivedAt` (device ms). */
export function noteServerDate(header: unknown, sentAt: number, receivedAt: number) {
  if (typeof header !== 'string') return
  const server = Date.parse(header)
  if (Number.isNaN(server)) return
  // The server stamped some time in [server, server + 1 s), around the middle of the round trip.
  const offset = server + 500 - (sentAt + receivedAt) / 2
  offsetMs = Math.abs(offset) < NOISE_MS ? 0 : Math.round(offset)
}

/** Now, on the server's clock. */
export const serverNow = () => new Date(Date.now() + offsetMs)

/** For tests and diagnostics. */
export const serverOffsetMs = () => offsetMs
