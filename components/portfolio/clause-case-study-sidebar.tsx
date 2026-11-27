"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { BounceSidebar } from "@/components/ui/bounce-sidebar"
import { ScrollProgress } from "@/components/ui/scroll-progress"
import { useScrollFadeViewport } from "@/components/ui/scroll-fade-viewport"

export type ClauseCaseStudySection = { id: string; label: string }

export function ClauseCaseStudySidebar({
  sections,
}: {
  sections: readonly ClauseCaseStudySection[]
}) {
  const scrollViewport = useScrollFadeViewport()
  const [activeIndex, setActiveIndex] = useState(0)
  const sectionIds = useMemo(() => sections.map(({ id }) => id), [sections])
  const scrollLockTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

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

      const target = document.getElementById(sectionIds[index])
      const viewport = scrollViewport?.current
      if (!target) return

      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth"

      if (viewport) {
        const targetTop =
          target.getBoundingClientRect().top -
          viewport.getBoundingClientRect().top +
          viewport.scrollTop
        const scrollMarginTop = Number.parseFloat(
          window.getComputedStyle(target).scrollMarginTop
        ) || 0
        viewport.scrollTo({
          top: targetTop - scrollMarginTop,
          behavior,
        })
        return
      }

      target.scrollIntoView({ behavior, block: "start" })
    },
    [scrollViewport, sectionIds]
  )

  const selectSectionById = useCallback(
    (id: string) => {
      const index = sectionIds.indexOf(id)
      if (index < 0) return
      setActiveIndex(index)
      scrollToSection(index)
    },
    [scrollToSection, sectionIds]
  )

  return (
    <>
      <nav aria-label="On this page" className="hidden lg:block">
        <BounceSidebar
          items={sections.map(({ label }) => label)}
          value={activeIndex}
          onChange={(index) => selectSectionById(sectionIds[index])}
          dotColor="var(--primary)"
          className="text-sm [&_button]:text-sm [&_button]:text-muted-foreground [&_button[aria-selected=true]]:text-foreground"
        />
      </nav>
      <ScrollProgress
        backHref="/#work"
        sections={sections}
        activeId={sections[activeIndex]?.id ?? sections[0]?.id ?? ""}
        onSelect={selectSectionById}
      />
    </>
  )
}
