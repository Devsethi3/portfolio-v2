import { createPageMetadata } from "@/lib/seo"
import { GlassTimerButton } from "@/components/labs/glass-timer-button"
import { LabDetailLayout } from "@/components/portfolio/lab-detail-layout"

export const metadata = createPageMetadata({
  title: "Glass Timer Button",
  description:
    "An interactive glass timer control with start, pause, resume, and stop states.",
  path: "/labs/glass-timer-button",
})

const notes = [
  {
    label: "Control",
    text: "Start the timer, pause and resume it with the primary button, or stop it while paused.",
  },
  {
    label: "Progress",
    text: "The time and circular progress indicator update as the countdown runs.",
  },
  {
    label: "Motion",
    text: "The controls rearrange between states and honor reduced motion preferences.",
  },
]

export default function GlassTimerButtonPage() {
  return (
    <LabDetailLayout
      title="Glass Timer Button"
      description="A glass timer control that changes shape as the countdown moves between its states."
      instructions="Start, pause, resume, or stop the timer"
      notes={notes}
    >
      <section
        aria-label="Interactive Glass Timer Button demo"
        className="mt-6 grid min-h-[22rem] place-items-center overflow-hidden rounded-2xl border border-border/60 bg-muted/55 px-5 py-8 shadow-[inset_0_1px_0_color-mix(in_oklab,var(--card)_75%,transparent)] sm:mt-8"
      >
        <GlassTimerButton transitionName="lab-glass-timer-button" />
      </section>
    </LabDetailLayout>
  )
}
