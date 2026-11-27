"use client"

import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { useId, useRef, useState } from "react"
import { cn } from "@/lib/utils"

type Mode = "idle" | "pay" | "request"
type Action = "contact" | "scan-qr" | "my-qr"
type Icon = "pay" | "request" | "contact" | "qr" | "close"
type Slot = {
  x: number
  width: number
  label: string
  icon: Icon
  action?: Action
  hidden?: boolean
}

// Coordinates and proportions measured from the 622px-wide reference.
const states: Record<Mode, readonly Slot[]> = {
  idle: [
    { x: 81, width: 190, label: "Pay", icon: "pay" },
    { x: 306, width: 42, label: "", icon: "qr", hidden: true },
    { x: 284, width: 254, label: "Request", icon: "request" },
  ],
  pay: [
    { x: 18, width: 224, label: "Contact", icon: "contact", action: "contact" },
    { x: 252, width: 236, label: "Scan QR", icon: "qr", action: "scan-qr" },
    { x: 508, width: 92, label: "Close", icon: "close" },
  ],
  request: [
    { x: 32, width: 94, label: "Close", icon: "close" },
    {
      x: 145,
      width: 228,
      label: "Contact",
      icon: "contact",
      action: "contact",
    },
    { x: 385, width: 202, label: "My QR", icon: "qr", action: "my-qr" },
  ],
}

const settle = { type: "spring", duration: 0.62, bounce: 0.22 } as const
const stageClass =
  "absolute top-0 left-0 h-[120px] w-[622px] origin-top-left [transform:scale(calc(100cqw/622px))]"

function ActionIcon({ icon }: { icon: Icon }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={cn("size-[38px] shrink-0", icon === "qr" && "size-[36px]")}
    >
      {icon === "pay" || icon === "request" ? (
        <path
          d={icon === "pay" ? "M6 18 18 6M6 6h12v12" : "M18 6 6 18M6 6v12h12"}
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : icon === "close" ? (
        <path
          d="m6 6 12 12M18 6 6 18"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      ) : icon === "contact" ? (
        <>
          <circle cx="12" cy="12" r="11" fill="currentColor" />
          <path
            d="M5.2 17.7a8.4 8.4 0 1 1 13.6 0 7.8 7.8 0 0 0-13.6 0Z"
            className="fill-card"
          />
          <ellipse cx="12" cy="10" rx="3.2" ry="3.7" fill="currentColor" />
        </>
      ) : (
        <>
          <path
            d="M3 1.7h5a1.3 1.3 0 0 1 1.3 1.3v5A1.3 1.3 0 0 1 8 9.3H3A1.3 1.3 0 0 1 1.7 8V3A1.3 1.3 0 0 1 3 1.7ZM16 1.7h5A1.3 1.3 0 0 1 22.3 3v5A1.3 1.3 0 0 1 21 9.3h-5A1.3 1.3 0 0 1 14.7 8V3A1.3 1.3 0 0 1 16 1.7ZM3 14.7h5A1.3 1.3 0 0 1 9.3 16v5A1.3 1.3 0 0 1 8 22.3H3A1.3 1.3 0 0 1 1.7 21v-5A1.3 1.3 0 0 1 3 14.7Z"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <path
            d="M4.3 4.3h2.4v2.4H4.3zm13 0h2.4v2.4h-2.4zm-13 13h2.4v2.4H4.3zm10-3h3v3h-3zm5 0h3v3h-3zm-2 5h3v3h-3zm-3 2h2v2h-2zm7-2h2v4h-2z"
            fill="currentColor"
          />
        </>
      )}
    </svg>
  )
}

