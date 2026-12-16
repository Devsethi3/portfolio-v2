import type { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/seo"

const paths = [
  "/",
  "/work/clause",
  "/work/archway",
  "/work/notch-toast",
  "/work/pixel",
  "/fragments/creating-product-launch-videos-with-remotion",
  "/fragments/self-hosting-nextjs-on-a-vps",
  "/fragments/testing-expo-apps-with-maestro",
  "/labs/character-facial-animation",
  "/labs/glass-buttons",
  "/labs/glass-carousel",
  "/labs/glass-stack-picker",
  "/labs/glass-timer-button",
  "/labs/hydration-timeline",
  "/labs/roller-stepper",
  "/labs/saas-metrics-3d",
  "/labs/search-input",
  "/labs/soft-icons",
] as const

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({
    url: path === "/" ? SITE_URL : `${SITE_URL}${path}`,
  }))
}
