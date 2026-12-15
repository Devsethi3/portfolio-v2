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
    <main className="geist-portfolio-type min-h-dvh px-6 py-16 sm:px-10 sm:py-24">
      <article className="mx-auto max-w-[640px]">
        <header>
          <div className='mb-6 flex items-center justify-between'>
            <Link href="/" className="flex items-center gap-2 hover:underline cursor-pointer">
              <HugeiconsIcon
                icon={ArrowTurnBackwardIcon}
                strokeWidth={2.5}
                className="size-3.5 transition-transform group-hover:-translate-x-0.5"
              />
              <span className='text-sm font-medium'>Back</span>
            </Link>
            <ThemeToggle />
          </div>
          <p className="text-[15px] font-semibold text-foreground/40">
            Founder &amp; Engineer / 2026
          </p>
          <h1 className="font-semibold">
            Clause
          </h1>
          <p className="mt-5 font-medium text-[15px] text-foreground/65">
            A contract workspace for freelancers. Create, customize, send, and
            sign agreements, then keep every contract and its activity in one
            place.
          </p>
          <p className="mt-5 text-[15px] font-semibold text-foreground/40">
            {technologies.join(" · ")}
          </p>

          <Link
            href="https://clause.page"
            target="_blank"
            rel="noreferrer"
            className="mt-10 inline-flex items-center gap-2 text-[15px] font-semibold text-foreground underline underline-offset-2 transition-colors hover:text-foreground/80"
          >
            Visit site
            <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-4" strokeWidth={2.5} />
          </Link>
        </header>

        <figure className="mt-16">
          <div className="overflow-hidden rounded-lg border bg-muted p-2">
            <Image
              src="/clause.png"
              alt="Clause contract workspace with an agreement editor and live document preview"
              width={1536}
              height={824}
              sizes="(max-width: 900px) calc(100vw - 3rem), 840px"
              className="h-auto w-full rounded-md"
              priority
            />
          </div>
        </figure>

        <section
          className="mt-16 space-y-3 font-medium text-[15px] text-foreground/65"
          aria-labelledby="what-i-did"
        >
          <h2 id="what-i-did" className="mb-5 font-semibold text-foreground">
            What I did
          </h2>
          <p>
            Clause grew out of a familiar bit of freelance admin: the work was
            agreed, but getting the contract ready could mean finding a
            template, editing a document, exporting a PDF, and chasing a
            signature across different tools. I wanted that handoff to feel like
            one manageable part of starting a project.
          </p>
          <p>
            I made templates the starting point instead of asking people to face
            a blank page. They can adapt the details and choose a document style
            like Aurora or Ledger, while keeping the agreement itself at the
            center.
          </p>
          <p>
            A contract's journey doesn't end at “download PDF.” I built the
            review and export flow, signing requests, a focused page for the
            recipient, and a dashboard to see each contract and its activity.
          </p>
          <p>
            Alongside the screens, I had to get the less visible parts right:
            account access, private contracts, usage limits, and keeping
            signing events connected to the right agreement. It is the kind of
            work you notice most when it goes wrong, but it mattered to making
            the product feel trustworthy.
          </p>
          <p>
            Launching felt like a milestone. It also showed me what I hadn't
            solved yet: reaching the freelancers who might need Clause. If I
            started again, I’d talk to them and test the idea earlier, while the
            product was still small.
          </p>
        </section>
      </article>
    </main>
  )
}
