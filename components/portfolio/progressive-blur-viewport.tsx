"use client"

import { useLayoutEffect, useRef, type ReactNode, type RefObject } from "react"
import { ProgressiveBlur } from "@/components/ui/progressive-blur"

const FADE_DISTANCE = 48

function useScrollFades(
  viewportRef: RefObject<HTMLDivElement | null>,
  scrollerRef?: RefObject<HTMLDivElement | null>,
  contentRef?: RefObject<HTMLDivElement | null>,
) {
  useLayoutEffect(() => {
    const viewport = viewportRef.current
    const scroller = scrollerRef?.current
    const content = contentRef?.current
    if (!viewport || (scrollerRef && (!scroller || !content))) return

    const updateFades = () => {
      const maxScroll = scroller
        ? Math.max(0, scroller.scrollHeight - scroller.clientHeight)
        : Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      const position = scroller ? scroller.scrollTop : window.scrollY
      const scrollTop = Math.min(maxScroll, Math.max(0, position))
      const strength = (distance: number) =>
        maxScroll <= 1 ? 0 : Math.min(1, distance / FADE_DISTANCE)

      // Update the filters directly during scrolling, without a React render
      // or a time-based transition that would lag behind the scroll position.
      viewport.style.setProperty("--top-blur-strength", String(strength(scrollTop)))
      viewport.style.setProperty(
        "--bottom-blur-strength",
        String(strength(maxScroll - scrollTop)),
      )
    }

    updateFades()
    const scrollTarget = scroller ?? window
    scrollTarget.addEventListener("scroll", updateFades, { passive: true })
    window.addEventListener("resize", updateFades)

    const observer = new ResizeObserver(updateFades)
    observer.observe(scroller ?? document.documentElement)
    observer.observe(content ?? document.body)

    return () => {
      scrollTarget.removeEventListener("scroll", updateFades)
      window.removeEventListener("resize", updateFades)
      observer.disconnect()
    }
  }, [viewportRef, scrollerRef, contentRef])
}

function BlurEdges() {
  return (
    <>
      <ProgressiveBlur
        height="8%"
        position="top"
        className="[--progressive-blur-strength:var(--top-blur-strength,0)]"
      />
      <ProgressiveBlur
        height="8%"
        position="bottom"
        className="[--progressive-blur-strength:var(--bottom-blur-strength,0)]"
      />
    </>
  )
}

export function ProgressiveBlurViewport({ children }: { children: ReactNode }) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  useScrollFades(viewportRef, scrollerRef, contentRef)

  return (
    <div ref={viewportRef} className="relative h-dvh overflow-hidden">
      <div
        ref={scrollerRef}
        className="h-full overflow-y-auto overscroll-y-contain"
      >
        <div ref={contentRef}>{children}</div>
      </div>
      <BlurEdges />
    </div>
  )
}

export function ProgressiveBlurWindow() {
  const viewportRef = useRef<HTMLDivElement>(null)
  useScrollFades(viewportRef)

  return (
    <div ref={viewportRef} className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
      <BlurEdges />
    </div>
  )
}
