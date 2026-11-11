"use client"

import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Zap } from "lucide-react"
import {
  useState,
  type ChangeEvent,
  type CSSProperties,
  type KeyboardEvent,
} from "react"

const digitSpring = {
  type: "spring",
  stiffness: 320,
  damping: 28,
  mass: 0.72,
} as const
const onesDigitSpring = {
  type: "spring",
  stiffness: 650,
  damping: 42,
  mass: 0.55,
} as const
const trackSpring = {
  type: "spring",
  stiffness: 500,
  damping: 38,
  mass: 0.65,
} as const
const colorStops = [
  { at: 20, color: "var(--battery-low)" },
  { at: 40, color: "var(--battery-yellow)" },
  { at: 58, color: "var(--battery-orange)" },
  { at: 75, color: "var(--battery-high)" },
  { at: 100, color: "var(--battery-high)" },
]
const sliderStep = 3

type BatterySliderProps = {
  defaultValue?: number
  minutesAtFull?: number
  onValueChange?: (value: number) => void
}

function clamp(value: number) {
  if (!Number.isFinite(value)) return 10
  if (value >= 100) return 100
  return Math.min(100, Math.max(0, Math.round(value / sliderStep) * sliderStep))
}

function estimatedMinutes(value: number, minutesAtFull: number) {
  const fullMinutes = Number.isFinite(minutesAtFull)
    ? Math.max(0, minutesAtFull)
    : 150
  return Math.round((value / 100) * fullMinutes)
}

function batteryColor(value: number) {
  const upper =
    colorStops.find((stop) => value <= stop.at) ??
    colorStops[colorStops.length - 1]
  const lower = colorStops[colorStops.indexOf(upper) - 1]
  if (!lower) return upper.color
  const progress = ((value - lower.at) / (upper.at - lower.at)) * 100
  return `color-mix(in oklab, ${lower.color} ${100 - progress}%, ${upper.color})`
}

