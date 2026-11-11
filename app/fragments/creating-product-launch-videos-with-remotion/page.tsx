import type { Metadata } from "next"
import { RemotionProductLaunchArticle } from "@/components/fragments/remotion-product-launch-article"

export const metadata: Metadata = {
  title: "Creating Product Launch Videos with Remotion",
  description:
    "A demo walkthrough for turning a product story into a repeatable Remotion launch video.",
}

export default function CreatingProductLaunchVideosWithRemotionPage() {
  return <RemotionProductLaunchArticle />
}
