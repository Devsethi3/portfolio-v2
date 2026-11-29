import { createPageMetadata } from "@/lib/seo"
import { HydrationTimeline } from "@/components/ui/hydration-timeline"
import { LabDetailLayout } from "@/components/portfolio/lab-detail-layout"

export const metadata = createPageMetadata({
  title: "Hydration Timeline",
  description:
    "An interactive hydration timeline with a day selector and expandable daily report.",
  path: "/labs/hydration-timeline",
})

const notes = [
  {
    label: "Day selector",
    text: "Drag the date dock or use its controls to move between days.",
  },
  {
    label: "Report",
    text: "Open the selected day to see its hydration report, then close it to return to the timeline.",
  },
  {
    label: "Feedback",
    text: "The dock and report use coordinated motion and subtle selection cues.",
  },
]

export default function HydrationTimelinePage() {
  return (
    <LabDetailLayout
      previewId="hydration-timeline"
      title="Hydration Timeline"
      description="A compact hydration tracker that lets you move through days and unfold a daily report."
      instructions="Choose a day, then open its report"
      notes={notes}
    >
      <section
        aria-label="Interactive Hydration Timeline demo"
        className="mt-6 grid min-h-[26rem] place-items-center overflow-hidden rounded-2xl border border-border/60 bg-muted/55 p-5 shadow-[inset_0_1px_0_color-mix(in_oklab,var(--card)_75%,transparent)] sm:mt-8"
      >
        <HydrationTimeline />
      </section>
    </LabDetailLayout>
  )
}
