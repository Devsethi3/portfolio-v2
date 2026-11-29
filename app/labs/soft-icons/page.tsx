import { createPageMetadata } from "@/lib/seo"
import { SoftIconsLab } from "@/components/labs/soft-icons-lab"
import { LabDetailLayout } from "@/components/portfolio/lab-detail-layout"

export const metadata = createPageMetadata({
  title: "Soft Icons",
  description:
    "A small collection of soft, animated icon states for familiar interface actions.",
  path: "/labs/soft-icons",
})

const notes = [
  {
    label: "Morphs",
    text: "Each icon shifts into a related state, from play to pause and lock to unlock.",
  },
  {
    label: "Input",
    text: "Every icon is a button. Click, tap, or focus one and press Enter or Space to toggle it.",
  },
  {
    label: "Motion",
    text: "Path transitions share a spring feel, with reduced-motion preferences respected.",
  },
]

export default function SoftIconsPage() {
  return (
    <LabDetailLayout
      previewId="soft-icons"
      title="Soft Icons"
      description="A set of familiar controls with a softer touch. Each icon morphs into its alternate state with a small, springy transition."
      instructions="Click or tap an icon to see its alternate state"
      notes={notes}
    >
      <section
        aria-label="Interactive Soft Icons demo"
        className="mt-6 grid min-h-[26rem] place-items-center overflow-hidden rounded-2xl border border-border/60 bg-muted/55 px-5 py-8 shadow-[inset_0_1px_0_color-mix(in_oklab,var(--card)_75%,transparent)] sm:mt-8"
      >
        <SoftIconsLab />
      </section>
    </LabDetailLayout>
  )
}
