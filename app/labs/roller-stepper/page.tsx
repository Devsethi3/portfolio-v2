import { createPageMetadata } from "@/lib/seo"
import { RollerStepperDemo } from "@/components/roller-stepper"
import { LabDetailLayout } from "@/components/portfolio/lab-detail-layout"

export const metadata = createPageMetadata({
  title: "Roller Stepper",
  description:
    "An interactive quantity stepper with a rolling mechanical numeral display.",
  path: "/labs/roller-stepper",
})

const notes = [
  {
    label: "Control",
    text: "Use the arrow buttons or focus the quantity and press Up or Down to change the value.",
  },
  {
    label: "Range",
    text: "The quantity stays between one and ten. Home and End jump to either limit.",
  },
  {
    label: "Motion",
    text: "The numeral reel and side ribs travel together, with transitions disabled for reduced motion.",
  },
]

export default function RollerStepperPage() {
  return (
    <LabDetailLayout
      previewId="roller-stepper"
      title="Roller Stepper"
      description="A mechanical quantity control that turns a simple stepper into a small physical interaction."
      instructions="Use the arrows or focus the quantity and press ↑ / ↓"
      notes={notes}
    >
      <section
        aria-label="Interactive Roller Stepper demo"
        className="mt-6 h-[26rem] overflow-hidden rounded-2xl border border-border/60 bg-muted/55 p-5 shadow-[inset_0_1px_0_color-mix(in_oklab,var(--card)_75%,transparent)] sm:mt-8"
      >
        <RollerStepperDemo showcase />
      </section>
    </LabDetailLayout>
  )
}
