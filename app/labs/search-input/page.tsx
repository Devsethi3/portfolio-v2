import { createPageMetadata } from "@/lib/seo"
import { DepthSearchInputLab } from "@/components/labs/depth-search-input"
import { LabDetailLayout } from "@/components/portfolio/lab-detail-layout"

export const metadata = createPageMetadata({
  title: "Depth Search Input",
  description:
    "A search field with a magnifying-glass caret and tactile particle feedback.",
  path: "/labs/search-input",
})

const notes = [
  {
    label: "Focus",
    text: "The magnifying glass shifts into a caret as the field receives focus and typing begins.",
  },
  {
    label: "Feedback",
    text: "Typing uses the input’s particle treatment while keeping a standard text field underneath.",
  },
  {
    label: "Access",
    text: "The field retains native text editing, focus, and screen-reader labeling behavior.",
  },
]

export default function SearchInputPage() {
  return (
    <LabDetailLayout
      previewId="depth-search-input"
      title="Depth Search Input"
      description="A search field that turns its magnifying-glass icon into a caret when you start typing."
      instructions="Focus the field and try typing"
      notes={notes}
    >
      <section
        aria-label="Interactive search input demo"
        className="relative mt-6 h-64 overflow-hidden rounded-2xl border border-border/60 sm:mt-8"
      >
        <DepthSearchInputLab />
      </section>
    </LabDetailLayout>
  )
}
