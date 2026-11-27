"use client"

import { CalendarCheck, CreditCard, UserRoundPlus } from "lucide-react"
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react"
import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import { play } from "cuelume"
import { mountGrowthField } from "./growth-field"

const raised =
  "rounded-[10px] bg-white shadow-[0_0_1.76px_#00000014,0_1px_1.76px_#191c210f,0_0_0_1px_#191c210a]"

const metrics = {
  members: {
    label: "New members",
    icon: UserRoundPlus,
    total: 1234,
    delta: 12,
    factor: 1,
  },
  revenue: {
    label: "Revenue",
    icon: CreditCard,
    total: 24680,
    delta: 9,
    factor: 20,
  },
  checkins: {
    label: "Check-ins",
    icon: CalendarCheck,
    total: 3702,
    delta: -3,
    factor: 3,
  },
}
type Metric = keyof typeof metrics
const defaultMetrics: readonly Metric[] = ["members"]
const ranges = [7, 14, 30, 90] as const
const fractions = [1, 0.66, 0.33, 0]
const anchor = Date.UTC(2026, 10, 7)
const date = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
})
const chase = { stiffness: 650, damping: 42, mass: 0.5 }
const format = (value: number) =>
  "+" + Math.round(value).toLocaleString("en-US")

function Total({ value, reduced }: { value: number; reduced: boolean }) {
  const node = useRef<HTMLSpanElement>(null)
  const [initial] = useState(value)
  const spring = useSpring(value, { stiffness: 190, damping: 27, mass: 0.7 })
  useMotionValueEvent(spring, "change", (n) => {
    if (node.current) node.current.textContent = format(n)
  })
  useLayoutEffect(() => {
    if (reduced) spring.jump(value)
    else spring.set(value)
  }, [spring, value, reduced])
  return (
    <span
      className="text-[clamp(21px,2.9vw,27px)] leading-[1.2] font-semibold tracking-[-0.015em]"
      ref={node}
    >
      {format(initial)}
    </span>
  )
}

