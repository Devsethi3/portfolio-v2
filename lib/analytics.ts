import "server-only"

import { neon } from "@neondatabase/serverless"

let sqlClient: ReturnType<typeof neon> | undefined

export function getAnalyticsSql() {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) throw new Error("DATABASE_URL is required")
  sqlClient ??= neon(connectionString)
  return sqlClient
}

export function analyticsHashSecret() {
  const secret = process.env.ANALYTICS_HASH_SECRET
  if (!secret || secret.length < 32) {
    throw new Error("ANALYTICS_HASH_SECRET must contain at least 32 characters")
  }
  return secret
}