function RollingDigit({
  digit,
  direction,
  reduced,
  isOnes,
}: {
  digit: number
  direction: number
  reduced: boolean
  isOnes: boolean
}) {
  return (
    <span className="relative block h-[1.05em] w-[0.62em] shrink-0 overflow-hidden leading-none">
      <AnimatePresence initial={false} custom={direction}>
        <motion.span
          key={digit}
          custom={direction}
          initial={reduced ? false : "enter"}
          animate="center"
          exit="exit"
          variants={{
            enter: (travel: number) => ({
              y:
                travel > 0
                  ? isOnes
                    ? "65%"
                    : "100%"
                  : isOnes
                    ? "-65%"
                    : "-100%",
              opacity: isOnes ? 0.65 : 0,
            }),
            center: { y: "0%", opacity: 1 },
            exit: (travel: number) => ({
              y:
                travel > 0
                  ? isOnes
                    ? "-65%"
                    : "-100%"
                  : isOnes
                    ? "65%"
                    : "100%",
              opacity: 0,
            }),
          }}
          transition={
            reduced
              ? { duration: 0 }
              : {
                  y: isOnes ? onesDigitSpring : digitSpring,
                  opacity: { duration: isOnes ? 0.06 : 0.14 },
                }
          }
          className="absolute inset-0 grid place-items-center"
        >
          {digit}
        </motion.span>
      </AnimatePresence>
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
  const digits = String(value).split("")

  return (
    <span
      className="inline-flex h-[1.05em] items-center overflow-hidden tabular-nums"
      aria-hidden="true"
    >
      <AnimatePresence initial={false}>
        {digits.map((digit, index) => {
          const place = digits.length - index - 1
          return (
            <motion.span
              key={place}
              className="block shrink-0 overflow-hidden"
              initial={reduced ? false : { width: 0, opacity: 0 }}
              animate={{ width: "0.62em", opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={reduced ? { duration: 0 } : digitSpring}
            >
              <RollingDigit
                digit={Number(digit)}
                direction={direction}
                reduced={reduced}
                isOnes={place === 0}
              />
            </motion.span>
          )
        })}
      </AnimatePresence>
    </span>
  )
}

export function BatterySlider({
  defaultValue = 10,
  minutesAtFull = 150,
  onValueChange,
}: BatterySliderProps) {
  const [selection, setSelection] = useState({
    value: clamp(defaultValue),
    direction: 1,
  })
  const { value, direction } = selection
  const reduced = useReducedMotion() === true
  const minutes = estimatedMinutes(value, minutesAtFull)
  const color = batteryColor(value)
  const style = { "--battery-color": color } as CSSProperties
  const transition = reduced ? { duration: 0 } : trackSpring
  // Fade the glow before the thumb reaches the end of the track.
  const glowOpacity = Math.max(0, Math.min(0.8, ((90 - value) / 14) * 0.8))

  function update(next: number) {
    const target = clamp(next)
    if (target === value) return
    setSelection((current) => ({
      value: target,
      direction: target > current.value ? 1 : -1,
    }))
    onValueChange?.(target)
  }

  function handleRangeChange(event: ChangeEvent<HTMLInputElement>) {
    const target = clamp(Number(event.currentTarget.value))
    if (target === value) {
      event.currentTarget.value = String(value)
      return
    }
    update(target)
  }

  function handleRangeKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const direction =
      event.key === "ArrowRight" || event.key === "ArrowUp"
        ? 1
        : event.key === "ArrowLeft" || event.key === "ArrowDown"
          ? -1
          : 0
    if (!direction) return

    event.preventDefault()
    update(value === 100 && direction < 0 ? 99 : value + direction * sliderStep)
  }

  return (
    <div
      className="w-[min(610px,100%)] rounded-[84px] border bg-card p-[clamp(9px,2.4vw,16px)] font-sans shadow-sm"
      style={style}
    >
      <div className="flex h-[124px] items-center gap-[34px] rounded-full bg-[var(--battery-surface)] px-[clamp(32px,8vw,50px)] max-[480px]:h-[104px]">
        <div className="relative flex h-[64px] min-w-0 flex-1 items-center has-[:focus-visible]:rounded-full has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-[3px] has-[:focus-visible]:outline-ring">
          <div className="pointer-events-none absolute inset-x-0 h-[12px] rounded-full bg-[var(--battery-track)] shadow-[inset_0_1px_2px_color-mix(in_oklab,var(--battery-surface)_45%,transparent)]" />
          <motion.div
            className="pointer-events-none absolute left-0 h-[12px] rounded-full bg-[var(--battery-color)]"
            initial={false}
            animate={{ width: `${value}%` }}
            transition={transition}
          />
          <div className="pointer-events-none absolute inset-x-0 top-1/2 h-[88px] -translate-y-1/2 overflow-hidden">
            <motion.div
              className="absolute top-1/2 h-[46px] w-[66px] translate-x-[15px] -translate-y-1/2 bg-[radial-gradient(ellipse_at_28%_50%,color-mix(in_oklab,var(--battery-color)_65%,transparent),transparent_72%)] blur-[8px]"
              initial={false}
              animate={{ left: `${value}%`, opacity: glowOpacity }}
              transition={
                reduced
                  ? { duration: 0 }
                  : { left: trackSpring, opacity: { duration: 0.12 } }
              }
            />
          </div>
          <motion.div
            className="pointer-events-none absolute z-10 flex h-[32px] min-w-[56px] -translate-x-1/2 items-center justify-center overflow-hidden rounded-full bg-[var(--battery-color)] px-[7px] text-[20px] font-semibold tracking-[-0.04em] text-[var(--battery-ink)] shadow-[0_0_0_1px_color-mix(in_oklab,var(--battery-ink)_18%,transparent),inset_0_1px_1px_color-mix(in_oklab,var(--battery-ink)_60%,transparent)] before:absolute before:inset-x-[4px] before:top-px before:h-px before:rounded-full before:bg-[color-mix(in_oklab,var(--battery-ink)_65%,transparent)] before:content-['']"
            initial={false}
            animate={{ left: `${value}%` }}
            transition={transition}
          >
            <Zap
              aria-hidden="true"
              size={19}
              strokeWidth={1.5}
              fill="currentColor"
              className="shrink-0"
            />
            <RollingNumber
              value={value}
              direction={direction}
              reduced={reduced}
            />
          </motion.div>
          <input
            type="range"
            min={0}
            max={100}
            step="any"
            value={value}
            onChange={handleRangeChange}
            onKeyDown={handleRangeKeyDown}
            aria-label="Battery percentage"
            aria-valuetext={`${value} percent, approximately ${minutes} minutes remaining`}
            className="absolute inset-0 z-20 h-full w-full cursor-pointer appearance-none bg-transparent opacity-0 [&::-moz-range-thumb]:h-[32px] [&::-moz-range-thumb]:w-px [&::-moz-range-thumb]:border-0 [&::-webkit-slider-thumb]:h-[32px] [&::-webkit-slider-thumb]:w-px [&::-webkit-slider-thumb]:appearance-none"
          />
        </div>
        <span className="inline-flex w-[76px] shrink-0 items-center justify-end text-[21px] font-medium tracking-[-0.04em] text-[var(--battery-color)] tabular-nums max-[480px]:w-[64px] max-[480px]:text-[18px]">
          <span aria-hidden="true" className="inline-flex items-center">
            ~
            <RollingNumber
              value={minutes}
              direction={direction}
              reduced={reduced}
            />
            m
          </span>
        </span>
      </div>
    </div>
  )
}

/** The gallery uses a static preview so it adds no input handlers or animation work. */
export function BatterySliderPreview() {
  const value = 10
  const style = { "--battery-color": batteryColor(value) } as CSSProperties

  return (
    <div
      className="absolute inset-0 grid place-items-center overflow-hidden bg-muted"
      aria-hidden="true"
    >
      <div
        className="w-[82%] rounded-[42px] p-[1px] font-sans shadow-[0_12px_30px_color-mix(in_oklab,var(--foreground)_8%,transparent)]"
        style={style}
      >
        <div className="flex h-[54px] items-center gap-[19px] rounded-full bg-[var(--battery-surface)] px-[22px]">
          <div className="relative h-[8px] min-w-0 flex-1 rounded-full bg-[var(--battery-track)]">
            <div className="absolute inset-y-0 left-0 w-[10%] rounded-full bg-[var(--battery-color)]" />
            <span className="pointer-events-none absolute top-1/2 left-[10%] h-[34px] w-[48px] translate-x-[10px] -translate-y-1/2 bg-[radial-gradient(ellipse_at_28%_50%,color-mix(in_oklab,var(--battery-color)_65%,transparent),transparent_72%)] opacity-80 blur-[5px]" />
            <span className="absolute top-1/2 left-[10%] flex h-[26px] min-w-[45px] -translate-x-1/2 -translate-y-1/2 items-center justify-center overflow-hidden rounded-full bg-[var(--battery-color)] px-[5px] text-[14px] font-semibold text-[var(--battery-ink)] shadow-[0_0_0_1px_color-mix(in_oklab,var(--battery-ink)_18%,transparent),inset_0_1px_1px_color-mix(in_oklab,var(--battery-ink)_60%,transparent)]">
              <Zap size={14} strokeWidth={1.5} fill="currentColor" />
              10
            </span>
          </div>
          <span className="w-[39px] shrink-0 text-right text-[14px] font-medium text-[var(--battery-color)]">
            ~15m
          </span>
        </div>
      </div>
    </div>
  )
}