function ButtonFace({ slot }: { slot: Slot }) {
  const accented = slot.icon === "pay" || slot.icon === "request"
  return (
    <span
      className={cn(
        "flex h-full items-center justify-center gap-[14px] whitespace-nowrap",
        accented && "justify-start gap-[12px] pl-[10px]"
      )}
    >
      <span
        className={cn(
          "grid shrink-0 place-items-center",
          accented &&
            "size-[76px] rounded-full text-accent-foreground shadow-[inset_0_1px_2px_color-mix(in_oklab,var(--card)_30%,transparent),0_3px_10px_color-mix(in_oklab,currentColor_18%,transparent)]",
          slot.icon === "pay" &&
            "bg-[var(--success)] drop-shadow-[0_3px_7px_color-mix(in_oklab,var(--success)_38%,transparent)]",
          slot.icon === "request" &&
            "bg-[var(--info)] drop-shadow-[0_3px_7px_color-mix(in_oklab,var(--info)_38%,transparent)]"
        )}
      >
        <ActionIcon icon={slot.icon} />
      </span>
      {slot.icon !== "close" && <span>{slot.label}</span>}
    </span>
  )
}

function GlassSurface({
  mode,
  reducedMotion,
}: {
  mode: Mode
  reducedMotion: boolean
}) {
  const id = useId().replaceAll(":", "")
  const shape = `${id}-shape`
  const mask = `${id}-mask`
  const glass = `${id}-glass`
  const rim = `${id}-rim`
  const goo = `${id}-goo`

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 622 120"
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
    >
      <defs>
        <filter
          id={goo}
          x="-20%"
          y="-50%"
          width="140%"
          height="200%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur in="SourceGraphic" stdDeviation="5" />
          <feColorMatrix
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11"
          />
        </filter>
        <g id={shape} filter={`url(#${goo})`} className="fill-foreground">
          {states[mode].map((slot, index) => (
            <motion.rect
              key={index}
              initial={false}
              animate={{
                x: slot.x,
                y: slot.hidden ? 38 : 12,
                width: slot.width,
                height: slot.hidden ? 44 : 96,
                rx: slot.hidden ? 22 : 48,
              }}
              transition={reducedMotion ? { duration: 0 } : settle}
            />
          ))}
        </g>
        <mask
          id={mask}
          className="[mask-type:alpha]"
          x="0"
          y="0"
          width="622"
          height="120"
        >
          <use href={`#${shape}`} />
        </mask>
        <linearGradient id={glass} x1="0" y1="0" x2="0.25" y2="1">
          <stop
            offset="0"
            className="[stop-color:var(--card)] [stop-opacity:0.9]"
          />
          <stop
            offset="0.24"
            className="[stop-color:var(--card)] [stop-opacity:0.36]"
          />
          <stop
            offset="0.48"
            className="[stop-color:var(--card)] [stop-opacity:0.16]"
          />
          <stop
            offset="1"
            className="[stop-color:var(--card)] [stop-opacity:0.68]"
          />
        </linearGradient>
        <filter
          id={rim}
          x="-10%"
          y="-30%"
          width="120%"
          height="170%"
          colorInterpolationFilters="sRGB"
        >
          <feMorphology
            in="SourceAlpha"
            operator="erode"
            radius="1.35"
            result="inside"
          />
          <feComposite
            in="SourceAlpha"
            in2="inside"
            operator="out"
            result="edge"
          />
          <feFlood className="[flood-color:var(--foreground)] [flood-opacity:0.19]" />
          <feComposite in2="edge" operator="in" result="outline" />
          <feMorphology
            in="inside"
            operator="erode"
            radius="1.2"
            result="core"
          />
          <feComposite
            in="inside"
            in2="core"
            operator="out"
            result="innerEdge"
          />
          <feFlood className="[flood-color:var(--card)] [flood-opacity:0.8]" />
          <feComposite in2="innerEdge" operator="in" result="innerShine" />
          <feOffset in="SourceAlpha" dy="1.6" result="lower" />
          <feComposite
            in="SourceAlpha"
            in2="lower"
            operator="out"
            result="top"
          />
          <feFlood className="[flood-color:var(--card)]" />
          <feComposite in2="top" operator="in" result="shine" />
          <feMerge>
            <feMergeNode in="outline" />
            <feMergeNode in="innerShine" />
            <feMergeNode in="shine" />
          </feMerge>
        </filter>
      </defs>
      <use
        href={`#${shape}`}
        className="translate-y-[7px] opacity-[0.055] blur-[7px]"
      />
      <g mask={`url(#${mask})`}>
        <rect width="622" height="120" fill={`url(#${glass})`} />
        <path
          d="M0 19Q311 6 622 19"
          fill="none"
          className="stroke-card/60 blur-[3px]"
          strokeWidth="4"
        />
      </g>
      <use href={`#${shape}`} filter={`url(#${rim})`} />
    </svg>
  )
}

