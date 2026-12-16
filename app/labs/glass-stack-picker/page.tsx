import { createPageMetadata } from "@/lib/seo"
import { ViewTransition } from "react"
import Link from "next/link"
import { GlassStackPicker } from "@/components/glass-stack-picker"
import { PortfolioHeader } from "@/components/portfolio/portfolio-header"
import { ArrowTurnBackwardIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

export const metadata = createPageMetadata({
  title: "Glass Stack Picker",
  description:
    "An interactive glass wheel for browsing and selecting a stack of validation checks.",
  path: "/labs/glass-stack-picker",
})

const notes = [
  {
    label: "Interaction",
    text: "Drag the stack vertically, scroll, or use the arrow keys to move between checks.",
  },
  {
    label: "Depth",
    text: "Cards rise and settle with spring motion. Perspective, blur, and the stack a layered glass feel.",
  },
  {
    label: "Selection",
    text: "The wheel loops continuously while keeping the current check available to assistive as a selectable option.",
  },
]

export default function GlassStackPickerPage() {
  return (
    <main className="geist-portfolio-type min-h-svh px-4 pt-6 pb-20 font-medium sm:px-6 sm:pt-10">
      <div className="mx-auto max-w-lg">
        <PortfolioHeader />

        <div className="mt-6">
          <Link
            href="/#labs"
            transitionTypes={["lab-navigation"]}
            className="group inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground"
          >
            <HugeiconsIcon
              icon={ArrowTurnBackwardIcon}
              strokeWidth={2}
              className="size-3.5 transition-transform group-hover:-translate-x-0.5"
            />
            Back
          </Link>

          <div className="mt-5">
            <h1 className="mt-3 text-xl font-medium text-foreground">
              Glass Stack Picker
            </h1>
            <p className="mt-4 max-w-xl text-[15px] font-medium text-foreground/65">
              A tactile wheel for moving through a stack of validation checks.
              Drag, scroll, or use the arrow keys to bring each glass card into
              focus.
            </p>
          </div>
        </div>

        <ViewTransition name="lab-glass-stack-picker" share="lab-preview" default="none">
          <section
            aria-label="Interactive Glass Stack Picker demo"
            className="[--info:oklch(0.715_0.151_244)] [--spectrum-peach:oklch(0.88_0.09_49)] [--spectrum-violet:oklch(0.65_0.21_292)] [--success:oklch(0.728_0.204_151.5)] mt-6 grid aspect-square place-items-center overflow-hidden rounded-2xl border border-border/60 bg-muted/55 p-5 shadow-[inset_0_1px_0_color-mix(in_oklab,var(--card)_75%,transparent)] sm:mt-8 sm:p-6"
          >
            <GlassStackPicker className="w-full max-w-[420px]" />
          </section>
        </ViewTransition>
        <p className="mt-3 text-center text-xs font-medium text-muted-foreground">
          Drag vertically, scroll, or use ↑ / ↓ to choose a check
        </p>

        <section aria-labelledby="notes-heading" className="mt-14 font-medium sm:mt-16">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] tracking-[0.12em] text-muted-foreground">
              notes
            </span>
          </div>
          <h2 id="notes-heading" className="sr-only">
            Design notes
          </h2>
          <dl className="mt-2 divide-y divide-border/70">
            {notes.map((note) => (
              <div
                key={note.label}
                className="grid gap-2 py-5 sm:grid-cols-[8rem_1fr] sm:gap-5"
              >
                <dt className="text-sm font-medium">{note.label}</dt>
                <dd className="text-sm leading-6 text-foreground/65">
                  {note.text}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <footer className="mt-10 flex justify-between border-t border-border/70 pt-5 text-sm leading-5 font-medium text-muted-foreground">
          <span>Made with</span>
          <span className="text-foreground/75">Motion, React and Next.js</span>
        </footer>
      </div>
    </main>
  )
}
