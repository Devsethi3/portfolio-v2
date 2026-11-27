import {
  memo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react"
import { FlowText } from "./flow-text"
import { HydrationIcon } from "./icons"
import { dayLabel, today, type Scene } from "./sequence"

type Props = {
  scene: Scene
  onToggle: () => void
  onSelect: (day: number) => void
}
const button = "grid place-items-center rounded-full bg-[#1c1922] text-white"
const focus =
  "cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
const fade =
  "transition-[translate,scale,opacity,filter] duration-[320ms] ease-out motion-reduce:transition-none"

const Marks = memo(function Marks({ min, max }: { min: number; max: number }) {
  return Array.from({ length: max - min + 1 }, (_, i) => {
    const day = min + i
    return (
      <div key={day} className="relative h-full w-[88em] shrink-0">
        <i className="absolute top-[5em] left-0 h-[25em] w-[2em] -translate-x-1/2 rounded-full bg-[#97949b]" />
        {day !== max && (
          <i className="absolute inset-x-[5em] top-[11em] h-[13em] bg-[repeating-linear-gradient(to_right,transparent_0_4em,#5c5862_4em_5em,transparent_5em_9.78em)]" />
        )}
        <span className="absolute top-[3.35em] left-0 -translate-x-1/2 text-[13em] leading-none text-[#d0cdd4]">
          {day > 0 ? day : day + 31}
        </span>
      </div>
    )
  })
})

export function DateDock({ scene, onToggle, onSelect }: Props) {
  const { open, day } = scene
  const min = -1,
    max = today + 5
  const isToday = day === today
  const label = dayLabel(day)
  const drag = useRef<{ x: number; day: number; step: number } | null>(null)
  const [dragDay, setDragDay] = useState<number | null>(null)
  const bounded = (n: number) => Math.max(min, Math.min(max, n))
  const begin = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    const box = e.currentTarget.getBoundingClientRect()
    drag.current = { x: e.clientX, day, step: (box.width * 88) / 388 }
    setDragDay(day)
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const hidden = "pointer-events-none scale-90 opacity-0 blur-[5em]"
  return (
    <>
      <div
        aria-hidden="true"
        className={`absolute right-[32em] bottom-[52em] flex h-[51em] w-[98em] items-center justify-center rounded-full bg-linear-to-b from-white to-[#d4d2d0] text-black ${fade} ${open || !isToday ? hidden : "delay-75"}`}
      >
        <HydrationIcon name="plus" className="size-[21em]" />
      </div>
      <div
        aria-hidden="true"
        className={`absolute bottom-[52em] left-0 flex h-[48em] gap-[11em] transition-[translate,filter,opacity] duration-[420ms] ease-[cubic-bezier(.22,.73,.16,1)] motion-reduce:transition-none ${isToday ? "translate-x-[159em]" : "translate-x-[218em]"} ${open ? "pointer-events-none -translate-y-[2em] opacity-0 blur-[5em]" : ""}`}
      >
        <span className={`${button} size-[47em]`}>
          <HydrationIcon name="profile" className="size-[20.5em]" />
        </span>
        <span className={`${button} size-[47em]`}>
          <HydrationIcon name="book" className="size-[23em]" />
        </span>
      </div>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-label={`${open ? "Close" : "Open"} date picker, ${label}`}
        className={`absolute bottom-[53em] left-1/2 z-10 flex h-[47em] items-center justify-center gap-[9em] rounded-full bg-[#1c1922] text-white transition-[translate,width] duration-[560ms] ease-[linear(0,.14_12%,.42_24%,.67_32%,.83_42%,.94_59%,.98_75%,1)] motion-reduce:transition-none ${focus} ${open ? "-translate-x-1/2 -translate-y-[83em]" : isToday ? "translate-x-[calc(-50%-135em)]" : "translate-x-[calc(-50%-79em)]"} ${isToday ? "w-[116em]" : label.length > 5 ? "w-[120em]" : "w-[109em]"}`}
      >
        <HydrationIcon name="calendar" className="size-[20em] shrink-0" />
        <span className="inline-flex text-[18em] leading-tight font-semibold tracking-[-.01em]">
          <FlowText text={label} value={day} date />
        </span>
      </button>
      {(["past", "future"] as const).map((side) => {
        const past = side === "past"
        const visible = past ? day < today : day > today
        return (
          <button
            key={side}
            type="button"
            disabled={!visible}
            aria-hidden={!visible}
            aria-label="Return to Today"
            onClick={() => onSelect(today)}
            className={`absolute bottom-[54em] size-[43em] transition-[translate,opacity,scale,filter] duration-[480ms] ease-[cubic-bezier(.23,.74,.18,1)] motion-reduce:transition-none ${button} ${focus} ${visible ? "" : hidden} ${open ? "-translate-y-[84em]" : ""} ${past && open ? "left-[377em]" : "left-[34em]"}`}
          >
            <HydrationIcon
              name="arrow"
              className={`size-[22em] ${past ? "" : "rotate-180"}`}
            />
          </button>
        )
      })}
      <div
        role="slider"
        aria-label="Report date"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={day}
        aria-valuetext={label}
        aria-hidden={!open}
        tabIndex={open ? 0 : -1}
        onPointerDown={begin}
        onPointerMove={(e) => {
          if (!drag.current) return
          const position = bounded(
            drag.current.day + (drag.current.x - e.clientX) / drag.current.step
          )
          setDragDay(position)
          const nextDay = Math.round(position)
          if (nextDay !== day) onSelect(nextDay)
        }}
        onLostPointerCapture={() => {
          drag.current = null
          setDragDay(null)
        }}
        onPointerUp={(e) => {
          const start = drag.current
          if (start && Math.abs(start.x - e.clientX) < 4) {
            const r = e.currentTarget.getBoundingClientRect()
            onSelect(
              bounded(
                day +
                  Math.round((e.clientX - r.left - r.width / 2) / start.step)
              )
            )
          }
          drag.current = null
          setDragDay(null)
        }}
        onKeyDown={(e) => {
          const target = {
            ArrowLeft: day - 1,
            ArrowRight: day + 1,
            Home: min,
            End: max,
          }[e.key]
          if (target !== undefined) {
            e.preventDefault()
            onSelect(bounded(target))
          }
          if (e.key === "Escape") {
            e.preventDefault()
            onToggle()
          }
        }}
        className={`absolute inset-x-[33em] bottom-[47em] h-[63em] touch-none overflow-hidden rounded-[4em] focus-visible:outline-2 focus-visible:outline-white ${fade} ${open ? "cursor-ew-resize" : "pointer-events-none translate-y-[32em] opacity-0 blur-[4em]"}`}
      >
        <div
          className="absolute inset-0 mask-[linear-gradient(90deg,transparent,#000_26%,#000_74%,transparent)]"
          aria-hidden="true"
        >
          <div
            style={
              {
                "--track-x": `${(min - (dragDay ?? day)) * 88}em`,
              } as CSSProperties
            }
            className={`absolute top-0 bottom-0 left-1/2 flex translate-x-(--track-x) ${dragDay === null ? "transition-transform duration-[430ms] ease-[cubic-bezier(.2,.8,.23,1.035)] motion-reduce:transition-none" : ""}`}
          >
            <Marks min={min} max={max} />
          </div>
        </div>
        <i
          aria-hidden="true"
          className="absolute top-0 left-1/2 h-[35em] w-[4em] -translate-x-1/2 rounded-full bg-[#f1edf4]"
        />
      </div>
    </>
  )
}
