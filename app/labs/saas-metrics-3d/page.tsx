import { createPageMetadata } from "@/lib/seo"
import { SaasMetrics3DLab } from "@/components/labs/saas-metrics-3d-lab"
import { LabDetailLayout } from "@/components/portfolio/lab-detail-layout"

export const metadata = createPageMetadata({
  title: "SaaS Metrics 3D",
  description:
    "An interactive 3D metrics scene for comparing SaaS product performance.",
  path: "/labs/saas-metrics-3d",
})

const notes = [
  {
    label: "Datasets",
    text: "Use the product control to cycle through Slack, Notion, and Figma metrics.",
  },
  {
    label: "Depth",
    text: "Layered bars and a platform give each metric a sense of depth without hiding its value.",
  },
  {
    label: "Motion",
    text: "The bars and values settle into their new positions as the selected product changes.",
  },
]

export default function SaasMetrics3DPage() {
  return (
    <LabDetailLayout
      previewId="saas-metrics-3d"
      title="SaaS Metrics 3D"
      description="A three-dimensional metrics study that compares the performance of familiar SaaS products."
      instructions="Select the product control to see the next dataset"
      notes={notes}
    >
      <section
        aria-label="Interactive SaaS Metrics 3D demo"
        className="mt-6 overflow-hidden rounded-2xl border border-border/60 bg-muted/55 p-3 shadow-[inset_0_1px_0_color-mix(in_oklab,var(--card)_75%,transparent)] sm:mt-8 sm:p-4"
      >
        <SaasMetrics3DLab />
      </section>
    </LabDetailLayout>
  )
}
