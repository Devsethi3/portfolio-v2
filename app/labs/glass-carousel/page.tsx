import { createPageMetadata } from "@/lib/seo"
import { ViewTransition } from "react"
import Image from "next/image"
import Link from "next/link"
import { GlassCarousel } from "@/components/lab-previews/glass-carousel"
import { PortfolioHeader } from "@/components/portfolio/portfolio-header"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowTurnBackwardIcon,
  ArrowUpRight01Icon,
} from "@hugeicons/core-free-icons"

export const metadata = createPageMetadata({
  title: "Glass Carousel",
  description:
    "An interactive carousel experiment exploring depth, glass edges, and tactile motion.",
  path: "/labs/glass-carousel",
})

const notes = [
  {
    label: "Interaction",
    text: "Drag to browse, or focus the carousel and use the arrow keys. A gentle drift keeps the strip moving when you leave it alone.",
  },
  {
    label: "Material",
    text: "Each orb grows as it reaches the center. A canvas layer traces the glass edge, while the artwork stays crisp underneath.",
  },
  {
    label: "Details",
    text: "The loop wraps continuously, pointer release adds a little inertia, and reduced-motion preferences pause the automatic movement.",
  },
]

export default function GlassCarouselPage() {
  return (
    <main className="geist-portfolio-type min-h-svh px-4 pt-6 pb-20 font-medium sm:px-6 sm:pt-10">
      <div className="mx-auto max-w-lg">
        <PortfolioHeader />

        <div className="mt-6">
          <Link
            href="/#labs"
            transitionTypes={["lab-navigation"]}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground"
          >
            <HugeiconsIcon
              icon={ArrowTurnBackwardIcon}
              strokeWidth={2}
              className="size-3.5 transition-transform group-hover:-translate-x-0.5"
            />
            Back
          </Link>

          <div className="mt-5">
            {/* <p className="font-mono text-[11px] tracking-[0.12em] text-muted-foreground">
              LAB / 01
            </p> */}
            <h1 className="mt-3 text-xl text-foreground font-medium">
              Glass Carousel
            </h1>
            <p className="mt-4 max-w-xl font-medium text-[15px] text-foreground/65">
              A small study in making a horizontal carousel feel like a row of
              objects you can reach out and touch. Drag through the glass orbs
            </p>
          </div>
        </div>

        <ViewTransition name="lab-glass-carousel" share="lab-preview" default="none">
          <section
            aria-label="Interactive Glass Carousel demo"
            className="mt-6 grid min-h-[31rem] place-items-center overflow-hidden rounded-2xl border border-border/60 bg-muted/55 px-5 py-8 shadow-[inset_0_1px_0_color-mix(in_oklab,var(--card)_75%,transparent)] sm:mt-8"
          >
            <GlassCarousel />
          </section>
        </ViewTransition>
        <p className="mt-3 text-center font-medium text-xs text-muted-foreground">
          Drag horizontally or focus the carousel
        </p>

        <section aria-labelledby="notes-heading" className="mt-14 sm:mt-16 font-medium">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[12px] font-medium tracking-[0.12em] text-muted-foreground">
              notes
            </span>
            {/* <span aria-hidden="true" className="h-px flex-1 bg-border/70" /> */}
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

        <section aria-labelledby="featured-heading" className="mt-10 font-medium">
          <div className="mb-4 flex flex-col gap-2">
            {/* <h2
              id="featured-heading"
              className="font-mono text-[11px] tracking-[0.12em] text-muted-foreground"
            >
              featured
            </h2> */}
            <p className="text-sm text-foreground/65">
              Featured in <span className="font-medium text-foreground">Vibrant Design</span>, a showcase of creative web experiments.


            </p>
            <p className="text-sm text-foreground/65">
              Glass Sphere Slider
              A minimal mobile AI landing screen with a draggable glassmorphic orb carousel, soft gradients, and clean typography
            </p>
          </div>

          <a
            href="https://vibrant.design/feed/mdkpdaw-glass-sphere-slider"
            target="_blank"
            rel="noreferrer"
            className="group grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-border/70 py-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring font-medium"
          >
            <div className="flex min-w-0 items-center gap-3">
              <Image
                src="/vibrant-design-logo.png"
                alt=""
                width={36}
                height={36}
                className="size-9 shrink-0 rounded-lg border border-border/60 bg-white object-contain"
              />
              <div className="min-w-0 group">
                <p className="text-sm font-medium group-hover:underline underline-offset-2 text-foreground">
                  Vibrant Design
                </p>
                <p className="mt-1 truncate text-sm text-muted-foreground transition-colors group-hover:text-foreground/75">
                  vibrant.design/feed/mdkpdaw-glass-sphere-slider
                </p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground transition-colors group-hover:text-foreground">
              <HugeiconsIcon
                icon={ArrowUpRight01Icon}
                strokeWidth={2.5}
                className="size-3.5"
              />
            </span>
          </a>
        </section>

        <footer className="mt-10 pt-5 flex justify-between text-sm leading-5 text-muted-foreground font-medium">
          <span className="block">Made with</span>
          <span className="mt-1 block text-foreground/75">
            Motion, React and Next.js
          </span>
        </footer>
      </div>
    </main>
  )
}
