"use client"

import Link from "next/link"
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { ArrowTurnBackwardIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { BounceSidebar } from "@/components/ui/bounce-sidebar"
import { CodeBlock } from "@/components/ui/code-block"

const sections = [
  { id: "the-brief", label: "The brief" },
  { id: "build-a-system", label: "Build a system" },
  { id: "tell-the-story", label: "Tell the story" },
  { id: "ship-the-cut", label: "Ship the cut" },
] as const

const composition = [
  "export const ProductLaunch = () => (",
  '  <AbsoluteFill className="bg-[#11111a] text-white">',
  "    <Sequence from={0} durationInFrames={72}>",
  "      <OpeningMoment />",
  "    </Sequence>",
  "    <Sequence from={60} durationInFrames={150}>",
  "      <ProductStory />",
  "    </Sequence>",
  "    <Sequence from={198} durationInFrames={72}>",
  "      <CallToAction />",
  "    </Sequence>",
  "  </AbsoluteFill>",
  ")",
].join("\n")

function ArticleSection({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20" aria-labelledby={`${id}-heading`}>
      <div className="space-y-6">{children}</div>
    </section>
  )
}

export function RemotionProductLaunchArticle() {
  const [activeIndex, setActiveIndex] = useState(0)
  const sectionIds = useMemo(() => sections.map((section) => section.id), [])
  const scrollLockTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useLayoutEffect(() => {
    const root = document.documentElement
    const previousScrollBehavior = root.style.scrollBehavior
    root.style.scrollBehavior = "auto"
    window.scrollTo({ top: 0, left: 0, behavior: "auto" })
    const restoreScrollBehavior = requestAnimationFrame(() => {
      root.style.scrollBehavior = previousScrollBehavior
    })

    return () => {
      cancelAnimationFrame(restoreScrollBehavior)
      root.style.scrollBehavior = previousScrollBehavior
    }
  }, [])

  useEffect(() => {
    const sectionElements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null)
    let animationFrame: number | null = null

    const updateActiveSection = () => {
      animationFrame = null
      if (scrollLockTimer.current || sectionElements.length === 0) return

      const anchor = Math.min(window.innerHeight * 0.35, 280)
      const atDocumentEnd =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2
      const nextIndex = atDocumentEnd
        ? sectionElements.length - 1
        : sectionElements.reduce(
            (currentIndex, section, index) =>
              section.getBoundingClientRect().top <= anchor
                ? index
                : currentIndex,
            0
          )

      setActiveIndex((currentIndex) =>
        currentIndex === nextIndex ? currentIndex : nextIndex
      )
    }

    const scheduleUpdate = () => {
      if (animationFrame !== null) return
      animationFrame = requestAnimationFrame(updateActiveSection)
    }

    scheduleUpdate()
    window.addEventListener("scroll", scheduleUpdate, { passive: true })
    window.addEventListener("resize", scheduleUpdate)

    return () => {
      if (animationFrame !== null) cancelAnimationFrame(animationFrame)
      window.removeEventListener("scroll", scheduleUpdate)
      window.removeEventListener("resize", scheduleUpdate)
      if (scrollLockTimer.current) clearTimeout(scrollLockTimer.current)
    }
  }, [sectionIds])

  const scrollToSection = useCallback(
    (index: number) => {
      if (scrollLockTimer.current) clearTimeout(scrollLockTimer.current)
      scrollLockTimer.current = setTimeout(() => {
        scrollLockTimer.current = null
      }, 900)
      document.getElementById(sectionIds[index])?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      })
    },
    [sectionIds]
  )

  const share = useCallback(async () => {
    const shareData = {
      title: "Creating Product Launch Videos with Remotion",
      text: "A demo walkthrough for turning a product story into a repeatable launch video.",
      url: window.location.href,
    }

    if (navigator.share) {
      await navigator.share(shareData)
      return
    }

    await navigator.clipboard?.writeText(window.location.href)
  }, [])

  return (
    <main className="min-h-dvh bg-background px-6 py-16 text-foreground sm:px-10 sm:py-20 lg:px-16">
      <div className="mx-auto max-w-[1076px] lg:grid lg:grid-cols-[200px_minmax(0,688px)] lg:gap-x-[140px]">
        <aside className="mb-12 lg:sticky lg:top-20 lg:mb-0 lg:h-[calc(100dvh-10rem)]">
          <Link
            href="/"
            className="group m-7 inline-flex items-center gap-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground"
          >
            <HugeiconsIcon
              icon={ArrowTurnBackwardIcon}
              strokeWidth={2}
              className="size-3.5 transition-transform group-hover:-translate-x-0.5"
            />
            Back
          </Link>
          <nav aria-label="On this page">
            <BounceSidebar
              items={sections.map((section) => section.label)}
              value={activeIndex}
              onChange={(index) => {
                setActiveIndex(index)
                scrollToSection(index)
              }}
              dotColor="var(--primary)"
              className="text-sm [&_button]:text-sm [&_button]:text-muted-foreground [&_button[aria-selected=true]]:text-foreground"
            />
          </nav>
        </aside>

        <article className="min-w-0">
          <header className="mt-4 mb-8 flex items-center justify-between gap-5">
            <h1 className="text-2xl font-medium tracking-normal">
              Creating Product Launch Videos with Remotion
            </h1>
            <button
              type="button"
              onClick={() => void share()}
              className="shrink-0 rounded-full bg-secondary px-4 py-2 text-xs font-medium text-secondary-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              Share
            </button>
          </header>

          <div className="relative overflow-hidden rounded-lg border bg-[#11111a] px-7 py-10 text-white sm:px-10 sm:py-14">
            <div className="absolute -top-24 -right-16 size-64 rounded-full bg-fuchsia-500/30 blur-3xl" />
            <div className="absolute -bottom-28 left-12 size-64 rounded-full bg-violet-500/30 blur-3xl" />
            <div className="relative">
              <p className="text-xs font-medium tracking-[0.2em] text-white/60 uppercase">
                Launch sequence
              </p>
              <p className="mt-8 max-w-md text-3xl font-medium tracking-[-0.04em] sm:text-4xl">
                Make the product feel inevitable.
              </p>
              <div className="mt-10 flex items-end gap-2" aria-hidden>
                <span className="h-10 w-10 rounded-lg bg-white/95" />
                <span className="h-16 w-16 rounded-lg bg-fuchsia-300" />
                <span className="h-24 w-24 rounded-lg bg-violet-400" />
                <span className="mb-5 h-px flex-1 bg-white/30" />
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-12 text-[15px] leading-7 text-muted-foreground sm:mt-10 sm:space-y-14 sm:text-base">
            <ArticleSection id={sections[0].id}>
              <p>
                A launch video has a small but demanding job: turn a new
                capability into a moment people can understand before they have
                time to scroll away. This demo fragment uses Remotion as the
                production system behind that moment.
              </p>
              <aside className="rounded-xl border bg-muted/50 p-5 text-sm leading-6">
                <p className="font-medium text-foreground">Demo brief</p>
                <p className="mt-2">
                  Introduce a fictional workflow tool in 15 seconds: name the
                  tension, reveal the product, and leave one clear next step.
                </p>
              </aside>
            </ArticleSection>

            <ArticleSection id={sections[1].id}>
              <p>
                The useful part of Remotion is not merely that it renders video
                in React. It gives launch work a system: reusable scenes, typed
                inputs, and compositions that adapt when the product copy,
                palette, or aspect ratio changes.
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  ["01", "Message", "A single promise worth animating."],
                  ["02", "Scenes", "Small, reusable visual beats."],
                  ["03", "Variants", "Formats ready for every channel."],
                ].map(([number, title, description]) => (
                  <div
                    key={number}
                    className="rounded-xl border bg-muted/30 p-4"
                  >
                    <span className="font-mono text-xs text-primary">
                      {number}
                    </span>
                    <h2 className="mt-3 font-medium text-foreground">
                      {title}
                    </h2>
                    <p className="mt-1 text-sm leading-6">{description}</p>
                  </div>
                ))}
              </div>
            </ArticleSection>

            <ArticleSection id={sections[2].id}>
              <p>
                Compose the story as timed scenes rather than one long
                animation. That keeps each beat easy to tune and lets the same
                product narrative grow into a cut for social, a hero loop, or a
                launch presentation.
              </p>
              <CodeBlock filename="ProductLaunch.tsx" code={composition} />
            </ArticleSection>

            <ArticleSection id={sections[3].id}>
              <p>
                Render a polished master, then test the message in the places it
                will actually live. A vertical cut can lead with the outcome; a
                website loop can spend longer on the interface. The design
                system stays constant while the edit earns its format.
              </p>
              <div className="rounded-xl border bg-muted/50 p-5 text-sm leading-6">
                <p className="font-medium text-foreground">
                  Demo delivery checklist
                </p>
                <ul className="mt-3 space-y-2">
                  <li>One 16:9 launch film for the product page.</li>
                  <li>One 9:16 cut for social channels.</li>
                  <li>One silent loop for the announcement email.</li>
                </ul>
              </div>
            </ArticleSection>
          </div>
        </article>
      </div>
    </main>
  )
}
