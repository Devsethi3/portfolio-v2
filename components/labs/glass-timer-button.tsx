"use client"

import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ViewTransition, useEffect, useId, useRef, useState } from "react"
import { GlassMaterial } from "@/components/ui/glass-material"
import { sfRounded } from "@/lib/fonts/sf-rounded"
import { cn } from "@/lib/utils"

type Mode = "idle" | "running" | "paused" | "done"
type Slot = { x: number; width: number; hidden?: boolean }

const layout: Record<
  Mode,
  Record<"progress" | "time" | "primary" | "stop", Slot>
> = {
  idle: {
    progress: { x: 179, width: 76, hidden: true },
    time: { x: 267, width: 150, hidden: true },
    primary: { x: 169, width: 284 },
    stop: { x: 389, width: 44, hidden: true },
  },
  running: {
    progress: { x: 116, width: 96 },
    time: { x: 228, width: 166 },
    primary: { x: 410, width: 96 },
    stop: { x: 436, width: 44, hidden: true },
  },
  paused: {
    progress: { x: 11, width: 96 },
    time: { x: 121, width: 150 },
    primary: { x: 285, width: 216 },
    stop: { x: 515, width: 96 },
  },
  done: {
    progress: { x: 180, width: 44, hidden: true },
    time: { x: 236, width: 150, hidden: true },
    primary: { x: 171, width: 280 },
    stop: { x: 398, width: 44, hidden: true },
  },
}

const surfaceSpring = { type: "spring", duration: 0.76, bounce: 0.32 } as const
const stageClass =
  "absolute top-0 left-0 h-[120px] w-[622px] origin-top-left [transform:scale(calc(100cqw/622px))]"

