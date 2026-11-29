"use client"

import {
  CornerDownLeftIcon,
  CornerDownRightIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  ViewTransition,
} from "react"
import { play } from "cuelume"
import Link from "next/link"
import Image from "next/image"
import { Button } from "../ui/button"

type ShowcaseItem = {
  id: string
  component: ReactNode
  defer?: boolean
  disableSharedTransition?: boolean
  label?: string
  detailsHref?: string
  recreation?: {
    author: string
    avatarUrl: string
  }
}

type ComponentShowcaseProps = {
  items: readonly ShowcaseItem[]
  ariaLabel?: string
}

const labsPositionKey = "labs-carousel-position"

function DeferredPreview({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const element = root.current
    if (!element) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setReady(true)
        observer.disconnect()
      },
      { rootMargin: "300px" }
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={root} className="flex size-full items-center justify-center">
      {ready ? children : null}
    </div>
  )
}

/**
 * A full-bleed rail for live component demos. The first card lines up with the
 * centered page column, while the remaining cards continue off the right edge.
 */
export function ComponentShowcase({
  items,
  ariaLabel = "Interactive component showcase",
}: ComponentShowcaseProps) {
  const viewport = useRef<HTMLDivElement>(null)
  const lastSelectCue = useRef(-Infinity)
  const pointerStart = useRef<{ x: number; y: number } | null>(null)
  const dragged = useRef(false)
  const [position, setPosition] = useState({ atStart: true, atEnd: false })

  const updatePosition = useCallback(() => {
    const element = viewport.current
    if (!element) return

    const remaining = element.scrollWidth - element.clientWidth - element.scrollLeft
    const atStart = element.scrollLeft <= 2
    const atEnd = remaining <= 2
    setPosition((current) =>
      current.atStart === atStart && current.atEnd === atEnd
        ? current
        : { atStart, atEnd }
    )
  }, [])

  useLayoutEffect(() => {
    const element = viewport.current
    const saved = sessionStorage.getItem(labsPositionKey)
    if (!element || !saved) return
    const scrollLeft = Number(saved)
    if (!Number.isFinite(scrollLeft)) return
    const previousBehavior = element.style.scrollBehavior
    element.style.scrollBehavior = "auto"
    element.scrollLeft = scrollLeft
    element.style.scrollBehavior = previousBehavior
    updatePosition()
  }, [updatePosition])

  useEffect(() => {
    const element = viewport.current
    if (!element) return

    updatePosition()
    const observer = new ResizeObserver(updatePosition)
    observer.observe(element)
    return () => observer.disconnect()
  }, [updatePosition])

  function move(direction: -1 | 1) {
    const element = viewport.current
    if (!element) return
    const remaining = element.scrollWidth - element.clientWidth - element.scrollLeft
    if (
      (direction < 0 && element.scrollLeft <= 2) ||
      (direction > 0 && remaining <= 2)
    ) return
    const now = performance.now()
    if (now - lastSelectCue.current >= 50) {
      lastSelectCue.current = now
      play("select", {
        emphasis: "subtle",
        direction: direction < 0 ? "back" : "forward",
      })
    }
    element.scrollBy({
      left: direction * Math.min(element.clientWidth * 0.82, 540),
      behavior: "smooth",
    })
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter") dragged.current = false
    if (event.target !== event.currentTarget) return
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
    event.preventDefault()
    move(event.key === "ArrowLeft" ? -1 : 1)
  }

  return (
    <div className="relative left-1/2 w-screen -translate-x-1/2">
      <div
        ref={viewport}
        aria-label={`${ariaLabel}. Use the arrow keys or scroll horizontally to explore.`}
        role="region"
        tabIndex={0}
        data-scroll-at-start={position.atStart}
        data-scroll-at-end={position.atEnd}
        onKeyDown={handleKeyDown}
        onPointerDown={(event) => {
          pointerStart.current = { x: event.clientX, y: event.clientY }
          dragged.current = false
        }}
        onPointerMove={(event) => {
          const start = pointerStart.current
          if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8) {
            dragged.current = true
          }
        }}
        onPointerUp={() => { pointerStart.current = null }}
        onPointerCancel={() => { pointerStart.current = null }}
        onScroll={updatePosition}
        className="scroll-fade-x overflow-x-auto scroll-smooth overscroll-x-contain [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring [&::-webkit-scrollbar]:hidden"
      >
        <div className="flex w-max snap-x snap-mandatory gap-5 px-[max(1rem,calc(50vw_-_12rem))] py-1 sm:gap-6 sm:px-[max(1.5rem,calc(50vw_-_16rem))]">
          {items.map((item) => {
            const label =
              item.label ??
              item.id
                .split("-")
                .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                .join(" ")

            return (
              <article
                key={item.id}
                className="group w-[min(82vw,30rem)] shrink-0 snap-start"
              >
                <div className="relative flex h-[min(62vw,27rem)] min-h-[20rem] has-[>[data-growth-chart]]:min-h-[calc(clamp(160px,22vh,194px)_+_200px)] items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-muted p-5 shadow-[inset_0_1px_0_color-mix(in_oklab,var(--card)_75%,transparent)] sm:h-[27rem] sm:p-7">
                  {item.detailsHref && (
                    <Link
                      href={item.detailsHref}
                      transitionTypes={["lab-navigation"]}
                      onNavigate={(event) => {
                        if (dragged.current) {
                          event.preventDefault()
                          return
                        }
                        if (viewport.current) {
                          sessionStorage.setItem(labsPositionKey, String(viewport.current.scrollLeft))
                        }
                      }}
                      aria-label={`View ${item.id.replaceAll("-", " ")} lab details`}
                      className="absolute inset-0 z-0 cursor-pointer rounded-[inherit] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <span className="sr-only">View lab details</span>
                    </Link>
                  )}
                  {item.detailsHref && !item.disableSharedTransition ? (
                    <ViewTransition name={`lab-${item.id}`} share="lab-preview" default="none">
                      <div className="relative z-10 flex h-full w-full items-center justify-center pointer-events-none">
                        {item.defer ? (
                          <DeferredPreview>{item.component}</DeferredPreview>
                        ) : (
                          item.component
                        )}
                      </div>
                    </ViewTransition>
                  ) : (
                    <div className={`relative z-10 flex h-full w-full items-center justify-center ${item.detailsHref ? "pointer-events-none" : ""}`}>
                      {item.defer ? (
                        <DeferredPreview>{item.component}</DeferredPreview>
                      ) : (
                        item.component
                      )}
                    </div>
                  )}
                  {item.recreation && (
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-end bg-gradient-to-t from-muted via-muted/95 to-transparent px-5 pt-10 pb-4 text-xs text-foreground/55">
                      <div className="inline-flex translate-y-1 shrink-0 items-center gap-1.5 opacity-0 transition-[opacity,translate] duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 motion-reduce:transition-none">
                        <span className="hidden sm:inline">Recreated from</span>
                        <Image
                          src={item.recreation.avatarUrl}
                          alt=""
                          width={18}
                          height={18}
                          className="size-[18px] rounded-full object-cover"
                        />
                        <span className="font-medium text-foreground">
                          {item.recreation.author}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
                <div className="mt-3 px-0.5 text-[13px]">
                  <span className="text-foreground/65">{label}</span>
                </div>
              </article>
            )
          })}
        </div>
      </div>

      <div className="mx-auto mt-5 flex max-w-lg items-center gap-2 sm:px-0 px-4">
        <Button
          type="button"
          aria-label="Show previous components"
          disabled={position.atStart}
          onClick={() => move(-1)}
          className="grid size-8 place-items-center rounded-md border border-border bg-card text-foreground/65 hover:text-foreground/70 transition disabled:pointer-events-none disabled:opacity-35 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <HugeiconsIcon icon={CornerDownLeftIcon} size={15} strokeWidth={2} />
        </Button>
        <Button
          type="button"
          aria-label="Show more components"
          disabled={position.atEnd}
          onClick={() => move(1)}
          className="grid size-8 place-items-center rounded-md border border-border bg-card text-foreground/65 hover:text-foreground/70 transition disabled:pointer-events-none disabled:opacity-35 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <HugeiconsIcon icon={CornerDownRightIcon} size={15} strokeWidth={2} />
        </Button>
      </div>
    </div>
  )
}
