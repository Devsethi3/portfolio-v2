"use client"

import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react"
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@hugeicons/core-free-icons"
import { cn } from "cn"

const ease = [0.22, 1, 0.36, 1] as const
const stripSpring = {
  type: "spring",
  stiffness: 460,
  damping: 27,
  mass: 1,
} as const
const revealSpring = {
  type: "spring",
  stiffness: 280,
  damping: 22,
  mass: 1.1,
} as const
const digitSpring = {
  type: "spring",
  stiffness: 260,
  damping: 24,
  mass: 0.85,
} as const
const digits = Array.from({ length: 10 }, (_, index) => index)
const formatPage = (page: number) => String(page).padStart(2, "0")

const rootClass =
  "w-[min(452px,100%)] font-sans text-[28px] font-normal tabular-nums text-foreground max-[480px]:text-[24px] motion-reduce:[&_*]:duration-0 group-data-[preview]:w-[88%] group-data-[preview]:text-[18px] max-[480px]:group-data-[preview]:text-[24px]"
const railClass =
  "isolate flex h-[78px] origin-[64%_125%] items-center rounded-full bg-card px-[6px] max-[480px]:h-[68px] max-[480px]:px-[3px] group-data-[preview]:h-[54px] group-data-[preview]:px-[4px] max-[480px]:group-data-[preview]:h-[68px] max-[480px]:group-data-[preview]:px-[3px]"

const arrowClass =
  "grid h-[50px] basis-[38px] shrink-0 touch-manipulation cursor-pointer place-items-center rounded-full border-0 bg-transparent text-foreground transition-[opacity,background] duration-150"

const viewportClass =
  "relative h-[64px] flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,var(--foreground)_27%,var(--foreground)_73%,transparent)] group-data-[preview]:h-[48px]"
// Fixed slots keep a wider selected page from colliding with its neighbours.
const slotClass =
  "absolute inset-y-0 left-[calc(50%-40px)] grid w-[80px] place-items-center"
const pageButtonClass =
  "relative grid h-[50px] w-[58px] touch-manipulation cursor-pointer place-items-center rounded-full border border-[color-mix(in_oklab,var(--border)_22%,transparent)] bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--card)_75%,var(--muted)),color-mix(in_oklab,var(--muted)_85%,var(--card)))] text-[24px] text-foreground shadow-[inset_0_1px_1px_var(--card)] transition-[width,color,background] duration-[220ms] aria-[current=page]:w-[68px] aria-[current=page]:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-ring max-[480px]:h-[44px] max-[480px]:w-[48px] max-[480px]:aria-[current=page]:w-[58px] group-data-[preview]:h-[34px] group-data-[preview]:w-[calc(100%_-_4px)] max-[480px]:group-data-[preview]:h-[44px]"
const selectedClass =
  "pointer-events-none absolute -inset-px rounded-[inherit] bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--primary)_82%,var(--primary-foreground)),var(--primary)_72%)] shadow-[0_0_0_1px_color-mix(in_oklab,var(--primary)_24%,transparent),0_3px_5px_color-mix(in_oklab,var(--foreground)_15%,transparent),0_7px_13px_color-mix(in_oklab,var(--foreground)_7%,transparent),inset_0_1px_1px_color-mix(in_oklab,var(--primary-foreground)_52%,transparent),inset_0_0_0_1px_color-mix(in_oklab,var(--primary-foreground)_17%,transparent)] before:absolute before:inset-x-[2px] before:inset-y-px before:rounded-[inherit] before:border before:border-transparent before:border-t-[color-mix(in_oklab,var(--primary-foreground)_42%,transparent)] before:[mask-image:linear-gradient(var(--foreground),transparent_55%)] before:content-['']"
const selectorClass =
  "mt-[24px] flex items-center justify-center gap-[18px] text-[26px] tracking-[-0.8px] max-[480px]:text-[22px] group-data-[preview]:mt-[16px] group-data-[preview]:gap-[12px] group-data-[preview]:text-[16px] group-data-[preview]:tracking-[-0.4px] max-[480px]:group-data-[preview]:text-[22px]"
const triggerClass =
  "inline-flex h-[48px] min-w-[88px] touch-manipulation cursor-pointer items-center justify-center gap-[10px] rounded-full border-0 bg-card px-[14px] text-[28px] font-medium tracking-[-0.5px] text-foreground focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-ring max-[480px]:text-[24px] group-data-[preview]:h-[32px] group-data-[preview]:min-w-[56px] group-data-[preview]:gap-[4px] group-data-[preview]:px-[8px] group-data-[preview]:text-[18px] max-[480px]:group-data-[preview]:text-[24px]"