export function MembersGrowth({
  tabs = defaultMetrics,
}: {
  tabs?: readonly Metric[]
}) {
  const choices = tabs.length ? tabs : defaultMetrics
  const [selected, setSelected] = useState<Metric>(choices[0])
  const metric = metrics[choices.includes(selected) ? selected : choices[0]]
  const [days, setDays] = useState<number>(30)
  const [index, setIndex] = useState<number | null>(null)
  const reduced = !!useReducedMotion()
  const pill = useId()
  const values = useMemo(
    () =>
      Array.from({ length: days }, (_, i) => {
        const base = 9 + (i / (days - 1)) * 23
        const wave = 6 * Math.sin(i * 0.7 + 1) + 3 * Math.sin(i * 1.9)
        return metric.factor * Math.max(3, Math.round(base + wave))
      }),
    [days, metric.factor]
  )
  const dayLabel = (i: number) =>
    date.format(anchor - (days - 1 - i) * 86400000)
  const max = Math.max(...values)
  const canvas = useRef<HTMLCanvasElement>(null)
  const axis = useRef<HTMLDivElement>(null)
  const engine = useRef<ReturnType<typeof mountGrowthField>>(undefined)
  const latest = useRef(values)
  useLayoutEffect(() => {
    latest.current = values
    engine.current?.update(values)
  }, [values])
  useEffect(() => {
    if (!canvas.current || !axis.current) return
    engine.current = mountGrowthField(
      canvas.current,
      axis.current,
      latest.current,
      reduced
    )
    return () => {
      engine.current?.dispose()
      engine.current = undefined
    }
  }, [reduced])

  const active = Math.min(index ?? 0, days - 1)
  const x = useSpring(0, chase)
  const y = useSpring(100, chase)
  const left = useTransform(x, (n) => n + "%")
  const top = useTransform(y, (n) => n + "%")
  const tipLeft = useTransform(
    x,
    (n) => `clamp(37px, ${n}%, calc(100% - 37px))`
  )
  const tracking = useRef(false)
  useLayoutEffect(() => {
    if (index !== null) {
      const tx = (active / (days - 1)) * 100
      const ty = 100 - (84 * values[active]) / max
      if (reduced || !tracking.current) {
        x.jump(tx)
        y.jump(ty)
      } else {
        x.set(tx)
        y.set(ty)
      }
    }
    tracking.current = index !== null
  }, [index, active, days, values, max, x, y, reduced])

  return (
    <section
      aria-label="Growth chart"
      data-growth-chart
      className="absolute inset-0 grid place-items-center p-[clamp(8px,2vw,18px)] text-[#171717] tabular-nums scheme-light [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 [&_:focus-visible]:outline-[#2563eb]"
    >
      <div className="w-full max-w-[500px] min-w-0">
        <div className="grid gap-1.5 rounded-[14px] p-1.5">
          {/* <div className="flex gap-1.5">
            {choices.map((key) => {
              const item = metrics[key]
              return (
                <button
                  type="button"
                  key={key}
                  className={`${raised} flex min-w-0 flex-1 cursor-pointer flex-wrap items-baseline gap-x-2 gap-y-[3px] px-3.5 py-2.5 text-left`}
                  aria-pressed={item === metric}
                  onClick={() => {
                    setSelected(key)
                    setIndex(null)
                  }}
                >
                  <span className="flex w-full items-center gap-1.5 text-[12.5px] font-medium tracking-[-0.006em] [&_svg]:text-[#8a90a0]">
                    <item.icon size={13} aria-hidden />
                    {item.label}
                  </span>
                  <Total
                    value={
                      item === metric && index !== null
                        ? values[active]
                        : item.total
                    }
                    reduced={reduced}
                  />
                  <span
                    className="text-xs font-medium text-[#2563eb] data-[negative=true]:text-[#6b7280]"
                    data-negative={item.delta < 0}
                  >
                    {item.delta < 0 ? "↓" : "↑"} {Math.abs(item.delta)}%
                  </span>
                </button>
              )
            })}
          </div> */}
          <div className={`${raised} grid grid-cols-[30px_minmax(0,1fr)] p-4`}>
            <div
              ref={axis}
              className="relative h-[clamp(160px,22vh,194px)] [&>span]:absolute [&>span]:right-[7px] [&>span]:translate-y-1/2 [&>span]:text-[10px] [&>span]:font-normal [&>span]:text-[#9aa0a6]"
              aria-hidden
            >
              {fractions.map((f) => (
                <span key={f} style={{ bottom: f * 84 + "%" }}>
                  {Math.round(max * f).toLocaleString("en-US")}
                </span>
              ))}
            </div>
            <div
              className="relative h-[clamp(160px,22vh,194px)] cursor-crosshair touch-pan-y"
              role="slider"
              aria-label={metric.label + " by day"}
              aria-valuemin={1}
              aria-valuemax={days}
              aria-valuenow={active + 1}
              aria-valuetext={dayLabel(active) + ", " + values[active]}
              tabIndex={0}
              onFocus={() => setIndex((i) => i ?? 0)}
              onBlur={() => setIndex(null)}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId)
                play("select", { emphasis: "subtle" })
                scrub(e)
              }}
              onPointerMove={scrub}
              onPointerUp={(e) => {
                if (e.pointerType !== "mouse") setIndex(null)
              }}
              onPointerCancel={() => setIndex(null)}
              onPointerLeave={() => setIndex(null)}
              onKeyDown={(e) => {
                const next = {
                  ArrowLeft: active - 1,
                  ArrowRight: active + 1,
                  Home: 0,
                  End: days - 1,
                }[e.key]
                if (next !== undefined) {
                  e.preventDefault()
                  const bounded = Math.max(0, Math.min(days - 1, next))
                  if (bounded !== active) {
                    play("select", {
                      emphasis: "subtle",
                      direction: bounded > active ? "forward" : "back",
                    })
                    setIndex(bounded)
                  }
                }
              }}
            >
              <div className="blur-0 pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(-45deg,rgba(79,96,132,0.04)_0_1px,transparent_1px_7px)] opacity-100 [clip-path:inset(0)] motion-safe:transition-[clip-path,filter,opacity] motion-safe:duration-500 motion-safe:ease-[cubic-bezier(.19,1,.22,1)] motion-safe:starting:opacity-0 motion-safe:starting:blur-[9px] motion-safe:starting:[clip-path:inset(0_100%_0_0)]">
                {fractions.map((f) => (
                  <i
                    className="absolute inset-x-0 border-t border-dashed border-[rgba(120,130,150,.18)] last-of-type:z-1 last-of-type:border-t-[1.5px] last-of-type:border-solid last-of-type:border-[#e7e9ee]"
                    key={f}
                    style={{ bottom: f * 84 + "%" }}
                  />
                ))}
                <canvas
                  className="absolute inset-0 size-full"
                  ref={canvas}
                  aria-hidden
                />
              </div>
              <div
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-[170ms] ease-out data-[visible=true]:opacity-100 motion-reduce:transition-none"
                data-visible={index !== null}
                aria-hidden
              >
                <motion.i
                  className="absolute inset-y-0 w-px bg-[#2563eb]/28"
                  style={{ left }}
                />
                <motion.i
                  className="absolute size-[11px] -translate-1/2 rounded-full border-2 border-white bg-[#2563eb] shadow-[0_1px_5px_rgba(15,23,42,.28)]"
                  style={{ left, top }}
                />
                <motion.div
                  className="absolute grid min-w-16 -translate-x-1/2 translate-y-[calc(-100%_-_9px)] rounded-[10px] border border-[#e5e7eb] bg-white px-[11px] py-[7px] leading-[1.35] shadow-[0_6px_20px_-6px_rgba(15,23,42,.22)]"
                  style={{ left: tipLeft, top }}
                >
                  <span className="text-[11px] font-medium text-[#6b7280]">
                    {dayLabel(active)}
                  </span>
                  <strong className="text-sm font-semibold">
                    {values[active].toLocaleString("en-US")}
                  </strong>
                </motion.div>
              </div>
            </div>
            <div className="col-start-2 flex justify-between pt-2 text-[10px] font-normal whitespace-nowrap text-[#5f5f6f]">
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i}>
                  {dayLabel(Math.round((i * (days - 1)) / 4))}
                </span>
              ))}
            </div>
          </div>
        </div>
        {/* <div
          className="mx-auto mt-2.5 flex w-fit rounded-[9px] bg-[#f3f4f6] p-[3px]"
          role="group"
          aria-label="Date range"
        >
          {ranges.map((n) => (
            <button
              type="button"
              key={n}
              className="relative min-w-[39px] cursor-pointer px-2 py-1 text-[11px] font-medium text-[#5f5f6f] aria-pressed:text-[#171717]"
              aria-pressed={n === days}
              aria-label={n + " days"}
              onClick={() => {
                setDays(n)
                setIndex(null)
              }}
            >
              {days === n && (
                <motion.i
                  className={`${raised} absolute inset-0 rounded-md`}
                  layoutId={reduced ? undefined : pill}
                  transition={{ type: "spring", duration: 0.32, bounce: 0.2 }}
                />
              )}
              <span className="relative">{n}D</span>
            </button>
          ))}
        </div> */}
      </div>
    </section>
  )

  function scrub(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    setIndex(
      Math.round(
        Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)) *
          (days - 1)
      )
    )
  }
}
