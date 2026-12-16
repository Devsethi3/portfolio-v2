import { ArrowTurnBackwardIcon, ArrowUpRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Image from "next/image"
import { createPageMetadata } from "@/lib/seo"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/portfolio/theme-toggle"

export const metadata = createPageMetadata({
  title: "Clause - Making contracts feel less complicated",
  description:
    "Clause is a contract workspace for freelancers to create, customize, send, sign, and manage agreements.",
  path: "/work/clause",
  image: {
    path: "/clause.png",
    width: 1391,
    height: 911,
    alt: "Clause contract editor with a live agreement preview",
  },
})

const technologies = [
  "Next.js",
  "TypeScript",
  "Neon DB",
  "Better Auth",
  "Dodo Payments",
]

export default function ClauseCaseStudyPage() {
  return (
    <main className="geist-portfolio-type min-h-dvh px-4 py-16 sm:px-10 sm:py-24">
      <article className="mx-auto max-w-[640px]">
        <header>
          <div className='mb-6 flex items-center justify-between'>
          <Link href="/#work" className="flex items-center gap-2 hover:underline cursor-pointer">
              <HugeiconsIcon
                icon={ArrowTurnBackwardIcon}
                strokeWidth={2.5}
                className="size-3.5 transition-transform group-hover:-translate-x-0.5"
              />
              <span className='text-sm font-medium'>Back</span>
            </Link>
            <ThemeToggle />
          </div>
          <p className="text-[15px] font-medium text-foreground/40">
          Founder &amp; Engineer / 2026
          </p>
          <h1 className="font-medium">
            Clause
          </h1>
          <p className="mt-5 font-medium text-[15px] text-foreground/65">
            A contract workspace for freelancers. Create, customize, send, and
            sign agreements, then keep every contract and its activity in one
            place.
          </p>
          <p className="mt-5 text-[15px] font-medium text-foreground/40">
            {technologies.join(" · ")}
          </p>

          <Link
            href="https://clause.page"
            target="_blank"
            rel="noreferrer"
            className="mt-8 inline-flex items-center gap-2 text-[15px] font-medium text-foreground underline underline-offset-2 transition-colors hover:text-foreground/80"
          >
            Visit site
            <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-4" strokeWidth={2} />
          </Link>
        </header>

        <figure className="mt-10">
          <div className="overflow-hidden rounded-lg border bg-muted p-2">
            <div className="relative aspect-square overflow-hidden rounded-md sm:aspect-[1536/824]">
              <Image
                src="/clause.png"
                alt="Clause contract workspace with an agreement editor and live document preview"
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
            Freelancers often juggle templates, document edits, PDFs, and
            signing tools just to prepare an agreement. I built Clause to bring
            that process together, starting with reusable templates people can
            adapt to their work.
          </p>
          <p>
            People can review and export a PDF, send a signing request, and
            track contracts and activity in a dashboard. I also built the
            account, privacy, usage-limit, and document-access features behind
            that flow.
          </p>
          <p>
            Launching was a milestone, but reaching freelancers was still a
            challenge. If I built Clause again, I’d talk with potential users
            and test the idea earlier.
          </p>
        </section>
      </article>
    </main>
  )
}