type FlowPaginationProps = {
  totalPages?: number
  defaultPage?: number
  defaultOpen?: boolean
  onPageChange?: (page: number) => void
}

function Chevron({ direction }: { direction: "left" | "right" | "down" }) {
  const icons = {
    left: ChevronLeftIcon,
    right: ChevronRightIcon,
    down: ChevronDownIcon,
  }
  return (
    <HugeiconsIcon
      icon={icons[direction]}
      size={20}
      aria-hidden="true"
      strokeWidth={3}
    />
  )
}

function DigitFace({
  digit,
  position,
}: {
  digit: number
  position: MotionValue<number>
}) {
  // Wrap each face around the reel. The seam stays five rows outside the mask.
  const y = useTransform(
    position,
    (value) => `${(((((digit - value + 5) % 10) + 10) % 10) - 5) * 100}%`
  )
  return (
    <motion.span
      className="absolute inset-0 grid place-items-center [backface-visibility:hidden]"
      style={{ y }}
    >
      {digit}
    </motion.span>
  )
}

function RollingDigit({
  digit,
  direction,
  reduced,
}: {
  digit: number
  direction: number
  reduced: boolean
}) {
  const position = useMotionValue(digit)
  const destination = useRef(digit)

  useEffect(() => {
    const previous = ((destination.current % 10) + 10) % 10
    const distance =
      direction > 0
        ? (digit - previous + 10) % 10
        : -((previous - digit + 10) % 10)
    destination.current += distance
    if (reduced) {
      position.set(destination.current)
      return
    }
    // Animate the existing reel, preserving velocity when another click interrupts it.
    const controls = animate(position, destination.current, {
      ...digitSpring,
      delay: 0.06,
    })
    return () => controls.stop()
  }, [digit, direction, position, reduced])

  return (
    <span className="relative h-full w-[1ch]">
      {digits.map((face) => (
        <DigitFace key={face} digit={face} position={position} />
      ))}
    </span>
  )
}

function RollingNumber({
  value,
  direction,
  reduced,
}: {
  value: number
  direction: number
  reduced: boolean
}) {
  return (
    <span
      className="inline-flex h-[1.25em] overflow-hidden [mask-image:linear-gradient(transparent,var(--foreground)_12%,var(--foreground)_88%,transparent)] leading-[1.25]"
      aria-hidden="true"
    >
      {formatPage(value)
        .split("")
        .map((digit, index) => (
          <RollingDigit
            key={formatPage(value).length - index}
            digit={Number(digit)}
            direction={direction}
            reduced={reduced}
          />
        ))}
    </span>
  )
}

