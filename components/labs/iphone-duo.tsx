"use client"

import {
  animate,
  cubicBezier,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react"
import { useEffect, useId, useRef, useState, type PointerEvent } from "react"
import { play } from "cuelume"

// Dimensions in the coordinate system of the clean, front-on reference shot.
const PAGE = 151
const HALF_HEIGHT = 106
const STAGE_WIDTH = 350
const STAGE_HEIGHT = 358
const CENTER_Y = STAGE_HEIGHT / 2
const PERSPECTIVE = 595
const DURATION = 2.02
const foldEase = cubicBezier(0.37, 0, 0.63, 1)
const blurStops = [2.5, 6, 13]
const maxTextureBlur = blurStops[blurStops.length - 1]

function projection(progress: number) {
  const angle = progress * Math.PI
  const depth = Math.sin(angle)
  const direction = Math.cos(angle)
  const scale = PERSPECTIVE / (PERSPECTIVE - PAGE * depth)
  const tip = PAGE * direction * scale

  // The virtual camera pans by half a leaf width while the hinge turns.
  const hinge = STAGE_WIDTH / 2 - (PAGE / 2) * (1 - progress)
  return { depth, direction, tip, hinge, scale }
}

// Trace the three exposed sides, leaving the hinge out of the outline.
function leafEdge(
  { depth, direction }: ReturnType<typeof projection>,
  inset: number,
  vertical = 1
) {
  const point = (u: number, v: number) => {
    const scale = PERSPECTIVE / (PERSPECTIVE - u * depth)
    return `${u * direction * scale},${v * scale * vertical}`
  }
  const edge = PAGE - inset
  const height = HALF_HEIGHT - inset
  const radius = 19 - inset
  const control = radius * (1 - 0.552285)
  return [
    `L${point(edge - radius, -height)}`,
    `C${point(edge - control, -height)} ${point(edge, -height + control)} ${point(edge, -height + radius)}`,
    `L${point(edge, height - radius)}`,
    `C${point(edge, height - control)} ${point(edge - control, height)} ${point(edge - radius, height)}`,
  ].join(" ")
}

const stationary = projection(0)
const bezel = 3.5

function contours(pose: ReturnType<typeof projection>, inset: number) {
  const height = HALF_HEIGHT - inset
  const spine = inset * Math.max(0, pose.direction) ** 2
  const top = `M${spine},${-height}`
  const bottom = `L${spine},${height}`
  const moving = `${top} ${leafEdge(pose, inset)} ${bottom}`

  // On opposite sides, trace one uninterrupted perimeter through the hinge.
  // On the same side, the two overlapping subpaths form a single filled area.
  const whole =
    pose.direction < 0
      ? `${moving} ${leafEdge(stationary, inset, -1)} Z`
      : `${moving} Z ${top} ${leafEdge(stationary, inset)} ${bottom} Z`
  return { whole, moving: `${moving} Z` }
}

export function IphoneDuo() {
  const id = useId()
  const surface = useRef<SVGSVGElement>(null)
  const playback = useRef<ReturnType<typeof animate<number>> | null>(null)
  const gesture = useRef<{
    x: number
    y: number
    start: number
    travel: number
    dragged: boolean
  } | null>(null)
  const ignoreClick = useRef(false)
  const [open, setOpen] = useState(false)
  const reduceMotion = useReducedMotion()
  const time = useMotionValue(0)
  const progress = useTransform(time, foldEase)
  const pose = useTransform(progress, projection)
  const cameraX = useTransform(pose, ({ hinge }) => hinge)
  const shell = useTransform(pose, (value) => contours(value, 0))
  const frame = useTransform(shell, (value) => value.whole)
  const glass = useTransform(pose, (value) => contours(value, bezel))
  const screen = useTransform(glass, (value) => value.whole)
  const movingGlass = useTransform(glass, (value) => value.moving)
  // The rear display sits behind the raised bezel wherever the leaves overlap.
  // Its projected outer and inner contours bound the visible metal at this angle.
  const frontBezel = useTransform(() => {
    const { direction } = pose.get()
    if (direction <= 0 || direction === 1) return ""
    return `${shell.get().moving} ${glass.get().moving}`
  })
  // Defocus grows with lift and distance from the hinge. As the leaf turns
  // edge-on, its projected width contracts and the widgets come back into focus.
  const focusRange = useTransform(
    pose,
    ({ direction, scale, depth }) =>
      (Math.sign(direction) * PAGE * scale * maxTextureBlur) /
      Math.max(0.001, 18.5 * depth)
  )
  const blurDisplay = useTransform(progress, (p) =>
    p > 0 && p < 1 ? "inline" : "none"
  )
  const hitLeft = useTransform(
    pose,
    ({ hinge, tip }) => `${((hinge + Math.min(0, tip)) / STAGE_WIDTH) * 100}%`
  )
  const hitWidth = useTransform(
    pose,
    ({ tip }) =>
      `${((Math.max(PAGE, tip) - Math.min(0, tip)) / STAGE_WIDTH) * 100}%`
  )
  const hitTop = useTransform(
    pose,
    ({ scale }) => `${((CENTER_Y - HALF_HEIGHT * scale) / STAGE_HEIGHT) * 100}%`
  )
  const hitHeight = useTransform(
    pose,
    ({ scale }) => `${((2 * HALF_HEIGHT * scale) / STAGE_HEIGHT) * 100}%`
  )

  useEffect(() => () => playback.current?.stop(), [])

  function settle(expand: boolean) {
    playback.current?.stop()
    play("toggle", {
      emphasis: "subtle",
      direction: expand ? "forward" : "back",
    })
    setOpen(expand)
    const end = Number(expand)
    if (reduceMotion) {
      time.set(end)
      return
    }
    // Scrubbing and reversing reuse the current frame of the same camera move.
    playback.current = animate(time, end, {
      duration: Math.abs(end - time.get()) * DURATION,
      ease: "linear",
    })
  }

  function pointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0 || !surface.current) return
    ignoreClick.current = false
    gesture.current = {
      x: event.clientX,
      y: event.clientY,
      start: time.get(),
      travel:
        (surface.current.getBoundingClientRect().width * PAGE) / STAGE_WIDTH,
      dragged: false,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function pointerMove(event: PointerEvent<HTMLButtonElement>) {
    const drag = gesture.current
    if (!drag || !event.isPrimary) return
    const dx = drag.x - event.clientX
    if (!drag.dragged) {
      if (Math.abs(dx) < 5 || Math.abs(dx) < Math.abs(event.clientY - drag.y))
        return
      playback.current?.stop()
      drag.start = time.get()
      drag.dragged = true
      ignoreClick.current = true
    }
    time.set(Math.max(0, Math.min(1, drag.start + dx / drag.travel)))
  }

  function pointerEnd(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary) return
    const drag = gesture.current
    gesture.current = null
    if (drag?.dragged) settle(time.get() >= 0.5)
  }

  return (
    <div className="[container-type:size] absolute inset-0 grid place-items-center overflow-hidden bg-muted">
      <div className="relative aspect-[350/358] w-[min(100cqw,calc(100cqh*350/358))] select-none">
        <svg
          ref={surface}
          aria-hidden="true"
          viewBox="0 0 350 358"
          className="block size-full"
        >
          <defs>
            {/* Only the defocused layers use a low-resolution texture atlas. */}
            <image
              id={`${id}-atlas`}
              href="/iphone-duo/blur.webp"
              width="350"
              height="900"
            />
            {blurStops.map((radius, i) => (
              <svg
                key={radius}
                id={`${id}-blur-${i}`}
                x="-175"
                y="-150"
                width="350"
                height="300"
                viewBox={`0 ${300 * i} 350 300`}
                overflow="hidden"
              >
                <use href={`#${id}-atlas`} />
              </svg>
            ))}
            <clipPath id={`${id}-screen`}>
              <motion.path d={screen} />
            </clipPath>
            <clipPath id={`${id}-glass`}>
              <motion.path d={movingGlass} />
            </clipPath>
            {blurStops.map((radius, i) => (
              <g key={radius}>
                <motion.linearGradient
                  id={`${id}-focus-${i}`}
                  gradientUnits="userSpaceOnUse"
                  x1={0}
                  x2={focusRange}
                  y1={0}
                  y2={0}
                >
                  <stop
                    offset={(blurStops[i - 1] ?? 0) / maxTextureBlur}
                    stopColor="white"
                    stopOpacity={0}
                  />
                  <stop offset={radius / maxTextureBlur} stopColor="white" />
                </motion.linearGradient>
                <mask
                  id={`${id}-mask-${i}`}
                  maskUnits="userSpaceOnUse"
                  x="-175"
                  y="-150"
                  width="350"
                  height="300"
                >
                  <rect
                    x="-175"
                    y="-150"
                    width="350"
                    height="300"
                    fill={`url(#${id}-focus-${i})`}
                  />
                </mask>
              </g>
            ))}
          </defs>
          <motion.g style={{ x: cameraX, y: CENTER_Y }}>
            <motion.path d={frame} fill="#302f32" />
            <g clipPath={`url(#${id}-screen)`}>
              <rect x="-175" y="-150" width="350" height="300" fill="black" />
              {/* Screen artwork adapted from Bigloong's iPhone Duo demo:
                  https://my.spline.design/hanastarterfile-Dxan9aYunX7kDfegqgsZz9A4-orN/ */}
              <image
                href="/iphone-duo/screen.webp"
                x={bezel - PAGE}
                y={bezel - HALF_HEIGHT}
                width={2 * (PAGE - bezel)}
                height={2 * (HALF_HEIGHT - bezel)}
                preserveAspectRatio="none"
              />
              <motion.g
                clipPath={`url(#${id}-glass)`}
                style={{ display: blurDisplay }}
              >
                {blurStops.map((radius, i) => (
                  <use
                    key={radius}
                    href={`#${id}-blur-${i}`}
                    mask={`url(#${id}-mask-${i})`}
                  />
                ))}
              </motion.g>
              <motion.path d={frontBezel} fill="#302f32" fillRule="evenodd" />
            </g>
          </motion.g>
        </svg>
        <motion.button
          type="button"
          aria-label="iPhone Duo unfolded"
          aria-pressed={open}
          aria-describedby={`${id}-instructions`}
          className="absolute cursor-pointer touch-pan-y rounded-xl bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#56665a] active:cursor-grabbing"
          style={{
            left: hitLeft,
            width: hitWidth,
            top: hitTop,
            height: hitHeight,
          }}
          onPointerDown={pointerDown}
          onPointerMove={pointerMove}
          onPointerUp={pointerEnd}
          onPointerCancel={pointerEnd}
          onLostPointerCapture={pointerEnd}
          onClick={(event) => {
            if (event.detail === 0 || !ignoreClick.current) settle(!open)
            ignoreClick.current = false
          }}
        />
        <span id={`${id}-instructions`} className="sr-only">
          Press to open or close. Drag left to unfold or right to fold.
        </span>
      </div>
    </div>
  )
}
