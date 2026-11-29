import type { MetadataRoute } from "next"
import { SITE_DESCRIPTION } from "@/lib/seo"

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Dev Sethi | Product Engineer",
    short_name: "Dev Sethi",
    description: SITE_DESCRIPTION,
    start_url: "/",
    scope: "/",
    lang: "en",
    display: "browser",
    background_color: "#fafafa",
    theme_color: "#fafafa",
    icons: [{ src: "/favicon.ico", sizes: "any", type: "image/x-icon" }],
  }
}