/** A bounded, interruptible pagination rail. Only nine page slots are mounted. */
export function FlowPagination({
  totalPages = 20,
  defaultPage = 7,
  defaultOpen = true,
  onPageChange,
}: FlowPaginationProps) {
  const count = Number.isFinite(totalPages)
    ? Math.max(1, Math.floor(totalPages))
    : 20
  const [selection, setSelection] = useState({
    page: Math.max(1, Math.min(count, defaultPage)),
    direction: 1,
  })
  const page = Math.min(count, selection.page)
  const [open, setOpen] = useState(defaultOpen)
  const reduced = useReducedMotion() === true
  const railId = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const currentButton = useRef<HTMLButtonElement>(null)
  const focusCurrent = useRef(false)
  const pages = Array.from(
    { length: 9 },
    (_, index) => page + index - 4
  ).filter((number) => number >= 1 && number <= count)

  useEffect(() => {
    if (focusCurrent.current) {
      currentButton.current?.focus({ preventScroll: true })
      focusCurrent.current = false
    }
  }, [page])

  function select(next: number, keyboard = false) {
    const target = Math.max(1, Math.min(count, next))
    if (target === page) return
    focusCurrent.current = keyboard
    setSelection({ page: target, direction: target > page ? 1 : -1 })
    onPageChange?.(target)
  }

  function onRailKeyDown(event: KeyboardEvent<HTMLElement>) {
    const target = {
      ArrowLeft: page - 1,
      ArrowRight: page + 1,
      Home: 1,
      End: count,
    }[event.key]
    if (target !== undefined) {
      event.preventDefault()
      select(target, true)
    } else if (event.key === "Escape") {
      event.preventDefault()
      setOpen(false)
      trigger.current?.focus()
    }
  }

  return (
    <div className={rootClass}>
      <motion.nav
        id={railId}
        className={railClass}
        aria-label="Pagination"
        aria-hidden={!open}
        inert={!open}
        onKeyDown={onRailKeyDown}
        initial={false}
        animate={open ? "open" : "closed"}
        variants={{
          open: {
            opacity: 1,
            y: 0,
            scale: 1,
            transition: reduced
              ? { duration: 0 }
              : {
                  opacity: { duration: 0.28, ease: "easeOut" },
                  y: revealSpring,
                  scale: revealSpring,
                },
          },
          closed: {
            opacity: 0,
            // Stay inside the 24px gap, even before the early fade completes.
            y: reduced ? 0 : 18,
            scale: reduced ? 1 : 0.98,
            transition: reduced
              ? { duration: 0 }
              : {
                  opacity: { duration: 0.12, ease: "easeOut" },
                  y: { duration: 0.24, ease },
                  scale: { duration: 0.24, ease },
                },
          },
        }}
      >
        <button
          className={arrowClass}
          type="button"
          aria-label="Previous page"
          disabled={page === 1}
          onClick={() => select(page - 1)}
        >
          <Chevron direction="left" />
        </button>
        <div className={viewportClass}>
          {pages.map((number) => {
            const offset = number - page
            const visible = Math.abs(offset) <= 2
            return (
              <motion.div
                className={slotClass}
                key={number}
                initial={false}
                animate={{ x: `${offset * 100}%` }}
                transition={reduced ? { duration: 0 } : stripSpring}
                aria-hidden={!visible}
                inert={!visible}
              >
                <button
                  ref={number === page ? currentButton : undefined}
                  className={pageButtonClass}
                  type="button"
                  aria-label={`Page ${number}`}
                  aria-current={number === page ? "page" : undefined}
                  tabIndex={number === page ? 0 : -1}
                  onClick={() => select(number)}
                >
                  <motion.span
                    className={selectedClass}
                    initial={false}
                    animate={{ opacity: number === page ? 1 : 0 }}
                    transition={{ duration: reduced ? 0 : 0.22, ease }}
                  />
                  <span className="relative leading-none">
                    {formatPage(number)}
                  </span>
                </button>
              </motion.div>
            )
          })}
        </div>
        <button
          className={arrowClass}
          type="button"
          aria-label="Next page"
          disabled={page === count}
          onClick={() => select(page + 1)}
        >
          <Chevron direction="right" />
        </button>
      </motion.nav>
      <div className={selectorClass}>
        <span className="text-3xl font-medium tracking-normal">
          Select page:
        </span>
        <button
          ref={trigger}
          className={triggerClass}
          type="button"
          aria-label={`${open ? "Hide" : "Show"} page selector, page ${page}`}
          aria-expanded={open}
          aria-controls={railId}
          onClick={() => setOpen((value) => !value)}
        >
          <RollingNumber
            value={page}
            direction={selection.direction}
            reduced={reduced}
          />
          <motion.span
            className="flex"
            initial={false}
            animate={{ rotate: open ? 0 : 180 }}
            transition={
              reduced
                ? { duration: 0 }
                : { type: "spring", stiffness: 340, damping: 23, mass: 0.8 }
            }
          >
            <Chevron direction="down" />
          </motion.span>
        </button>
      </div>
      <span className="sr-only" role="status" aria-live="polite">
        Page {page} of {count}
      </span>
    </div>
  )
}

/** Static, noninteractive preview: no timers or animation work in the gallery. */
export function FlowPaginationPreview() {
  return (
    <div
      className="group [container-type:inline-size] absolute inset-0 grid place-items-center overflow-hidden bg-muted [&_svg]:size-[12px]"
      data-preview
      aria-hidden="true"
    >
      <div className={rootClass}>
        <div className={railClass}>
          <span className={arrowClass}>
            <Chevron direction="left" />
          </span>
          <div className={cn(viewportClass, "flex gap-4")}>
            {[5, 6, 7, 8, 9].map((number, index) => (
              <span
                className={cn(slotClass, "text-xs rounded-full w-9")}
                style={{ transform: `translateX(${(index - 2) * 100}%)` }}
                key={number}
              >
                <span
                  className={pageButtonClass}
                  aria-current={number === 7 ? "page" : undefined}
                >
                  {number === 7 && <span className={selectedClass} />}
                  <span className="relative leading-none">
                    {formatPage(number)}
                  </span>
                </span>
              </span>
            ))}
          </div>
          <span className={arrowClass}>
            <Chevron direction="right" />
          </span>
        </div>
        <div className={selectorClass}>
          <span>Select page:</span>
          <span className={cn(triggerClass, "pointer-events-none text-sm!")}>
            07
            <Chevron direction="down" />
          </span>
        </div>
      </div>
    </div>
  )
}