function TimerIcon({
  kind,
}: {
  kind: "clock" | "pause" | "play" | "stop" | "check"
}) {
  if (kind === "clock")
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="size-[42px]"
        aria-hidden="true"
      >
        <path
          d="M9.5 2.5h5M12 2.5v4.35M12 10.1v4.35l2.65 1.6"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx="12"
          cy="14"
          r="7.2"
          stroke="currentColor"
          strokeWidth="2.2"
        />
      </svg>
    )
  if (kind === "pause")
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="size-[38px]"
        aria-hidden="true"
      >
        <path
          d="M8.7 6.25v11.5M15.3 6.25v11.5"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </svg>
    )
  if (kind === "play")
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="size-[32px]"
        aria-hidden="true"
      >
        <path
          d="M18.9 12.85c-.35 1.34-2.02 2.29-5.36 4.19-3.23 1.83-4.84 2.75-6.15 2.38C6.44 19.15 5 17.61 5 12S6.44 4.85 7.38 4.58c1.3-.37 2.92.55 6.15 2.38 3.34 1.9 5.01 2.85 5.36 4.19.15.55.15 1.14 0 1.7Z"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      </svg>
    )
  if (kind === "stop")
    return (
      <svg viewBox="0 0 24 24" className="size-[38px]" aria-hidden="true">
        <rect
          x="4.75"
          y="4.75"
          width="14.5"
          height="14.5"
          rx="3.5"
          className="fill-red-500"
        />
      </svg>
    )
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="size-[34px] text-green-500"
      aria-hidden="true"
    >
      <path
        d="m5 12 4 4L19 6"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function GlassSurface({ mode, reduced }: { mode: Mode; reduced: boolean }) {
  const id = useId().replaceAll(":", "")
  const shape = `${id}-shape`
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
          {Object.entries(layout[mode]).map(([key, slot]) => (
            <motion.rect
              key={key}
              initial={false}
              animate={{
                x: slot.x,
                width: slot.width,
                y: slot.hidden ? 38 : 12,
                height: slot.hidden ? 44 : 96,
                rx: slot.hidden ? 22 : 48,
              }}
              transition={reduced ? { duration: 0 } : surfaceSpring}
            />
          ))}
        </g>
        <mask
          id={`${id}-mask`}
          className="[mask-type:alpha]"
          x="0"
          y="0"
          width="622"
          height="120"
        >
          <use href={`#${shape}`} />
        </mask>
        <GlassMaterial glass={glass} rim={rim} />
      </defs>
      <use
        href={`#${shape}`}
        className="translate-y-[7px] opacity-[0.055] blur-[7px]"
      />
      <g mask={`url(#${id}-mask)`}>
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

export function GlassTimerButton({
  className,
  durationSeconds = 25 * 60,
  transitionName,
}: {
  className?: string
  durationSeconds?: number
  transitionName?: string
}) {
  const duration = Math.max(1, Math.floor(durationSeconds)) * 1000
  const [mode, setMode] = useState<Mode>("idle")
  const [remaining, setRemaining] = useState(duration)
  const deadline = useRef(0)
  const remainingRef = useRef(duration)
  const modeRef = useRef<Mode>("idle")
  const reduced = useReducedMotion() === true
  const active = mode === "running" || mode === "paused"
  const slots = layout[mode]
  const seconds = Math.ceil(remaining / 1000)
  const label = `${Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`
  const transition = reduced ? { duration: 0 } : surfaceSpring

  useEffect(() => {
    if (mode !== "running") return
    const tick = () => {
      const value = Math.max(0, deadline.current - Date.now())
      remainingRef.current = value
      setRemaining(value)
      if (value === 0) {
        modeRef.current = "done"
        setMode("done")
      }
    }
    const interval = window.setInterval(tick, 100)
    return () => window.clearInterval(interval)
  }, [mode])

  useEffect(() => {
    if (mode !== "done") return
    const timeout = window.setTimeout(() => setMode("idle"), 1800)
    return () => window.clearTimeout(timeout)
  }, [mode])

  function toggle() {
    if (mode === "done") return
    if (mode === "running") {
      remainingRef.current = Math.max(0, deadline.current - Date.now())
      setRemaining(remainingRef.current)
      modeRef.current = "paused"
      setMode("paused")
      return
    }
    if (mode === "idle") {
      remainingRef.current = duration
      setRemaining(duration)
    }
    deadline.current = Date.now() + remainingRef.current
    modeRef.current = "running"
    setMode("running")
  }

  function stop() {
    modeRef.current = "done"
    setMode("done")
  }

  return (
    <div className={cn("@container w-full max-w-[622px]", className)}>
      <div
        role="group"
        aria-label="Focus timer"
        className="relative aspect-[622/120]"
      >
        <div
          className={cn(
            stageClass,
            sfRounded.className,
            "text-[30px] leading-none font-semibold tracking-normal text-foreground select-none"
          )}
        >
          <GlassSurface mode={mode} reduced={reduced} />
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute top-[22px] grid size-[76px] place-items-center rounded-full bg-orange-400 text-accent-foreground shadow-[inset_0_1px_2px_color-mix(in_oklab,var(--card)_30%,transparent)]"
            initial={false}
            animate={{
              x: active ? slots.progress.x + 10 : slots.progress.x,
              opacity: mode === "done" ? 0 : 1,
              scale: mode === "done" ? 0.5 : 1,
              backgroundColor: active
                ? "color-mix(in oklab, var(--color-orange-400) 14%, transparent)"
                : "var(--color-orange-400)",
            }}
            transition={transition}
          >
            {active ? (
              <svg
                viewBox="0 0 48 48"
                className="size-[48px] text-orange-500"
                fill="none"
              >
                <circle
                  cx="24"
                  cy="24"
                  r="18"
                  stroke="currentColor"
                  strokeWidth="4"
                  opacity=".2"
                />
                <circle
                  cx="24"
                  cy="24"
                  r="18"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                  pathLength="1"
                  strokeDasharray="1"
                  strokeDashoffset={remaining / duration}
                  transform="rotate(-90 24 24)"
                />
                <circle cx="24" cy="6" r="2.5" fill="currentColor" />
              </svg>
            ) : (
              <TimerIcon kind="clock" />
            )}
          </motion.span>
          <motion.div
            aria-hidden={!active}
            className="pointer-events-none absolute top-[12px] left-0 grid h-[96px] place-items-center rounded-full tabular-nums"
            initial={false}
            animate={{
              x: slots.time.x,
              width: slots.time.width,
              color:
                mode === "paused"
                  ? "var(--muted-foreground)"
                  : "var(--foreground)",
            }}
            transition={transition}
          >
            <AnimatePresence>
              {active && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={
                    reduced
                      ? { duration: 0 }
                      : { type: "spring", duration: 0.4, bounce: 0.25 }
                  }
                >
                  {label}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.div>
          <ViewTransition
            name={transitionName}
            share={transitionName ? "lab-preview" : "none"}
            default="none"
          >
            <motion.button
              type="button"
              aria-label={
                mode === "idle"
                  ? "Start timer"
                  : mode === "running"
                    ? "Pause timer"
                    : mode === "paused"
                      ? "Resume timer"
                      : "Timer complete"
              }
              aria-disabled={mode === "done"}
              data-cuelume-select={mode === "done" ? undefined : ""}
              data-cuelume-emphasis="subtle"
              onClick={toggle}
              className="absolute top-[12px] left-0 flex h-[96px] cursor-pointer items-center justify-center rounded-full bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-muted"
              initial={false}
              animate={{ x: slots.primary.x, width: slots.primary.width }}
              transition={transition}
              whileTap={
                reduced || mode === "done" ? undefined : { scale: 0.94 }
              }
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={mode}
                  initial={{
                    opacity: 0,
                    filter: reduced ? "blur(0px)" : "blur(4px)",
                  }}
                  animate={{ opacity: 1, filter: "blur(0px)" }}
                  exit={{
                    opacity: 0,
                    filter: reduced ? "blur(0px)" : "blur(4px)",
                  }}
                  transition={reduced ? { duration: 0 } : { duration: 0.2 }}
                  className={cn(
                    "pointer-events-none flex items-center justify-center gap-[10px] whitespace-nowrap",
                    mode === "idle" &&
                      "justify-start pr-[24px] pl-[96px] text-[32px] tracking-[-0.03em] [word-spacing:0.06em]"
                  )}
                >
                  {mode === "idle" ? (
                    "Start Timer"
                  ) : mode === "running" ? (
                    <TimerIcon kind="pause" />
                  ) : mode === "paused" ? (
                    <>
                      <TimerIcon kind="play" />
                      <span>Resume</span>
                    </>
                  ) : (
                    <>
                      <TimerIcon kind="check" />
                      <span>Focused</span>
                    </>
                  )}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </ViewTransition>
          <motion.button
            type="button"
            aria-label="Stop timer"
            aria-hidden={mode !== "paused"}
            disabled={mode !== "paused"}
            tabIndex={mode === "paused" ? 0 : -1}
            data-cuelume-select=""
            data-cuelume-emphasis="subtle"
            onClick={stop}
            className="absolute top-[12px] left-0 flex h-[96px] items-center justify-center rounded-full bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none"
            initial={false}
            animate={{
              x: slots.stop.x,
              width: slots.stop.width,
              opacity: mode === "paused" ? 1 : 0,
            }}
            transition={transition}
            whileTap={reduced ? undefined : { scale: 0.9 }}
          >
            <TimerIcon kind="stop" />
          </motion.button>
        </div>
      </div>
    </div>
  )
}

export function GlassTimerButtonLab() {
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center bg-muted px-5">
      <GlassTimerButton
        className="pointer-events-auto"
        transitionName="lab-glass-timer-button"
      />
    </div>
  )
}
