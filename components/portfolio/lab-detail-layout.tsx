import { ViewTransition, type ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowTurnBackwardIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { LabSoundBinding } from "@/components/portfolio/lab-sound-binding"
import { PortfolioHeader } from "@/components/portfolio/portfolio-header"

type LabNote = {
  label: string
  text: string
}

type LabDetailLayoutProps = {
  title: string
  description: string
  instructions: string
  notes: readonly LabNote[]
  children: ReactNode
  previewId?: string
  afterNotes?: ReactNode
  credit?: {
    label: string
    avatarUrl: string
  }
}

export function LabDetailLayout({
  title,
  description,
  instructions,
  notes,
  children,
  previewId,
  afterNotes,
  credit,
}: LabDetailLayoutProps) {
  return (
    <main className="geist-portfolio-type min-h-svh px-4 pt-6 pb-20 font-medium sm:px-6 sm:pt-10">
      <LabSoundBinding />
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
            <h1 className="mt-3 text-xl font-medium text-foreground">{title}</h1>
            <p className="mt-4 max-w-xl text-[15px] font-medium text-foreground/65">
              {description}
            </p>
          </div>
        </div>

        {previewId ? (
          <ViewTransition name={`lab-${previewId}`} share="lab-preview" default="none">
            {children}
          </ViewTransition>
        ) : children}
        <p className="mt-3 text-center text-xs font-medium text-foreground/65">
          {instructions}
        </p>

        <section aria-labelledby="notes-heading" className="mt-10 font-medium">
          <div className="flex items-center gap-2">
          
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

        {afterNotes}

        {credit && (
          <div className="mt-10 flex items-center justify-between gap-4 text-sm leading-5 text-muted-foreground">
            <span>Recreated credit</span>
            <span className="inline-flex items-center gap-2 text-foreground/75">
              <Image
                src={credit.avatarUrl}
                alt=""
                width={20}
                height={20}
                unoptimized
                className="size-5 rounded-full object-cover"
              />
              <span>{credit.label}</span>
            </span>
          </div>
        )}

        <footer className="flex justify-between pt-5 text-sm leading-5 font-medium text-muted-foreground">
          <span>Made with</span>
          <span className="text-foreground/75">Motion, React and Next.js</span>
        </footer>
      </div>
    </main>
  )
}
