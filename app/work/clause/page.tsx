import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Clause — Contract workflow case study",
  description:
    "A case study for Clause, a calm, end-to-end contract workflow for independent businesses.",
}

export default function ClauseCaseStudyPage() {
  return (
    <main className="relative isolate min-h-dvh overflow-hidden bg-background px-6 py-16 text-foreground sm:px-10 sm:py-20">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 grid grid-cols-4 opacity-70 sm:grid-cols-6 lg:grid-cols-8 [&>span]:relative [&>span]:border-l [&>span]:border-dashed [&>span]:border-foreground/[0.055] [&>span]:before:absolute [&>span]:before:inset-y-0 [&>span]:before:left-5 [&>span]:before:w-px [&>span]:before:border-l [&>span]:before:border-dashed [&>span]:before:border-foreground/[0.055]"
      >
        {Array.from({ length: 9 }, (_, index) => (
          <span key={index} />
        ))}
      </div>

      <article className="relative z-10 mx-auto max-w-2xl">
        <Link
          href="/#work"
          className="text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground"
        >
          ← Back to work
        </Link>

        <header className="mt-16 border-b pb-12 sm:mt-20">
          <p className="text-sm text-muted-foreground">Case study · 2026</p>
          <h1 className="mt-5 text-4xl font-medium tracking-[-0.04em] text-balance sm:text-5xl">
            Clause
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
            A calmer way for independent businesses to create, send, sign, and
            manage the agreements that keep work moving.
          </p>
        </header>

        <div className="space-y-14 py-12 text-[15px] leading-7 text-muted-foreground sm:text-base">
          <section aria-labelledby="overview-heading">
            <h2
              id="overview-heading"
              className="text-lg font-medium text-foreground"
            >
              Overview
            </h2>
            <p className="mt-4">
              Clause brings the contract lifecycle into one focused workspace.
              Rather than treating an agreement as a document that disappears
              into email, it gives freelancers and small teams a clear place to
              prepare it, share it, follow its progress, and return to the final
              record later.
            </p>
          </section>

          <section aria-labelledby="problem-heading">
            <h2
              id="problem-heading"
              className="text-lg font-medium text-foreground"
            >
              The problem
            </h2>
            <p className="mt-4">
              Contract work is often fragmented across templates, exported PDFs,
              email threads, and follow-ups. The document is only one part of
              the job: people also need to know what has been sent, what has
              been opened, who still needs to sign, and where the completed
              agreement lives.
            </p>
          </section>

          <section aria-labelledby="approach-heading">
            <h2
              id="approach-heading"
              className="text-lg font-medium text-foreground"
            >
              The approach
            </h2>
            <div className="mt-4 space-y-5">
              <p>
                The product is designed around a simple progression: start from
                a useful agreement, make the terms your own, send a secure
                signing link, then keep the delivery history and final document
                together.
              </p>
              <p>
                The experience stays intentionally quiet. Clear status, focused
                actions, and one dependable workspace reduce the administrative
                overhead around client work without making the contract feel
                like a complicated legal system.
              </p>
            </div>
          </section>

          <section aria-labelledby="details-heading">
            <h2
              id="details-heading"
              className="text-lg font-medium text-foreground"
            >
              Product details
            </h2>
            <dl className="mt-5 divide-y border-y text-sm">
              {[
                [
                  "Templates",
                  "A tailored starting point for common agreements.",
                ],
                [
                  "Sending",
                  "A shareable signing flow that does not require the client to create an account.",
                ],
                [
                  "Tracking",
                  "Useful states for drafts, opened links, pending signatures, and completed agreements.",
                ],
                [
                  "Records",
                  "The signed document and its delivery history stay attached to the contract.",
                ],
              ].map(([term, detail]) => (
                <div
                  key={term}
                  className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr] sm:gap-6"
                >
                  <dt className="font-medium text-foreground">{term}</dt>
                  <dd>{detail}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="outcome-heading">
            <h2
              id="outcome-heading"
              className="text-lg font-medium text-foreground"
            >
              Outcome
            </h2>
            <p className="mt-4">
              Clause makes the agreement feel like part of the work—not an
              interruption before it starts. It gives an independent business a
              more polished client experience and a straightforward source of
              truth once the work is underway.
            </p>
          </section>
        </div>
      </article>
    </main>
  )
}
