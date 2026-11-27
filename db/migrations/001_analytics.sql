CREATE TABLE IF NOT EXISTS analytics_visitors (
  visitor_hash text PRIMARY KEY,
  first_seen_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS analytics_sessions (
  id uuid PRIMARY KEY,
  visitor_hash text NOT NULL REFERENCES analytics_visitors(visitor_hash) ON DELETE CASCADE,
  started_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  page_view_count integer NOT NULL DEFAULT 0 CHECK (page_view_count >= 0),
  landing_path text NOT NULL,
  referrer_host text
);

CREATE INDEX IF NOT EXISTS analytics_sessions_started_at_idx
  ON analytics_sessions (started_at DESC);
CREATE INDEX IF NOT EXISTS analytics_sessions_visitor_started_idx
  ON analytics_sessions (visitor_hash, started_at DESC);

CREATE TABLE IF NOT EXISTS analytics_events (
  event_id uuid PRIMARY KEY,
  session_id uuid NOT NULL REFERENCES analytics_sessions(id) ON DELETE CASCADE,
  visitor_hash text NOT NULL REFERENCES analytics_visitors(visitor_hash) ON DELETE CASCADE,
  event_type text NOT NULL CHECK (event_type IN ('page_view', 'custom')),
  path text NOT NULL,
  event_name text,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  properties jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS analytics_events_occurred_at_idx
  ON analytics_events (occurred_at DESC);
CREATE INDEX IF NOT EXISTS analytics_events_path_occurred_idx
  ON analytics_events (path, occurred_at DESC);
CREATE INDEX IF NOT EXISTS analytics_events_type_occurred_idx
  ON analytics_events (event_type, occurred_at DESC);

CREATE TABLE IF NOT EXISTS analytics_daily (
  day date PRIMARY KEY,
  views bigint NOT NULL DEFAULT 0,
  visitors bigint NOT NULL DEFAULT 0,
  visits bigint NOT NULL DEFAULT 0,
  bounces bigint NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS analytics_ingest_limits (
  session_id uuid NOT NULL,
  window_start timestamptz NOT NULL,
  hits integer NOT NULL DEFAULT 1,
  PRIMARY KEY (session_id, window_start)
);

CREATE TABLE IF NOT EXISTS analytics_migrations (
  name text PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now()
);