export type GlassButtonsProps = {
  className?: string
  onAction?: (mode: Exclude<Mode, "idle">, action: Action) => void
}

export function GlassButtons({ className, onAction }: GlassButtonsProps) {
  const [mode, setMode] = useState<Mode>("idle")
  const reducedMotion = useReducedMotion() === true
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const opener = useRef(0)

  function close() {
    setMode("idle")
    buttons.current[opener.current]?.focus({ preventScroll: true })
  }

  function activate(slot: Slot, index: number) {
    if (slot.icon === "close") return close()
    if (mode === "idle") {
      opener.current = index
      setMode(slot.icon === "pay" ? "pay" : "request")
    } else if (slot.action) {
      onAction?.(mode, slot.action)
    }
  }

  return (
    <div className={cn("@container w-full max-w-[622px]", className)}>
      <div
        role="group"
        aria-label="Payment actions"
        className="relative aspect-[622/120]"
        onKeyDown={(event) => {
          if (event.key === "Escape" && mode !== "idle") {
            event.preventDefault()
            close()
          }
        }}
      >
        <div className={stageClass}>
          <GlassSurface mode={mode} reducedMotion={reducedMotion} />
          {states[mode].map((slot, index) => (
            <motion.button
              key={index}
              ref={(element) => {
                buttons.current[index] = element
              }}
              type="button"
              aria-label={slot.label || undefined}
              aria-hidden={slot.hidden || undefined}
              disabled={slot.hidden}
              tabIndex={slot.hidden ? -1 : 0}
              initial={false}
              animate={{
                x: slot.x,
                width: slot.width,
                opacity: slot.hidden ? 0 : 1,
              }}
              transition={reducedMotion ? { duration: 0 } : settle}
              whileTap={reducedMotion ? undefined : { scale: 0.95 }}
              data-cuelume-select=""
              data-cuelume-emphasis="subtle"
              onClick={() => activate(slot, index)}
              className="absolute top-[12px] left-0 h-[96px] cursor-pointer overflow-hidden rounded-full bg-transparent font-sans text-[32px] leading-none font-semibold tracking-[-0.045em] text-foreground outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-muted disabled:pointer-events-none"
            >
              <AnimatePresence initial={false}>
                {!slot.hidden && (
                  <motion.span
                    key={slot.label}
                    initial={{
                      opacity: 0,
                      scale: reducedMotion ? 1 : 0.65,
                      filter: reducedMotion ? "blur(0px)" : "blur(7px)",
                    }}
                    animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                    exit={{
                      opacity: 0,
                      scale: reducedMotion ? 1 : 0.6,
                      filter: reducedMotion ? "blur(0px)" : "blur(7px)",
                    }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.26,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="pointer-events-none absolute inset-0"
                  >
                    <ButtonFace slot={slot} />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          ))}
        </div>
        <span className="sr-only" aria-live="polite">
          {mode === "idle"
            ? "Choose Pay or Request"
            : `${mode === "pay" ? "Pay" : "Request"} options`}
        </span>
      </div>
    </div>
  )

}

export function GlassButtonsPreview() {
  return (
    <div
      aria-hidden="true"
      inert
      className="absolute inset-0 grid place-items-center bg-muted px-6"
    >
      <GlassButtons className="pointer-events-none w-full max-w-[622px] select-none" />
    </div>
  )
}
