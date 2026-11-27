import { neon } from "@neondatabase/serverless"

const connectionString = process.env.DATABASE_URL
if (!connectionString) throw new Error("DATABASE_URL is required")
const sql = neon(connectionString)

await sql`
  WITH event_days AS (
    SELECT occurred_at::date AS day,
      count(*) FILTER (WHERE event_type = 'page_view') AS views,
      count(DISTINCT visitor_hash) AS visitors
    FROM analytics_events
    WHERE occurred_at < current_date - interval '400 days'
    GROUP BY occurred_at::date
  ), session_days AS (
    SELECT started_at::date AS day,
      count(*) AS visits,
      count(*) FILTER (WHERE page_view_count = 1) AS bounces
    FROM analytics_sessions
    WHERE started_at < current_date - interval '400 days'
    GROUP BY started_at::date
  )
  INSERT INTO analytics_daily (day, views, visitors, visits, bounces, updated_at)
  SELECT event_days.day, event_days.views, event_days.visitors,
    coalesce(session_days.visits, 0), coalesce(session_days.bounces, 0), now()
  FROM event_days
  LEFT JOIN session_days USING (day)
  ON CONFLICT (day) DO UPDATE SET
    views = EXCLUDED.views,
    visitors = EXCLUDED.visitors,
    visits = EXCLUDED.visits,
    bounces = EXCLUDED.bounces,
    updated_at = now()
`

await sql`DELETE FROM analytics_sessions WHERE started_at < now() - interval '400 days'`
await sql`DELETE FROM analytics_events WHERE occurred_at < now() - interval '400 days'`
await sql`DELETE FROM analytics_visitors v WHERE NOT EXISTS (SELECT 1 FROM analytics_events e WHERE e.visitor_hash = v.visitor_hash)`
await sql`DELETE FROM analytics_ingest_limits WHERE window_start < now() - interval '2 hours'`
process.stdout.write(
  "Rolled up older analytics and removed raw records past 400 days.\n"
)
