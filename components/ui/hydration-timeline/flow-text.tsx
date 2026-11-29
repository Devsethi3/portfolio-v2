import { memo, useEffect, useState, type CSSProperties } from "react"

type Layer = { char: string; id: number }

function Glyph({
  char,
  down,
  index,
  duration,
  stagger,
}: {
  char: string
  down: boolean
  index: number
  duration: number
  stagger: number
}) {
  const [layers, setLayers] = useState<Layer[]>([{ char, id: 0 }])
  const current = layers[layers.length - 1]
  if (current.char !== char) {
    // Keep an interrupted entry on screen; CSS retargets it from its current position.
    setLayers([...layers, { char, id: current.id + 1 }])
  }
  useEffect(() => {
    if (!current.id) return
    const timer = setTimeout(() => setLayers([current]), 375)
    return () => clearTimeout(timer)
  }, [current])
  return (
    <span className="relative inline-grid h-[1.18em] shrink-0 overflow-clip leading-[1.18]">
      <span className="invisible col-start-1 row-start-1">{char}</span>
      {layers.map((layer) => {
        const out = layer.id !== current.id
        const position = down
          ? "starting:-translate-y-[64%]"
          : "starting:translate-y-[64%]"
        const exit = down ? "translate-y-[64%]" : "-translate-y-[64%]"
        return (
          <span
            key={layer.id}
            style={
              {
                "--glyph-delay": `${Math.min(index, 5) * stagger}ms`,
                "--glyph-duration": `${duration}ms`,
              } as CSSProperties
            }
            className={`absolute inset-0 text-center transition-[translate,opacity,filter] delay-(--glyph-delay) duration-(--glyph-duration) ease-[cubic-bezier(.22,.67,.2,1)] motion-reduce:delay-0 motion-reduce:duration-[1ms] ${out ? `${exit} opacity-0 blur-[.08em]` : layer.id > 0 ? `${position} starting:opacity-0 starting:blur-[.08em]` : ""}`}
          >
            {layer.char}
          </span>
        )
      })}
    </span>
  )
}

// Align date columns from the right to keep the month still as the day rolls.
export const FlowText = memo(function FlowText({
  text,
  value,
  date = false,
  duration = 215,
  stagger = 26,
}: {
  text: string
  value?: number
  date?: boolean
  duration?: number
  stagger?: number
}) {
  const number = value ?? Number(text.replaceAll(",", ""))
  const [change, setChange] = useState({ number, down: false })
  if (number !== change.number)
    setChange({ number, down: number < change.number })
  const width = date
    ? text === "Today"
      ? "w-[2.85em]"
      : text.length === 6
        ? "w-[3.3em]"
        : "w-[2.7em]"
    : ""
  return (
    <span
      className={`inline-flex justify-center whitespace-pre tabular-nums transition-[width] duration-[310ms] ease-out motion-reduce:transition-none ${width}`}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex">
        {Array.from(text).map((char, index) => (
          <Glyph
            key={text.length - index}
            char={char}
            down={change.down}
            index={index}
            duration={duration}
            stagger={stagger}
          />
        ))}
      </span>
    </span>
  )
})
