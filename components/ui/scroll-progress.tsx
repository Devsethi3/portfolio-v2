"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import Link from "next/link"
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useMotionValueEvent,
} from "motion/react"

import { cn } from "@/lib/utils"
import {
  ArrowTurnBackwardIcon,
  UnfoldMoreIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  useBackLinkTransition,
  useScrollFadeViewport,
} from "@/components/ui/scroll-fade-viewport"
import {
  BACK_ICON_LAYOUT_ID,
  BACK_ICON_TRANSITION,
} from "@/components/ui/scroll-progress-back-link"

export type ScrollProgressSection = { id: string; label: string }

const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const
const EASE_OUT = [0.22, 1, 0.36, 1] as const
const SIZE_SPRING = { type: "spring", bounce: 0.16, duration: 0.5 } as const
const LABEL_CROSSFADE = { duration: 0.22, ease: EASE_OUT } as const
const LAYER_FADE = { duration: 0.24, ease: EASE_IN_OUT } as const
const subscribeToHydration = () => () => {}
const getClientSnapshot = () => true
const getServerSnapshot = () => false

const useIsoLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect

type Size = { width: number; height: number }

export type ScrollProgressProps = Omit<
  React.ComponentProps<"div">,
  "onSelect"
> & {
  sections: readonly ScrollProgressSection[]
  activeId: string
  onSelect: (id: string) => void
  backHref?: string
}

