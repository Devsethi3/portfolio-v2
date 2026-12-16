import { ArrowTurnBackwardIcon, ArrowUpRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Image from "next/image"
import { createPageMetadata } from "@/lib/seo"
import Link from "next/link"
import { ThemeToggle } from "@/components/portfolio/theme-toggle"

export const metadata = createPageMetadata({
  title: "Archway - Design your system before you build it",
  description:
    "Archway is an open-source architecture canvas for developers to design systems, spot risks, and turn diagrams into project scaffolding.",
  path: "/work/archway",
  image: {
    path: "/Archway-1.png",
    width: 1918,
    height: 898,
    alt: "Archway architecture canvas with connected services and a live design review",
  },
})

const technologies = [
  "Next.js",
  "React Flow",
  "PostgreSQL",
  "Prisma",
  "Zustand",
  "OpenRouter",
]

export default function ArchwayCaseStudyPage() {
  return (
    <main className="geist-portfolio-type min-h-dvh px-4 py-16 sm:px-10 sm:py-24">
      <article className="mx-auto max-w-[640px]">
        <header>
          <div className="mb-6 flex items-center justify-between">
            <Link href="/#work" className="group flex cursor-pointer items-center gap-2 hover:underline">
              <HugeiconsIcon
                icon={ArrowTurnBackwardIcon}
                strokeWidth={2.5}
                className="size-3.5 transition-transform group-hover:-translate-x-0.5"
              />
              <span className="text-sm font-medium">Back</span>
            </Link>
            <ThemeToggle />
          </div>
          <p className="text-[15px] font-medium text-foreground/40">
            Founder &amp; Engineer / 2026
          </p>
          <h1 className="font-medium">Archway</h1>
          <p className="mt-5 text-[15px] font-medium text-foreground/65">
            An open-source system architecture canvas for developers. Map
            services and infrastructure, spot design gaps as you work, and turn
            your architecture into a useful starting point for implementation.
          </p>
          <p className="mt-5 text-[15px] font-medium text-foreground/40">
            {technologies.join(" · ")}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Link
              href="https://archway.devsethi.site"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-[15px] font-medium text-foreground underline underline-offset-2 transition-colors hover:text-foreground/80"
            >
              Visit site
              <HugeiconsIcon
                icon={ArrowUpRight01Icon}
                className="size-4"
                strokeWidth={2}
              />
            </Link>
            <Link
              href="https://github.com/Devsethi3/Archway"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-[15px] font-medium text-foreground underline underline-offset-2 transition-colors hover:text-foreground/80"
            >
              GitHub
              <HugeiconsIcon
                icon={ArrowUpRight01Icon}
                className="size-4"
                strokeWidth={2}
              />
            </Link>
          </div>
        </header>

        <figure className="mt-10">
          <div className="overflow-hidden rounded-lg border bg-muted p-2">
            <div className="relative aspect-square overflow-hidden rounded-md sm:aspect-[1919/915]">
              <Image
                src="/archway-1.png"
                alt="Archway architecture canvas with connected services and a live design review"
                fill
                sizes="(max-width: 900px) calc(100vw - 3rem), 840px"
                className="object-cover"
                priority
              />
            </div>
          </div>
        </figure>

        <section
          className="mt-16 space-y-3 font-medium text-[15px] text-foreground/65"
          aria-labelledby="what-i-did"
        >
          <h2 id="what-i-did" className="mb-5 font-medium text-foreground">
            What I did
          </h2>
          <p>
            System diagrams often end up on whiteboards or in chat, then fall
            out of date. I built Archway as a canvas developers can keep using
            as their systems change.
          </p>
          <p>
            The canvas uses smart components and connections to map services,
            databases, queues, and how they communicate. It checks for risks
            like security gaps and bottlenecks while changes are still easy to
            make.
          </p>
          <p>
            Archway can also turn a design into project and infrastructure
            scaffolding. I wanted it to help developers ask the hard
            architecture questions early, while there’s still room to change
            direction.
          </p>
        </section>
      </article>
    </main>
  )
}
