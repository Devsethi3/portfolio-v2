"use client"

import { useEffect, useState } from "react"
import { FlowText } from "@/components/ui/hydration-timeline/flow-text"

const formatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
})

type ClockValue = {
  text: string
  tick: number
}

function getClockValue(): ClockValue {
  const now = new Date()
  return {
    text: formatter.format(now),
    tick: Math.floor(now.getTime() / 1000),
  }
}

export function IstClock() {
  const [clock, setClock] = useState<ClockValue | null>(null)

  useEffect(() => {
    let interval: number | undefined
    const update = () => setClock(getClockValue())

    update()
    const timeout = window.setTimeout(() => {
      update()
      interval = window.setInterval(update, 1000)
    }, 1000 - (Date.now() % 1000))

    return () => {
      window.clearTimeout(timeout)
      if (interval !== undefined) window.clearInterval(interval)
    }
  }, [])

  const text = clock?.text ?? "00:00:00"

  return (
    <time
      aria-label={`Current time in India: ${clock?.text ?? "loading"}`}
      dateTime={clock ? `${clock.text}+05:30` : undefined}
      title="India Standard Time"
      className="font-mono text-xs leading-none text-muted-foreground/75"
    >
      <span
        className={`transition-opacity duration-200 ${clock ? "opacity-100" : "opacity-0"}`}
      >
        <FlowText
          text={text}
          value={clock?.tick ?? 0}
          duration={280}
          stagger={18}
        />
      </span>
    </time>
  )
}
