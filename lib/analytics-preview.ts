import "server-only"

import { getAnalyticsSql } from "@/lib/analytics"

export type AnalyticsRange = "24h" | "7d" | "30d"
export type AnalyticsPoint = { label: string; visitors: number; views: number }
export type AnalyticsPreviewData = {
  visitors: number
  views: number
  visitorChange: number
  viewChange: number
  points: AnalyticsPoint[]
}

const ranges = {
  "24h": { duration: "24 hours", bucket: "hour", count: 24 },
  "7d": { duration: "7 days", bucket: "day", count: 7 },
  "30d": { duration: "30 days", bucket: "day", count: 30 },
} as const

const demos: Record<
  AnalyticsRange,
  Omit<AnalyticsPreviewData, "points"> & {
    points: Array<{ visitors: number; views: number }>
  }
> = {
  "24h": {
    visitors: 18,
    views: 37,
    visitorChange: 8.4,
    viewChange: 12.1,
    points: [
      { visitors: 1, views: 2 },
      { visitors: 3, views: 8 },
      { visitors: 7, views: 13 },
      { visitors: 4, views: 6 },
      { visitors: 9, views: 19 },
      { visitors: 6, views: 11 },
      { visitors: 8, views: 15 },
    ],
  },
  "7d": {
    visitors: 91,
    views: 162,
    visitorChange: -19.5,
    viewChange: -47.2,
    points: [
      { visitors: 10, views: 18 },
      { visitors: 30, views: 49 },
      { visitors: 17, views: 44 },
      { visitors: 10, views: 14 },
      { visitors: 13, views: 19 },
      { visitors: 11, views: 18 },
      { visitors: 8, views: 16 },
    ],
  },
  "30d": {
    visitors: 384,
    views: 728,
    visitorChange: 6.2,
    viewChange: -4.8,
    points: [
      { visitors: 42, views: 72 },
      { visitors: 58, views: 116 },
      { visitors: 51, views: 103 },
      { visitors: 63, views: 141 },
      { visitors: 49, views: 88 },
      { visitors: 67, views: 125 },
      { visitors: 54, views: 83 },
    ],
  },
}

function demoData(range: AnalyticsRange): AnalyticsPreviewData {
  const now = new Date()
  const demo = demos[range]
  const points = demo.points.map((point, index) => {
    const date = new Date(now)
    if (range === "24h") {
      date.setUTCHours(
        date.getUTCHours() - (demo.points.length - index - 1) * 3
      )
      return {
        ...point,
        label: date.toLocaleTimeString("en", {
          hour: "numeric",
          hour12: true,
          timeZone: "UTC",
        }),
      }
    }
    date.setUTCDate(
      date.getUTCDate() -
        (demo.points.length - index - 1) * (range === "30d" ? 5 : 1)
    )
    return {
      ...point,
      label: date.toLocaleDateString("en", {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      }),
    }
  })
  return { ...demo, points }
}

type Row = Record<string, unknown>

export async function getAnalyticsPreview(
  range: AnalyticsRange
): Promise<AnalyticsPreviewData> {
  const config = ranges[range]
  const sql = getAnalyticsSql()
  const [summaryResult, seriesResult] = await Promise.all([
    sql`
      WITH periods AS (
        SELECT
          count(*) FILTER (WHERE event_type = 'page_view' AND occurred_at >= now() - ${config.duration}::interval) AS views,
          count(DISTINCT visitor_hash) FILTER (WHERE occurred_at >= now() - ${config.duration}::interval) AS visitors,
          count(*) FILTER (WHERE event_type = 'page_view' AND occurred_at >= now() - (${config.duration}::interval * 2) AND occurred_at < now() - ${config.duration}::interval) AS previous_views,
          count(DISTINCT visitor_hash) FILTER (WHERE occurred_at >= now() - (${config.duration}::interval * 2) AND occurred_at < now() - ${config.duration}::interval) AS previous_visitors
        FROM analytics_events
      )
      SELECT views, visitors, previous_views, previous_visitors FROM periods
    `,
    sql`
      SELECT date_trunc(${config.bucket}, occurred_at) AS bucket,
        count(DISTINCT visitor_hash)::int AS visitors,
        count(*) FILTER (WHERE event_type = 'page_view')::int AS views
      FROM analytics_events
      WHERE occurred_at >= now() - ${config.duration}::interval
      GROUP BY 1 ORDER BY 1
    `,
  ])
  const summaryRows = summaryResult as unknown as Row[]
  const seriesRows = seriesResult as unknown as Row[]
  const summary = summaryRows[0] ?? {}
  const currentVisitors = Number(summary.visitors ?? 0)
  const currentViews = Number(summary.views ?? 0)
  const previousVisitors = Number(summary.previous_visitors ?? 0)
  const previousViews = Number(summary.previous_views ?? 0)
  const change = (current: number, previous: number) =>
    previous === 0
      ? current === 0
        ? 0
        : 100
      : Math.round(((current - previous) / previous) * 1000) / 10

  if (currentVisitors === 0 && currentViews === 0) return demoData(range)

  return {
    visitors: currentVisitors,
    views: currentViews,
    visitorChange: change(currentVisitors, previousVisitors),
    viewChange: change(currentViews, previousViews),
    points: seriesRows.map((row) => {
      const date = new Date(String(row.bucket))
      return {
        label:
          range === "24h"
            ? date.toLocaleTimeString("en", {
                hour: "numeric",
                hour12: true,
                timeZone: "UTC",
              })
            : date.toLocaleDateString("en", {
                month: "short",
                day: "numeric",
                timeZone: "UTC",
              }),
        visitors: Number(row.visitors),
        views: Number(row.views),
      }
    }),
  }
}
