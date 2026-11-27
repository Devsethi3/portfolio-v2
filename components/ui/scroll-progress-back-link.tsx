"use client"

import { ArrowTurnBackwardIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { motion, useReducedMotion } from "motion/react"
import Link from "next/link"
import { useEffect, useRef, type ComponentProps } from "react"

import { cn } from "@/lib/utils"
import {
  useBackLinkTransition,
  useScrollFadeViewport,
} from "@/components/ui/scroll-fade-viewport"

export const BACK_ICON_LAYOUT_ID = "scroll-progress-back-icon"
export const BACK_ICON_TRANSITION = {
  type: "spring",
  stiffness: 280,
  damping: 30,
  mass: 0.8,
} as const

export function ScrollProgressBackLink({
  className,
  children = "Back",
  ...props
}: ComponentProps<typeof Link>) {
  const linkRef = useRef<HTMLAnchorElement>(null)
  const reduceMotion = useReducedMotion()
  const scrollViewport = useScrollFadeViewport()
  const backTransition = useBackLinkTransition()
  const setBackLinkVisible = backTransition?.setBackLinkVisible

  useEffect(() => {
    const link = linkRef.current
    const viewport = scrollViewport?.current
    if (!link || !viewport || !setBackLinkVisible) return

    const mobileQuery = window.matchMedia("(max-width: 1023px)")
    let sourceVisible = true
    const publishVisibility = () => {
      setBackLinkVisible(mobileQuery.matches ? sourceVisible : true)
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        sourceVisible = entry.isIntersecting
        publishVisibility()
      },
      { root: viewport, threshold: 0.01 }
    )

    observer.observe(link)
    mobileQuery.addEventListener("change", publishVisibility)

    return () => {
      observer.disconnect()
      mobileQuery.removeEventListener("change", publishVisibility)
    }
  }, [scrollViewport, setBackLinkVisible])

  return (
    <Link
      ref={linkRef}
      className={cn(
        "group inline-flex items-center gap-2 text-xs font-normal text-foreground transition-colors hover:text-foreground focus-visible:text-foreground",
        className
      )}
      {...props}
    >
      {backTransition?.backLinkVisible !== false && (
        <motion.span
          layoutId={BACK_ICON_LAYOUT_ID}
          transition={reduceMotion ? { duration: 0 } : BACK_ICON_TRANSITION}
          className="inline-flex size-3.5 shrink-0 items-center justify-center"
        >
          <HugeiconsIcon
            icon={ArrowTurnBackwardIcon}
            strokeWidth={2}
            className="size-3.5 transition-transform group-hover:-translate-x-0.5"
          />
        </motion.span>
      )}
      {children}
    </Link>
  )
}
