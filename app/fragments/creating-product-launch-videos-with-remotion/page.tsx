import { createPageMetadata } from "@/lib/seo"
import { RemotionProductLaunchArticle } from "@/components/fragments/remotion-product-launch-article"
import { ScrollFadeViewport } from "@/components/ui/scroll-fade-viewport"

export const metadata = createPageMetadata({
  title: "Creating Product Launch Videos with Remotion",
  description:
    "A demo walkthrough for turning a product story into a repeatable Remotion launch video.",
  path: "/fragments/creating-product-launch-videos-with-remotion",
})

export default function CreatingProductLaunchVideosWithRemotionPage() {
  return (
    <ScrollFadeViewport>
      <RemotionProductLaunchArticle />
    </ScrollFadeViewport>
  )
}