export function ScrollProgress({
  className,
  sections,
  activeId,
  onSelect,
  backHref,
  ...props
}: ScrollProgressProps) {
  const layoutId = React.useId()
  const reduceMotion = useReducedMotion()
  const scrollContainer = useScrollFadeViewport()
  const backTransition = useBackLinkTransition()
  const { scrollYProgress } = useScroll({
    container: scrollContainer ?? undefined,
  })
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    mass: 0.3,
  })
  const [scrollPercentage, setScrollPercentage] = React.useState(0)

  useMotionValueEvent(progress, "change", (latest) => {
    const nextPercentage = Math.round(latest * 100)
    setScrollPercentage((current) =>
      current === nextPercentage ? current : nextPercentage
    )
  })

  const [open, setOpen] = React.useState(false)
  const mounted = React.useSyncExternalStore(
    subscribeToHydration,
    getClientSnapshot,
    getServerSnapshot
  )
  const rootRef = React.useRef<HTMLDivElement>(null)
  const collapsedRef = React.useRef<HTMLDivElement>(null)
  const openRef = React.useRef<HTMLDivElement>(null)
  const labelRef = React.useRef<HTMLSpanElement>(null)
  const [collapsedSize, setCollapsedSize] = React.useState<Size>()
  const [openSize, setOpenSize] = React.useState<Size>()
  const [labelWidth, setLabelWidth] = React.useState<number>()
  const activeLabel = sections.find((section) => section.id === activeId)?.label
  const showBack = Boolean(
    backHref && backTransition?.backLinkVisible === false
  )

  useIsoLayoutEffect(() => {
    const measure = () => {
      if (labelRef.current) setLabelWidth(labelRef.current.offsetWidth)
      if (collapsedRef.current) {
        setCollapsedSize({
          width: collapsedRef.current.offsetWidth,
          height: collapsedRef.current.offsetHeight,
        })
      }
      if (openRef.current) {
        setOpenSize({
          width: openRef.current.offsetWidth,
          height: openRef.current.offsetHeight,
        })
      }
    }

    measure()
    const observer = new ResizeObserver(measure)
    if (labelRef.current) observer.observe(labelRef.current)
    if (collapsedRef.current) observer.observe(collapsedRef.current)
    if (openRef.current) observer.observe(openRef.current)
    document.fonts?.ready.then(measure).catch(() => {})
    return () => observer.disconnect()
  }, [mounted, sections])

  React.useEffect(() => {
    if (!open) return

    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    document.addEventListener("pointerdown", closeOnOutsidePointer)
    document.addEventListener("keydown", closeOnEscape)
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer)
      document.removeEventListener("keydown", closeOnEscape)
    }
  }, [open])

  const size = open ? openSize : collapsedSize
  const radius = open ? 12 : (collapsedSize?.height ?? 32) / 2
  const squircle = "[corner-shape:squircle]"

  if (!mounted) return null

  return createPortal(
    <div
      ref={rootRef}
      data-slot="scroll-progress"
      className={cn(
        "fixed top-[calc(env(safe-area-inset-top)+1.5rem)] left-1/2 z-50 -translate-x-1/2 lg:hidden",
        className
      )}
      {...props}
    >
      <div
        className="pointer-events-none invisible absolute"
        aria-hidden="true"
      >
        <div
          ref={collapsedRef}
          className="inline-flex items-center gap-2.5 p-2"
        >
          <span className={showBack ? "size-7" : "size-4"} />
          <span
            ref={labelRef}
            className="text-sm leading-none font-medium whitespace-nowrap"
          >
            {activeLabel}
          </span>
          <HugeiconsIcon
            icon={UnfoldMoreIcon}
            className="size-3.5 shrink-0 text-background/65"
            strokeWidth={2.25}
            aria-hidden="true"
          />
          <span className="ml-0.5 inline-flex h-6 w-14 items-center justify-center bg-background/15 text-xs font-medium text-background tabular-nums">
            100%
          </span>
        </div>
        <div ref={openRef} className="w-max p-1.5">
          {sections.map((section) => (
            <div
              key={section.id}
              className="flex items-center gap-3 px-3 py-2 text-sm leading-none font-medium"
            >
              <span className="size-1.5" />
              <span className="whitespace-nowrap">{section.label}</span>
            </div>
          ))}
        </div>
      </div>

      {size && (
        <motion.div
          data-slot="scroll-progress-surface"
          className="absolute top-0 left-1/2 -translate-x-1/2 overflow-hidden rounded-full border border-background/15 bg-foreground text-background shadow-lg backdrop-blur-md"
          initial={false}
          animate={{
            width: size.width,
            height: size.height,
            borderRadius: radius,
          }}
          transition={reduceMotion ? { duration: 0 } : SIZE_SPRING}
        >
          <AnimatePresence initial={false} mode="popLayout">
            {open ? (
              <motion.ul
                key="sections"
                className="absolute inset-0 flex flex-col p-1.5"
                initial={{
                  opacity: 0,
                  filter: reduceMotion ? undefined : "blur(4px)",
                }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{
                  opacity: 0,
                  filter: reduceMotion ? undefined : "blur(4px)",
                }}
                transition={reduceMotion ? { duration: 0 } : LAYER_FADE}
              >
                {sections.map((section, index) => {
                  const isActive = section.id === activeId

                  return (
                    <li key={section.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setOpen(false)
                          onSelect(section.id)
                        }}
                        aria-current={isActive ? "location" : undefined}
                        className={cn(
                          "relative flex w-full items-center gap-3 rounded-[14px] px-3 py-2 text-left text-sm leading-none font-medium transition-colors",
                          squircle,
                          isActive
                            ? "text-background"
                            : "text-background/55 hover:text-background/80"
                        )}
                      >
                        {isActive && (
                          <motion.span
                            layoutId={`${layoutId}-active`}
                            className={cn(
                              "absolute inset-0 rounded-[14px] bg-background/10",
                              squircle
                            )}
                            transition={
                              reduceMotion ? { duration: 0 } : SIZE_SPRING
                            }
                          />
                        )}
                        <motion.span
                          className={cn(
                            "relative size-1.5 shrink-0 rounded-full",
                            isActive ? "bg-background" : "bg-background/30"
                          )}
                          initial={
                            reduceMotion
                              ? undefined
                              : { opacity: 0, y: 4, filter: "blur(3px)" }
                          }
                          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                          transition={{
                            duration: 0.3,
                            ease: EASE_IN_OUT,
                            delay: reduceMotion ? 0 : 0.04 + index * 0.03,
                          }}
                        />
                        <motion.span
                          className="relative whitespace-nowrap"
                          initial={
                            reduceMotion
                              ? undefined
                              : { opacity: 0, y: 4, filter: "blur(3px)" }
                          }
                          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                          transition={{
                            duration: 0.3,
                            ease: EASE_IN_OUT,
                            delay: reduceMotion ? 0 : 0.04 + index * 0.03,
                          }}
                        >
                          {section.label}
                        </motion.span>
                      </button>
                    </li>
                  )
                })}
              </motion.ul>
            ) : (
              <motion.div
                key="collapsed"
                className="absolute inset-0 flex items-center gap-2.5 p-2"
                initial={{
                  opacity: 0,
                  filter: reduceMotion ? undefined : "blur(4px)",
                }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{
                  opacity: 0,
                  filter: reduceMotion ? undefined : "blur(4px)",
                }}
                transition={reduceMotion ? { duration: 0 } : LAYER_FADE}
              >
                <button
                  type="button"
                  onClick={() => setOpen(true)}
                  aria-label={`Show sections. Current section: ${activeLabel ?? "Article"}`}
                  aria-expanded={false}
                  className="absolute inset-0 rounded-[inherit] focus-visible:ring-2 focus-visible:ring-background/70 focus-visible:outline-none focus-visible:ring-inset"
                />

                {showBack && backHref ? (
                  <Link
                    href={backHref}
                    aria-label="Back"
                    className="group relative z-10 inline-flex size-7 shrink-0 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:ring-background/70 focus-visible:outline-none"
                  >
                    <motion.span
                      layoutId={BACK_ICON_LAYOUT_ID}
                      transition={
                        reduceMotion ? { duration: 0 } : BACK_ICON_TRANSITION
                      }
                      className="inline-flex size-7 items-center justify-center rounded-full bg-background/15 text-background/80 transition-colors group-hover:bg-background/20 group-hover:text-background"
                    >
                      <HugeiconsIcon
                        icon={ArrowTurnBackwardIcon}
                        strokeWidth={2}
                        className="size-3.5 transition-transform group-hover:-translate-x-0.5"
                        aria-hidden="true"
                      />
                    </motion.span>
                  </Link>
                ) : (
                  <span className="pointer-events-none shrink-0">
                    <svg
                      viewBox="0 0 24 24"
                      className="size-4 -rotate-90"
                      aria-hidden="true"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        fill="none"
                        strokeWidth="2.5"
                        className="stroke-background/15"
                      />
                      <motion.circle
                        cx="12"
                        cy="12"
                        r="10"
                        fill="none"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        className="stroke-background"
                        style={{ pathLength: progress }}
                      />
                    </svg>
                  </span>
                )}

                <span
                  className="pointer-events-none relative h-5 shrink-0"
                  style={{ width: labelWidth }}
                >
                  <AnimatePresence initial={false}>
                    {activeLabel && (
                      <motion.span
                        key={activeId}
                        data-slot="scroll-progress-label"
                        className="absolute inset-y-0 left-0 flex items-center text-sm leading-none font-medium whitespace-nowrap text-background"
                        initial={
                          reduceMotion
                            ? { opacity: 0 }
                            : { opacity: 0, filter: "blur(1.5px)" }
                        }
                        animate={{ opacity: 1, filter: "blur(0px)" }}
                        exit={
                          reduceMotion
                            ? { opacity: 0 }
                            : { opacity: 0, filter: "blur(1.5px)" }
                        }
                        transition={
                          reduceMotion ? { duration: 0 } : LABEL_CROSSFADE
                        }
                      >
                        {activeLabel}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
                <HugeiconsIcon
                  icon={UnfoldMoreIcon}
                  className="pointer-events-none size-3.5 shrink-0 text-background/65"
                  strokeWidth={2.25}
                  aria-hidden="true"
                />
                <span className="pointer-events-none ml-0.5 inline-flex h-6 w-14 shrink-0 items-center justify-center rounded-full bg-background/15 text-xs font-medium text-background">
                  {scrollPercentage}%
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </div>,
    document.body
  )
}
