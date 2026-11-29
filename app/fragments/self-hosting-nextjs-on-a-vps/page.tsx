import { createPageMetadata } from "@/lib/seo"
import { SelfHostingNextjsArticle } from "@/components/fragments/self-hosting-nextjs-article"
import { ScrollFadeViewport } from "@/components/ui/scroll-fade-viewport"

export const metadata = createPageMetadata({
  title: "Self-Hosting Next.js on a VPS",
  description:
    "A practical guide to deploying, securing, and maintaining a Next.js application on your own VPS.",
  path: "/fragments/self-hosting-nextjs-on-a-vps",
})

export default function SelfHostingNextjsOnAVpsPage() {
  return (
    <ScrollFadeViewport>
      <SelfHostingNextjsArticle />
    </ScrollFadeViewport>
  )
}
