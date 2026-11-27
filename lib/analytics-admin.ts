import "server-only"

import { timingSafeEqual } from "node:crypto"

export const ANALYTICS_ADMIN_COOKIE = "analytics_admin"

export function isValidAdminToken(candidate: string | undefined) {
  const expected = process.env.ANALYTICS_ADMIN_TOKEN
  if (!candidate || !expected) return false
  const candidateBuffer = Buffer.from(candidate)
  const expectedBuffer = Buffer.from(expected)
  return (
    candidateBuffer.length === expectedBuffer.length &&
    timingSafeEqual(candidateBuffer, expectedBuffer)
  )
}
