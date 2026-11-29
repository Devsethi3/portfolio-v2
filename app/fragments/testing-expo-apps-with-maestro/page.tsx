import { createPageMetadata } from "@/lib/seo"
import { MaestroArticle } from "@/components/fragments/maestro-article"
import { ScrollFadeViewport } from "@/components/ui/scroll-fade-viewport"

export const metadata = createPageMetadata({
  title: "Testing Expo apps with Maestro",
  description:
    "A practical setup for fast, reliable mobile UI checks in an Expo app using Maestro.",
  path: "/fragments/testing-expo-apps-with-maestro",
})

export default function TestingExpoAppsWithMaestroPage() {
  return (
    <ScrollFadeViewport>
      <MaestroArticle />
    </ScrollFadeViewport>
  )
}
