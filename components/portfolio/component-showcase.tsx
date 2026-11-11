"use client"

import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  CornerDownLeftIcon,
  CornerDownRightIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react"
import { Button } from "../ui/button"

type ShowcaseItem = {
  id: string
  component: ReactNode
}

type ComponentShowcaseProps = {
  items: readonly ShowcaseItem[]
  ariaLabel?: string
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
  const [position, setPosition] = useState({ atStart: true, atEnd: false })

  const updatePosition = useCallback(() => {
    const element = viewport.current
    if (!element) return

    const remaining = element.scrollWidth - element.clientWidth - element.scrollLeft
    setPosition({
      atStart: element.scrollLeft <= 2,
      atEnd: remaining <= 2,
    })
  }, [])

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
    element.scrollBy({
      left: direction * Math.min(element.clientWidth * 0.82, 540),
      behavior: "smooth",
    })
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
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
        onKeyDown={handleKeyDown}
        onScroll={updatePosition}
        className="overflow-x-auto scroll-smooth overscroll-x-contain [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring [&::-webkit-scrollbar]:hidden"
      >
        <div className="flex w-max snap-x snap-mandatory gap-5 px-[max(1.5rem,calc(50vw-16rem))] py-1 sm:gap-6">
          {items.map((item) => (
            <article
              key={item.id}
              className="group w-[min(82vw,30rem)] shrink-0 snap-start"
            >
              <div className="relative flex h-[min(62vw,27rem)] min-h-[20rem] has-[>[data-growth-chart]]:min-h-[calc(clamp(160px,22vh,194px)_+_200px)] items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-muted p-5 shadow-[inset_0_1px_0_color-mix(in_oklab,var(--card)_75%,transparent)] sm:h-[27rem] sm:p-7">
                {item.component}
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-5 flex max-w-xl items-center gap-2 px-2">
        <Button
          type="button"
          aria-label="Show previous components"
          disabled={position.atStart}
          onClick={() => move(-1)}
          className="grid size-8 place-items-center rounded-md border border-border bg-card text-muted-foreground hover:text-foreground/70 transition disabled:pointer-events-none disabled:opacity-35 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <HugeiconsIcon icon={CornerDownLeftIcon} size={15} strokeWidth={2} />
        </Button>
        <Button
          type="button"
          aria-label="Show more components"
          disabled={position.atEnd}
          onClick={() => move(1)}
          className="grid size-8 place-items-center rounded-md border border-border bg-card text-muted-foreground hover:text-foreground/70 transition disabled:pointer-events-none disabled:opacity-35 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <HugeiconsIcon icon={CornerDownRightIcon} size={15} strokeWidth={2} />
        </Button>
      </div>
    </div>
  )
}
