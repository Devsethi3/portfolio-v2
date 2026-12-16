import { ArrowTurnBackwardIcon, ArrowUpRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Image from "next/image"
import { createPageMetadata } from "@/lib/seo"
import Link from "next/link"
import { ThemeToggle } from "@/components/portfolio/theme-toggle"

export const metadata = createPageMetadata({
  title: "Notch Toast - Notifications that morph beautifully",
  description:
    "An open-source React toast library with smooth morphing notifications, promise states, and notch or floating display modes.",
  path: "/work/notch-toast",
  image: {
    path: "/notch-toast.png",
    width: 1461,
    height: 731,
    alt: "Notch Toast site showing the morphing React notification library",
  },
})

const technologies = ["React", "TypeScript", "Motion", "shadcn registry"]

export default function NotchToastCaseStudyPage() {
  return (
    <main className="geist-portfolio-type min-h-dvh px-6 py-16 sm:px-10 sm:py-24">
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
          <h1 className="font-medium">Notch Toast</h1>
          <p className="mt-5 text-[15px] font-medium text-foreground/65">
            An open-source React toast library with smooth morphing
            notifications. Show one focused message at a time in an
            edge-attached notch or a floating surface.
          </p>
          <p className="mt-5 text-[15px] font-medium text-foreground/40">
            {technologies.join(" · ")}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Link
              href="https://notch.devsethi.me"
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
              href="https://github.com/Devsethi3/notch-toast"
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
            <div className="relative aspect-square overflow-hidden rounded-md sm:aspect-[1461/731]">
              <Image
                src="/notch-toast.png"
                alt="Notch Toast site showing the morphing React notification library"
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
            Toasts can stack up and compete for attention. I built Notch Toast
            to keep one message in focus and let it morph as an action moves
            from loading to success or error.
          </p>
          <p>
            Developers can attach it to the screen edge or show it as a
            floating surface. I added promise states, actions, keyboard
            controls, and reduced-motion support for the moments around the
            notification, too.
          </p>
          <p>
            I wanted the package to be easy to try in a real React app, so I
            built a straightforward install flow and shadcn registry support.
            The project taught me how much personality a small interface
            detail can bring to everyday feedback.
          </p>
        </section>
      </article>
    </main>
  )
}
