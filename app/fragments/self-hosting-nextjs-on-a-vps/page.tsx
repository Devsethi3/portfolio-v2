import type { Metadata } from "next"
import { SelfHostingNextjsArticle } from "@/components/fragments/self-hosting-nextjs-article"
import { ScrollFadeViewport } from "@/components/ui/scroll-fade-viewport"

export const metadata: Metadata = {
  title: "Self-Hosting Next.js on a VPS",
  description:
    "A practical guide to deploying, securing, and maintaining a Next.js application on your own VPS.",
}

export default function SelfHostingNextjsOnAVpsPage() {
  return (
    <ScrollFadeViewport>
      <SelfHostingNextjsArticle />
    </ScrollFadeViewport>
  )
}
