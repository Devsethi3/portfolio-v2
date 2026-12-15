"use client"

import Image from "next/image"
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { BounceSidebar } from "@/components/ui/bounce-sidebar"
import { ScrollProgress } from "@/components/ui/scroll-progress"
import { useScrollFadeViewport } from "@/components/ui/scroll-fade-viewport"
import { ScrollProgressBackLink } from "@/components/ui/scroll-progress-back-link"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@/components/ui/code-block"
import { useHighlightedCode } from "@/hooks/use-highlighted-code"

const sections = [
  { id: "start-with-references", label: "Start with references" },
  { id: "write-the-story", label: "Write the story" },
  { id: "build-the-storyboard", label: "Build the storyboard" },
  { id: "make-a-system", label: "Make a system" },
  { id: "animate-the-cut", label: "Animate the cut" },
  { id: "finish-the-film", label: "Finish the film" },
  { id: "resources", label: "Resources" },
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

function InlineCode({ children }: { children: ReactNode }) {
  return (
    <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.88em] text-foreground">
      {children}
    </code>
  )
}

function ArticleSection({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20" aria-labelledby={`${id}-heading`}>
      <div className="space-y-6">{children}</div>
    </section>
  )
}

export function RemotionProductLaunchArticle() {
  const scrollViewport = useScrollFadeViewport()
  const [activeIndex, setActiveIndex] = useState(0)
  const highlightedComposition = useHighlightedCode(composition, "tsx")
  const sectionIds = useMemo(() => sections.map((section) => section.id), [])
  const scrollLockTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useLayoutEffect(() => {
    const viewport = scrollViewport?.current
    if (!viewport) return
    viewport.scrollTo({ top: 0, left: 0, behavior: "auto" })
  }, [scrollViewport])

  useEffect(() => {
    const viewport = scrollViewport?.current
    if (!viewport) return
    const sectionElements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null)
    let animationFrame: number | null = null

    const updateActiveSection = () => {
      animationFrame = null
      if (scrollLockTimer.current || sectionElements.length === 0) return

      const anchor = Math.min(viewport.clientHeight * 0.35, 280)
      const atDocumentEnd =
        viewport.clientHeight + viewport.scrollTop >= viewport.scrollHeight - 2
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
    viewport.addEventListener("scroll", scheduleUpdate, { passive: true })
    window.addEventListener("resize", scheduleUpdate)

    return () => {
      if (animationFrame !== null) cancelAnimationFrame(animationFrame)
      viewport.removeEventListener("scroll", scheduleUpdate)
      window.removeEventListener("resize", scheduleUpdate)
      if (scrollLockTimer.current) clearTimeout(scrollLockTimer.current)
    }
  }, [scrollViewport, sectionIds])

  const scrollToSection = useCallback(
    (index: number) => {
      if (scrollLockTimer.current) clearTimeout(scrollLockTimer.current)
      scrollLockTimer.current = setTimeout(() => {
        scrollLockTimer.current = null
      }, 900)
      document.getElementById(sectionIds[index])?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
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
    <main className="geist-portfolio-type min-h-dvh bg-background px-3 py-16 font-normal text-foreground sm:px-10 sm:py-20 lg:px-16">
      <div className="mx-auto max-w-[1076px] lg:grid lg:grid-cols-[200px_minmax(0,688px)] lg:gap-x-[140px]">
        <aside className="sm:mb-12 mb-4 lg:sticky lg:top-20 lg:mb-0 lg:h-[calc(100dvh-10rem)]">
          <ScrollProgressBackLink
            href="/"
            className="mt-7 sm:m-7"
          />
          <nav aria-label="On this page" className="hidden lg:block">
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

        <article className="min-w-0 text-[15px] leading-normal text-foreground/65">
          <header className="my-5 flex items-center justify-between gap-5">
            <h1 className="text-xl font-normal tracking-normal text-foreground">
              Creating Product Launch Videos with Remotion
            </h1>
            {/* <button
              type="button"
              onClick={() => void share()}
              className="shrink-0 rounded-full bg-secondary px-4 py-2 text-xs font-normal text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              Share
            </button> */}
          </header>

          <div className="overflow-hidden rounded-lg border bg-muted p-2">
            <div className="relative aspect-video overflow-hidden">
              <Image
                src="/clause-screen.png"
                alt="Clause launch screen reading: Your contracts. Your style."
                fill
                priority
                sizes="(max-width: 688px) calc(100vw - 72px), 656px"
                className="rounded-md object-cover"
              />
            </div>

            <div
              className="relative mt-3 pt-2 sm:mt-4 sm:pt-3"
              aria-label="Launch video timeline"
            >
              <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
                {["Problem", "Solution", "In action", "CTA"].map(
                  (label, index) => (
                    <div
                      key={label}
                      className={`relative flex h-14 items-center justify-center rounded-sm px-1 text-center text-[10px] font-normal tracking-[-0.02em] text-foreground sm:h-10 sm:text-[15px] ${
                        index === 0 ? "bg-card" : "bg-background"
                      }`}
                    >
                      {index === 0 && (
                        <>
                          <span className="absolute inset-y-0 right-7 z-10 w-[3px] bg-border" />
                          <span className="absolute -top-[9px] left-[calc(100%-30px)] z-20 size-0 -translate-x-1/2 border-x-[8px] border-t-[9px] border-x-transparent border-t-border sm:-top-[12px] sm:border-x-[10px] sm:border-t-[12px]" />
                        </>
                      )}
                      {label}
                    </div>
                  )
                )}
              </div>
              <div
                className="mt-2 grid grid-cols-21 gap-px sm:mt-3"
                aria-hidden
              >
                {Array.from({ length: 21 }, (_, index) => (
                  <span
                    key={index}
                    className="mx-auto h-1 w-0.5 bg-gray-400/30 sm:h-1.5"
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-6 text-[15px] leading-normal text-foreground/65">
            <ArticleSection id={sections[0].id}>
              <p>
                I used to begin product videos by opening a blank composition
                and animating the first nice-looking thing I could find. It felt
                productive, but it usually left me with ten polished seconds and
                no real story. For this launch film, I started by collecting
                references instead: product films, title sequences, interface
                transitions, type treatments, and even a few still posters.
              </p>

              <p>
                I built the final piece with{" "}
                <a
                  href="https://www.remotion.dev/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-7 items-center gap-1.5 rounded-md bg-muted px-2 align-middle text-[15px] font-normal text-foreground transition-colors hover:bg-accent"
                >
                  <Image
                    src="/icons/remotion.svg"
                    alt=""
                    width={16}
                    height={16}
                    className="size-4 rounded-sm"
                  />
                  Remotion
                </a>{" "}
                because the film was really a small interface system: reusable
                scenes, product screenshots, shared typography, and timing that
                I expected to keep changing. React made that iteration feel much
                closer to designing a product than operating a traditional
                timeline.
              </p>

              <aside className="rounded-xl bg-muted p-5 text-[15px] leading-normal">
                <p className="font-normal text-foreground">
                  References are ingredients, not instructions
                </p>
                <p className="mt-2">
                  I save a reference for one specific reason—the pacing, the
                  crop, the type, or the transition. Naming what I like stops
                  the moodboard from quietly becoming a template I copy.
                </p>
              </aside>

              <p>
                Once the board had enough material, I looked for a shared
                feeling rather than a shared style. The references I kept were
                calm, precise, and confident. That became a useful constraint:
                the Clause film should make contracts feel clear and considered,
                not loud or over-produced.
              </p>
            </ArticleSection>

            <div
              className="[--primary:var(--text-editor-blue)] [--secondary:var(--text-editor-violet)]"
              aria-label="Product launch video journey"
            >
              <div className="relative">
                <h2 className="text-xl text-foreground">
                  Launch timeline
                </h2>

                <div className="mt-4">
                  <p className="text-[15px] leading-normal text-foreground/65">
                    I treated the film as a journey instead of one continuous
                    animation. Planning, production, and delivery each had a
                    clear outcome, with enough overlap to keep the story moving
                    while the visual system took shape.
                  </p>
                </div>
              </div>

              <div className="mt-12 overflow-x-auto pb-2">
                <div className="min-w-[620px]">
                  <div className="mx-2 grid grid-cols-3 text-center text-[10px] font-normal tracking-[0.08em] text-foreground uppercase font-mono">
                    <span>Planning</span>
                    <span>Production</span>
                    <span>Delivery</span>
                  </div>

                  <div className="relative mt-5 h-4" aria-hidden>
                    <div className="absolute inset-x-2 top-1/2 h-0.5 -translate-y-1/2 bg-gradient-to-r from-primary to-secondary" />
                    <span className="absolute top-1/2 left-2 size-3.5 -translate-y-1/2 rounded-full bg-primary" />
                    <span className="absolute top-1/2 left-1/3 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary" />
                    <span className="absolute top-1/2 left-2/3 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-secondary" />
                    <span className="absolute top-1/2 right-2 size-3.5 -translate-y-1/2 rounded-full bg-secondary" />
                  </div>

                  <div className="relative mx-2 mt-2">
                    <div
                      className="pointer-events-none absolute inset-0 grid grid-cols-12 divide-x divide-border"
                      aria-hidden
                    >
                      {Array.from({ length: 12 }, (_, index) => (
                        <span key={index} />
                      ))}
                    </div>

                    <ol className="relative grid grid-cols-12 grid-rows-7 gap-y-2 py-4 text-xs text-foreground">
                      <li className="col-span-3 col-start-1 row-start-1 flex h-10 items-center justify-end rounded-md bg-gradient-to-r from-primary/5 via-primary/10 to-primary/25 px-3">
                        Gather references
                      </li>
                      <li className="col-span-3 col-start-3 row-start-2 flex h-10 items-center justify-end rounded-md bg-gradient-to-r from-primary/5 via-primary/10 to-primary/25 px-3">
                        Find the core promise
                      </li>
                      <li className="col-span-3 col-start-3 row-start-3 flex h-10 items-center justify-end rounded-md bg-gradient-to-r from-primary/5 via-primary/10 to-primary/25 px-3">
                        Write the story beats
                      </li>
                      <li className="col-span-4 col-start-4 row-start-4 flex h-10 items-center justify-end rounded-md bg-gradient-to-r from-primary/5 via-primary/10 to-secondary/20 px-3">
                        Build the storyboard
                      </li>
                      <li className="col-span-4 col-start-6 row-start-5 flex h-10 items-center justify-end rounded-md bg-gradient-to-r from-primary/5 via-primary/10 to-secondary/20 px-3">
                        Design and animate
                      </li>
                      <li className="col-span-3 col-start-8 row-start-6 flex h-10 items-center justify-end rounded-md bg-gradient-to-r from-primary/5 via-secondary/10 to-secondary/20 px-3">
                        Refine motion and sound
                      </li>
                      <li className="col-span-4 col-start-9 row-start-7 flex h-10 items-center justify-end rounded-md bg-gradient-to-r from-primary/5 via-secondary/10 to-secondary/25 px-3">
                        Render the final cuts
                      </li>
                    </ol>
                  </div>
                </div>
              </div>
            </div>

            <ArticleSection id={sections[1].id}>
              <p>
                A product launch video is not a product tour squeezed into
                fifteen seconds. I needed one thought that could survive the
                whole edit. For Clause, that thought became:{" "}
                <strong className="font-normal text-foreground">
                  your contracts can feel like your product
                </strong>
                . Everything that did not help that sentence was easy to remove.
              </p>

              <p>
                I wrote the film as four beats before drawing a single frame.
                The labels were deliberately plain: problem, solution, in
                action, and CTA. If the story was not clear in those four lines,
                motion was not going to rescue it.
              </p>

              <div className="overflow-x-auto rounded-2xl bg-background">
                <table className="w-full min-w-[620px] border-separate border-spacing-1 text-left text-[15px]">
                  <thead className="text-xs text-foreground/50 uppercase">
                    <tr>
                      <th className="rounded-tl-xl border bg-muted px-4 py-3 font-normal text-foreground">
                        Beat
                      </th>
                      <th className="border bg-muted px-4 py-3 font-normal text-foreground">
                        The question
                      </th>
                      <th className="border bg-muted px-4 py-3 font-normal text-foreground">
                        What I show
                      </th>
                      <th className="rounded-tr-xl border bg-muted px-4 py-3 font-normal text-foreground">
                        What it should feel like
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border bg-muted/20 px-4 py-3 font-normal text-foreground">
                        Problem
                      </td>
                      <td className="border bg-muted/20 px-4 py-3">
                        Why should I care?
                      </td>
                      <td className="border bg-muted/20 px-4 py-3">
                        Generic, disconnected contracts
                      </td>
                      <td className="border bg-muted/20 px-4 py-3">
                        Familiar tension
                      </td>
                    </tr>
                    <tr>
                      <td className="border bg-muted/20 px-4 py-3 font-normal text-foreground">
                        Solution
                      </td>
                      <td className="border bg-muted/20 px-4 py-3">
                        What changed?
                      </td>
                      <td className="border bg-muted/20 px-4 py-3">
                        “Your contracts. Your style.”
                      </td>
                      <td className="border bg-muted/20 px-4 py-3">
                        A small reveal
                      </td>
                    </tr>
                    <tr>
                      <td className="border bg-muted/20 px-4 py-3 font-normal text-foreground">
                        In action
                      </td>
                      <td className="border bg-muted/20 px-4 py-3">
                        Can I believe it?
                      </td>
                      <td className="border bg-muted/20 px-4 py-3">
                        The real product doing the work
                      </td>
                      <td className="border bg-muted/20 px-4 py-3">
                        Simple and tangible
                      </td>
                    </tr>
                    <tr>
                      <td className="rounded-bl-xl bg-primary/10 px-4 py-3 font-normal text-foreground">
                        CTA
                      </td>
                      <td className="bg-primary/10 px-4 py-3">
                        What happens next?
                      </td>
                      <td className="bg-primary/10 px-4 py-3">
                        One direct invitation
                      </td>
                      <td className="rounded-br-xl bg-primary/10 px-4 py-3">
                        Clear, not pushy
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <p>
                This little table became my editing test. Whenever a scene grew
                too long, I asked which question it was answering. If I could
                not place it in one row, it probably belonged outside the film.
              </p>
            </ArticleSection>

            <ArticleSection id={sections[2].id}>
              <p>
                My first storyboard was intentionally rough. Each frame had a
                sentence, a screenshot, and an arrow describing the main motion.
                That was enough to check the rhythm without becoming attached to
                details. I wanted to know where the eye should land, what
                changed between scenes, and whether the product appeared early
                enough.
              </p>

              <div className="rounded-xl border bg-muted p-1.5">
                <ol className="grid gap-1.5 sm:grid-cols-2">
                  {[
                    [
                      "01",
                      "Collect the raw material",
                      "Screenshots, product copy, logo assets, brand colours, and the clearest references.",
                    ],
                    [
                      "02",
                      "Draw the story beats",
                      "One frame per idea. I write the purpose of the shot before describing its motion.",
                    ],
                    [
                      "03",
                      "Make a still animatic",
                      "Place the frames on a timeline and watch the story before polishing any transition.",
                    ],
                    [
                      "04",
                      "Choose one visual rule",
                      "For this film: crisp product UI, restrained type, and motion that always has a destination.",
                    ],
                  ].map(([number, title, description]) => (
                    <li
                      key={number}
                      className="rounded-xl border bg-background p-4 shadow-sm"
                    >
                      <span className="font-mono text-xs text-primary">
                        {number}
                      </span>
                      <h3 className="mt-2 font-normal text-foreground">
                        {title}
                      </h3>
                      <p className="mt-1 text-[15px] leading-normal">{description}</p>
                    </li>
                  ))}
                </ol>
              </div>

              <aside className="rounded-xl border bg-muted/50 p-5 text-[15px] leading-normal">
                <p className="font-normal text-foreground">
                  The storyboard is where I make cheap mistakes
                </p>
                <p className="mt-2">
                  Moving a rectangle in Figma costs seconds. Rebuilding a
                  finished transition can cost an afternoon. I try to settle the
                  order, emphasis, and rough duration while everything is still
                  disposable.
                </p>
              </aside>
            </ArticleSection>

            <ArticleSection id={sections[3].id}>
              <p>
                Before animating, I turned the board into a tiny design system.
                The type scale, spacing, blue gradient, screen radius, and
                motion curves all lived in one place. The point was not
                engineering for its own sake. It meant that a late colour or
                copy change could travel through the whole film instead of
                becoming a scavenger hunt.
              </p>

              <p>
                I also stopped thinking in seconds and began thinking in frames.
                At 30 fps, a 12-frame entrance feels quick, 24 frames feels
                deliberate, and a 60-frame hold gives the viewer time to read.
                Those numbers are not rules, but they gave me a shared language
                for tuning every scene.
              </p>

              <aside className="rounded-xl border bg-muted/50 p-5 text-[15px] leading-normal">
                <p className="font-normal text-foreground">
                  What became reusable
                </p>
                <ul className="mt-3 space-y-2">
                  <li>A screen frame that accepts any product capture.</li>
                  <li>A title treatment with the same entrance and exit.</li>
                  <li>
                    Shared springs, easing curves, colours, and safe areas.
                  </li>
                  <li>Scene durations collected beside the story structure.</li>
                </ul>
              </aside>
            </ArticleSection>

            <ArticleSection id={sections[4].id}>
              <p>
                In Remotion, I composed the film as overlapping scenes rather
                than one long component. Each <InlineCode>Sequence</InlineCode>
                owned a single beat, and a small overlap gave transitions room
                to breathe. That made timing changes local: I could hold the
                product reveal a little longer without disturbing every keyframe
                that followed it.
              </p>

              <CodeBlock className="geist-portfolio-type">
                <CodeBlockHeader>
                  <CodeBlockTitle className="font-normal">
                    ProductLaunch.tsx
                  </CodeBlockTitle>
                  <CodeBlockActions>
                    <CodeBlockCopyButton value={composition} />
                  </CodeBlockActions>
                </CodeBlockHeader>
                <CodeBlockContent lineNumbers>
                  {highlightedComposition.map((line, index) => (
                    <CodeBlockLine key={index}>{line}</CodeBlockLine>
                  ))}
                </CodeBlockContent>
              </CodeBlock>

              <p>
                Most of the animation came from a few values—opacity, scale,
                position, and clipping. The first version had more movement, but
                it made the product compete with the edit. The better cut was
                quieter. Type moved just enough to establish hierarchy, and the
                interface stayed still long enough to be understood.
              </p>

              <div className="rounded-xl border bg-muted/50 p-5 text-[15px] leading-normal">
                <p className="font-normal text-foreground">
                  A motion check I kept using
                </p>
                <p className="mt-2">
                  Pause on any frame. The layout should still make sense as a
                  piece of graphic design. Then play it without sound. The story
                  should still be readable. Motion can add energy, but it should
                  not carry information the frame itself forgot to explain.
                </p>
              </div>
            </ArticleSection>

            <ArticleSection id={sections[5].id}>
              <p>
                The last part was less about adding polish and more about taking
                things away. I watched the cut at full speed, muted, and at half
                size. Those three views exposed different problems: pacing,
                unclear storytelling, and details too small to survive outside
                the editor.
              </p>

              <p>
                I treated sound as structure rather than decoration. A small hit
                can make a reveal land, but it cannot fix a weak reveal. I
                locked the silent edit first, then used sound to underline
                moments that were already working.
              </p>

              <aside className="rounded-xl border bg-muted/50 p-5 text-[15px] leading-normal">
                <p className="font-normal text-foreground">
                  My final-pass checklist
                </p>
                <ul className="mt-3 space-y-2">
                  <li>Can someone understand the promise without audio?</li>
                  <li>Does every screen stay visible long enough to read?</li>
                  <li>
                    Is the product shown before the viewer loses interest?
                  </li>
                  <li>Does the CTA ask for one clear next step?</li>
                  <li>
                    Does the export still feel sharp at its real destination?
                  </li>
                </ul>
              </aside>

              <p>
                What I like about this workflow is that the finished film is not
                a sealed file. The structure is still there. Copy can change,
                another product screen can be dropped in, and the same story can
                be recut for a landing page or a vertical post without starting
                from zero.
              </p>
            </ArticleSection>

            <ArticleSection id={sections[6].id}>
              <p>
                These are the references I would start with before building a
                first product film in React.
              </p>

              <div className="rounded-xl bg-muted p-5 text-[15px] leading-normal">
                <p className="font-normal text-foreground">
                  A useful order of work
                </p>
                <p className="mt-2">
                  Start with the story and a rough animatic. Build one complete
                  scene in Remotion only after the visual system feels right.
                  Once that scene works, extract the reusable pieces and let the
                  rest of the film grow from them.
                </p>
              </div>

              <ul className="divide-y rounded-xl border">
                {[
                  [
                    "Remotion",
                    "The main documentation and starting point for creating video with React.",
                    "https://www.remotion.dev/",
                  ],
                  [
                    "Remotion documentation",
                    "Compositions, sequences, animation, assets, audio, and rendering.",
                    "https://www.remotion.dev/docs/",
                  ],
                  [
                    "Remotion resources",
                    "Templates, libraries, building blocks, and examples collected in one place.",
                    "https://www.remotion.dev/docs/resources",
                  ],
                ].map(([title, description, href]) => (
                  <li key={href}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="group block p-4 transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
                    >
                      <span className="font-normal text-foreground underline-offset-4 group-hover:underline">
                        {title}
                      </span>
                      <span className="mt-1 block text-[15px] leading-normal">
                        {description}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </ArticleSection>
          </div>
        </article>
      </div>
      <ScrollProgress
        backHref="/"
        sections={sections}
        activeId={sections[activeIndex]?.id ?? sections[0].id}
        onSelect={(id) => {
          const index = sections.findIndex((section) => section.id === id)
          if (index < 0) return
          setActiveIndex(index)
          scrollToSection(index)
        }}
      />
    </main>
  )
}
