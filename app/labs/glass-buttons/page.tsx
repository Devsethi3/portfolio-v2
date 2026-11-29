import { createPageMetadata } from "@/lib/seo"
import Image from "next/image"
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { GlassButtons } from "@/components/lab-previews/glass-buttons"
import { LabDetailLayout } from "@/components/portfolio/lab-detail-layout"

export const metadata = createPageMetadata({
  title: "Glass Buttons",
  description:
    "An animated glass button group that reshapes as payment actions change.",
  path: "/labs/glass-buttons",
})

const notes = [
  {
    label: "States",
    text: "Choose Pay or Request to reveal the next set of actions, then use Close to return.",
  },
  {
    label: "Keyboard",
    text: "The buttons keep native keyboard behavior, and Escape closes the active state and returns focus.",
  },
  {
    label: "Material",
    text: "A shared glass silhouette stretches between actions while its contents move into place.",
  },
]

const withAnimationCredit = {
  label: "withAnimation",
  avatarUrl:
    "https://pbs.twimg.com/profile_images/2094576022234841088/PCtXE_78_400x400.png",
}

export default function GlassButtonsPage() {
  return (
    <LabDetailLayout
      title="Glass Buttons"
      description="A small payment action bar where the glass container reshapes around each set of choices."
      instructions="Choose Pay or Request, then press Escape to close"
      notes={notes}
      afterNotes={
        <section aria-labelledby="featured-heading" className="mt-10">
          <div className="mb-4 flex flex-col gap-2">
            <p className="text-sm text-foreground/65">
              Featured in <strong>Best Designs on X</strong>, a showcase of
              standout designs shared on X.
            </p>
            <p className="text-sm text-foreground/65">
              Glass Buttons A glass
              action bar that reshapes Pay and Request into their next set of
              choices.
            </p>
          </div>
        

          <a
            href="https://bestdesignsonx.com/imsethidev/status/2116191618852385180"
            target="_blank"
            rel="noreferrer"
            aria-label="Open Glass Buttons feature on Best Designs on X"
            className="group grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-border/70 py-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <div className="flex min-w-0 items-center gap-3">
              <Image
                src="/bestdesignsonx.webp"
                alt=""
                width={36}
                height={36}
                className="size-9 shrink-0 rounded-lg object-contain"
              />
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground group-hover:underline underline-offset-2">
                  Best Designs on X
                </p>
                <p className="mt-1 truncate text-sm text-muted-foreground transition-colors group-hover:text-foreground/75">
                  bestdesignsonx.com/imsethidev/status/2116191618852385180
                </p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground transition-colors group-hover:text-foreground">
              Open
              <HugeiconsIcon
                icon={ArrowUpRight01Icon}
                strokeWidth={2}
                className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </span>
          </a>
        </section>
      }
      credit={withAnimationCredit}
    >
      <section
        aria-label="Interactive Glass Buttons demo"
        className="[--info:oklch(0.715_0.151_244)] [--success:oklch(0.728_0.204_151.5)] mt-6 grid min-h-[22rem] place-items-center overflow-hidden rounded-2xl border border-border/60 bg-muted/55 px-5 py-8 shadow-[inset_0_1px_0_color-mix(in_oklab,var(--card)_75%,transparent)] sm:mt-8"
      >
        <GlassButtons className="w-full" />
      </section>
    </LabDetailLayout>
  )
}
