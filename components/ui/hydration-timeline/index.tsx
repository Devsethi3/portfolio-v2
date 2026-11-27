"use client"

import { useRef, useState } from "react"
import { play } from "cuelume"
import { DateDock } from "./date-dock"
import { ReportPanel } from "./report"
import { HydrationIcon } from "./icons"
import { sfRounded } from "@/lib/fonts/sf-rounded"
import { initialScene, type Scene } from "./sequence"

const device =
  "absolute bottom-[4em] left-1/2 h-[956em] w-[454em] origin-bottom -translate-x-1/2 rounded-[73em] bg-[#030104] shadow-[20em_0_32em_-8em_rgb(41_48_64/0.34)]"
const topFade =
  "mask-[linear-gradient(to_bottom,transparent,#0003_3%,#000b_8%,black_13%)]"

function Phone({
  scene,
  children,
}: {
  scene: Scene
  children?: React.ReactNode
}) {
  return (
    <div className={`${sfRounded.className} ${device}`}>
      <ReportPanel open={scene.open} />
      {children}
      <div
        aria-hidden="true"
        className="absolute bottom-[24em] left-1/2 h-[6em] w-[150em] -translate-x-1/2 rounded-full bg-[#d0cdd1]"
      />
    </div>
  )
}

export function HydrationTimelinePreview() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 grid place-items-center overflow-hidden"
    >
      <div className="[container-type:size] relative aspect-[572/520] h-[95%] max-w-full overflow-hidden">
        <div
          className={`absolute inset-0 text-[min(.174825cqw,.192308cqh)] ${topFade}`}
        >
          <Phone scene={{ ...initialScene, open: true }}>
            <div className="absolute bottom-[136em] left-1/2 flex -translate-x-1/2 items-center gap-[9em] rounded-full bg-[#1c1922] px-[18em] py-[9em] text-white">
              <HydrationIcon name="calendar" className="size-[20em]" />
              <span className="text-[18em] font-semibold tracking-[-.01em]">
                Today
              </span>
            </div>
            <div className="absolute inset-x-[40em] bottom-[84em] h-[14em] bg-[repeating-linear-gradient(to_right,transparent_0_8em,#67636d_8em_9em)] mask-[linear-gradient(90deg,transparent,black,transparent)]" />
            <i className="absolute bottom-[75em] left-1/2 h-[34em] w-[4em] rounded-full bg-white" />
          </Phone>
        </div>
      </div>
    </div>
  )
}

export function HydrationTimeline() {
  const [scene, setScene] = useState(initialScene)
  const sceneRef = useRef(initialScene)
  const lastSelectCue = useRef(0)
  function select(day: number) {
    const previous = sceneRef.current
    if (previous.day === day) return
    const now = performance.now()
    if (now - lastSelectCue.current >= 70) {
      play("select", {
        emphasis: "subtle",
        direction: day > previous.day ? "forward" : "back",
      })
      lastSelectCue.current = now
    }
    const next = { ...previous, day }
    sceneRef.current = next
    setScene(next)
  }
  function toggle() {
    const previous = sceneRef.current
    play("select", {
      emphasis: "subtle",
      direction: previous.open ? "back" : "forward",
    })
    const next = { ...previous, open: !previous.open }
    sceneRef.current = next
    setScene(next)
  }
  return (
    <section
      aria-label="Hydration timeline"
      className="[container-type:inline-size] relative isolate h-[266px] w-[266px] overflow-hidden font-sans select-none"
    >
      <div className={`absolute inset-0 text-[.174825175cqw] ${topFade}`}>
        <Phone scene={scene}>
          <DateDock
            scene={scene}
            onSelect={select}
            onToggle={toggle}
          />
        </Phone>
      </div>
    </section>
  )
}
