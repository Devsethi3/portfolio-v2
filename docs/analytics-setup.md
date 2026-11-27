# Analytics setup

The analytics backend uses Neon Postgres. The browser sends events only after a visitor opts in; the browser never receives the database connection string.

## Environment

Keep these values in `.env.local` for development and in the deployment provider's encrypted environment settings for production:

```dotenv
DATABASE_URL=your-Neon-pooled-connection-string
ANALYTICS_HASH_SECRET=at-least-32-random-characters
ANALYTICS_ADMIN_TOKEN=another-long-random-secret
```

Generate separate random secrets with `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`. Do not commit `.env.local` or expose these values with a `NEXT_PUBLIC_` prefix. Use Neon's pooled connection string for the running app.

## Create or update the schema

The migration creates visitor, session, event, daily aggregate, and ingest-limit tables with indexes and uniqueness constraints. Run it from the project root after configuring the environment:

```bash
pnpm db:migrate
```

This is safe to rerun. The schema migration is checked in at `db/migrations/001_analytics.sql`.

## Use the dashboard

Start the app and visit `/analytics`. Enter `ANALYTICS_ADMIN_TOKEN`; the server sets an HttpOnly, SameSite cookie. The dashboard shows the last seven days of visitors, page views, visits, bounce rate, and top pages. Requests carrying the admin cookie are excluded from collection.

## Retention

Raw analytics events and sessions are kept for 400 days. Older data is summarized by UTC day before the raw rows are removed. Schedule this command weekly in CI or a trusted server cron, using the production `DATABASE_URL`:

```bash
pnpm db:analytics-maintain
```

Review the retention period against your privacy requirements before production use. No raw IP address or full referrer URL is saved. Visitor IDs are HMAC-hashed server-side; keep `ANALYTICS_HASH_SECRET` stable or existing visitor continuity will reset.
