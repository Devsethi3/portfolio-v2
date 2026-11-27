import { readFile } from "node:fs/promises"
import { neon } from "@neondatabase/serverless"

const connectionString = process.env.DATABASE_URL
if (!connectionString) throw new Error("DATABASE_URL is required")

const sql = neon(connectionString)
const name = "001_analytics.sql"
const migration = await readFile(
  new URL(`../db/migrations/${name}`, import.meta.url),
  "utf8"
)

for (const statement of migration
  .split(";")
  .map((part) => part.trim())
  .filter(Boolean)) {
  await sql.query(statement)
}

await sql`INSERT INTO analytics_migrations (name) VALUES (${name}) ON CONFLICT (name) DO NOTHING`
process.stdout.write(`Applied ${name}\n`)
