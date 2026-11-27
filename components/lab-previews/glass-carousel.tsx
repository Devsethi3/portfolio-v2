"use client"

import {
  animate,
  motion,
  useAnimationFrame,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react"
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react"
import { play } from "cuelume"
import { drawGlassEdge, glassEdgeAmount, glassOrbScale } from "./glass-edge"

const orbs = [
  {
    art: "bg-[url('/glass-orbs.png')] bg-[length:500%_auto] bg-[position:0%_50%]",
    neck: "bg-[position:0%_50%]",
  },
  {
    art: "bg-[url('/glass-orbs.png')] bg-[length:500%_auto] bg-[position:25%_50%]",
    neck: "bg-[position:16.6667%_50%]",
  },
  {
    art: "bg-[url('/glass-orbs.png')] bg-[length:500%_auto] bg-[position:50%_50%]",
    neck: "bg-[position:33.3333%_50%]",
  },
  {
    art: "bg-[url('/glass-orbs.png')] bg-[length:500%_auto] bg-[position:75%_50%]",
    neck: "bg-[position:50%_50%]",
  },
  {
    art: "bg-[url('/glass-orbs.png')] bg-[length:500%_auto] bg-[position:100%_50%]",
    neck: "bg-[position:66.6667%_50%]",
  },
  {
    art: "bg-[url('/glass-orbs-nature.png')] bg-[length:240%_auto] bg-[position:6%_50%]",
    neck: "bg-[position:83.3333%_50%]",
  },
  {
    art: "bg-[url('/glass-orbs-nature.png')] bg-[length:240%_auto] bg-[position:92%_50%]",
    neck: "bg-[position:100%_50%]",
  },
] as const

const orbSize = 82
const orbPitch = 88
const viewportCenter = 130
const initialCenterIndex = 5
const cycleWidth = orbs.length * orbPitch
const startX =
  viewportCenter - orbSize / 2 - (orbs.length + initialCenterIndex) * orbPitch
const driftSpeed = 36
const betweenOrbSpeed = 140
const openingImpulse = 150
const selectCueGap = 50

function wrapX(value: number) {
  return startX + ((((value - startX) % cycleWidth) + cycleWidth) % cycleWidth)
}

function centeredOrbAt(trackX: number) {
  const index = Math.round(
    (viewportCenter - orbSize / 2 - trackX) / orbPitch
  )
  return ((index % orbs.length) + orbs.length) % orbs.length
}

function Orb({
  index,
  x,
  glassReady,
}: {
  index: number
  x: MotionValue<number>
  glassReady: boolean
}) {
  const orb = orbs[index % orbs.length]
  const center = useTransform(
    x,
    (trackX) => trackX + index * orbPitch + orbSize / 2
  )
  const scale = useTransform(center, glassOrbScale)
  const opacity = useTransform(center, (position) =>
    glassReady && glassEdgeAmount(Math.min(position, 260 - position)) > 0
      ? 0
      : 1
  )

  return (
    <span className="relative grid size-[82px] shrink-0 place-items-center">
      <motion.span
        className={`relative size-[82px] ${orb.art}`}
        style={{ scale, opacity }}
      />
    </span>
  )
}

function GlassEdges({
  x,
  onReady,
}: {
  x: MotionValue<number>
  onReady: (ready: boolean) => void
}) {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const surface = canvas.current
    const context = surface?.getContext("2d")
    if (!surface || !context) return
    let disposed = false
    let unsubscribe: (() => void) | undefined
    const ratio = Math.min(window.devicePixelRatio || 1, 3)
    surface.width = Math.round(260 * ratio)
    surface.height = Math.round(108 * ratio)
    context.scale(ratio, ratio)

    const images = ["/glass-orbs.png", "/glass-orbs-nature.png"].map((src) => {
      const image = new Image()
      image.src = src
      return image.decode().then(() => image)
    })

    Promise.all(images)
      .then(([abstract, nature]) => {
        if (disposed) return
        // Match the existing CSS sprite crops exactly, including their padding.
        const textures = orbs.map((_, index) => {
          const texture = document.createElement("canvas")
          texture.width = texture.height = 246
          const paint = texture.getContext("2d")!
          const image = index < 5 ? abstract : nature
          const width = 82 * (index < 5 ? 5 : 2.4)
          const height = (width * image.height) / image.width
          const offset = index < 5 ? index / 4 : index === 5 ? 0.06 : 0.92
          paint.scale(3, 3)
          paint.drawImage(
            image,
            (82 - width) * offset,
            (82 - height) / 2,
            width,
            height
          )
          return texture
        })
        const draw = () => {
          context.clearRect(0, 0, 260, 108)
          for (let index = 0; index < orbs.length * 3; index++) {
            const position = x.get() + index * orbPitch + orbSize / 2
            if (position < -42 || position > 302) continue
            drawGlassEdge(
              context,
              textures[index % orbs.length],
              position,
              ratio
            )
          }
        }
        draw()
        onReady(true)
        unsubscribe = x.on("change", draw)
      })
      .catch(() => {
        // Keep the original artwork visible if a texture cannot be decoded.
      })
    return () => {
      disposed = true
      unsubscribe?.()
    }
  }, [x, onReady])

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-[108px] w-[260px]"
    />
  )
}

function OrbTrack({
  x,
  glassReady,
}: {
  x: MotionValue<number>
  glassReady: boolean
}) {
  return (
    <motion.div className="flex w-max items-center" style={{ x }}>
      {Array.from({ length: orbs.length * 3 }, (_, index) => (
        <span key={index} className="mr-[6px]">
          <Orb index={index} x={x} glassReady={glassReady} />
        </span>
      ))}
    </motion.div>
  )
}

export function GlassCarousel({
  staticPreview = false,
}: {
  staticPreview?: boolean
}) {
  const x = useMotionValue(startX)
  const reducedMotion = useReducedMotion() === true
  const [dragging, setDragging] = useState(false)
  const [glassReady, setGlassReady] = useState(false)
  const pointer = useRef({ active: false, x: 0, time: 0, velocity: 0 })
  const inertia = useRef(0)
  const resumeAt = useRef(0)
  const startedAt = useRef<number | null>(null)
  const keyboardAnimation = useRef<{ stop: () => void } | null>(null)
  const centeredOrb = useRef(initialCenterIndex)
  const previousTrackX = useRef(startX)
  const lastSelectCue = useRef(-Infinity)
  const soundSource = useRef<"pointer" | "keyboard" | null>(null)

  useMotionValueEvent(x, "change", (trackX) => {
    if (staticPreview) return
    let movement = trackX - previousTrackX.current
    previousTrackX.current = trackX
    if (movement > cycleWidth / 2) movement -= cycleWidth
    else if (movement < -cycleWidth / 2) movement += cycleWidth

    const nextOrb = centeredOrbAt(trackX)
    if (nextOrb === centeredOrb.current) return
    centeredOrb.current = nextOrb
    if (!soundSource.current) return

    const now = performance.now()
    if (now - lastSelectCue.current < selectCueGap) return
    lastSelectCue.current = now
    play("select", {
      emphasis: "subtle",
      direction: movement < 0 ? "forward" : "back",
    })
  })

  useAnimationFrame((time, delta) => {
    if (staticPreview) return
    startedAt.current ??= time
    if (pointer.current.active || reducedMotion) return

    const seconds = Math.min(delta, 48) / 1000
    if (Math.abs(inertia.current) > 1) {
      x.set(wrapX(x.get() + inertia.current * seconds))
      inertia.current *= Math.exp(-delta / 380)
      return
    }

    if (inertia.current !== 0 && soundSource.current === "pointer") {
      soundSource.current = null
    }
    inertia.current = 0
    if (time < resumeAt.current) return
    const progress = (((startX - x.get()) % orbPitch) + orbPitch) % orbPitch
    const glide = Math.sin((Math.PI * progress) / orbPitch) ** 2
    const opening =
      openingImpulse * Math.exp(-(time - startedAt.current) / 1000)
    x.set(
      wrapX(
        x.get() - (driftSpeed + betweenOrbSpeed * glide + opening) * seconds
      )
    )
  })

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return
    keyboardAnimation.current?.stop()
    keyboardAnimation.current = null
    soundSource.current = "pointer"
    event.currentTarget.setPointerCapture(event.pointerId)
    pointer.current = {
      active: true,
      x: event.clientX,
      time: event.timeStamp,
      velocity: 0,
    }
    inertia.current = 0
    setDragging(true)
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!pointer.current.active) return

    const distance = event.clientX - pointer.current.x
    const elapsed = Math.max(event.timeStamp - pointer.current.time, 1)
    x.set(wrapX(x.get() + distance))
    pointer.current.velocity =
      pointer.current.velocity * 0.35 + (distance / elapsed) * 1000 * 0.65
    pointer.current.x = event.clientX
    pointer.current.time = event.timeStamp
  }

  function onPointerEnd(event: PointerEvent<HTMLDivElement>) {
    if (!pointer.current.active) return
    const recent = event.timeStamp - pointer.current.time < 90
    inertia.current = recent
      ? Math.max(-360, Math.min(360, pointer.current.velocity))
      : 0
    pointer.current.active = false
    if (
      event.type === "pointercancel" ||
      reducedMotion ||
      Math.abs(inertia.current) <= 1
    ) {
      soundSource.current = null
    }
    resumeAt.current = performance.now() + 280
    setDragging(false)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
    event.preventDefault()
    keyboardAnimation.current?.stop()
    inertia.current = 0
    resumeAt.current = performance.now() + 600
    const direction = event.key === "ArrowLeft" ? -1 : 1
    soundSource.current = "keyboard"
    keyboardAnimation.current = animate(x, x.get() + direction * orbPitch, {
      duration: reducedMotion ? 0 : 0.45,
      ease: [0.22, 1, 0.36, 1],
      onComplete: () => {
        x.set(wrapX(x.get()))
        keyboardAnimation.current = null
        if (soundSource.current === "keyboard") soundSource.current = null
      },
    })
  }

  return (
    <div className="relative isolate h-[432px] w-[274px] overflow-hidden rounded-t-[38px] border border-[color-mix(in_oklab,var(--foreground)_10%,var(--card))] bg-[color-mix(in_oklab,var(--card)_60%,var(--muted))] [mask-image:linear-gradient(to_bottom,#000_0%,#000_79%,rgb(0_0_0_/_96%)_83%,rgb(0_0_0_/_78%)_88%,rgb(0_0_0_/_38%)_94%,transparent_100%)] p-1.5 shadow-[inset_0_1px_1px_var(--card),0_0_0_1px_color-mix(in_oklab,var(--card)_70%,transparent)]">
      <section
        aria-label="Glass image carousel"
        className="relative h-[570px] w-[260px] overflow-hidden rounded-t-[31px] bg-card text-card-foreground shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_9%,transparent),0_1px_0_1px_var(--card)]"
      >
        <span
          aria-hidden="true"
          className="absolute top-[12px] left-1/2 h-[3px] w-[26px] -translate-x-1/2 rounded-full bg-foreground/[0.08] shadow-[inset_0_1px_1px_#0000000a]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-5 top-[22px] z-[1] flex items-center justify-between text-[9px] leading-none font-semibold tracking-[-0.025em] text-card-foreground"
        >
          <span>9:41</span>
          <svg width="40" height="10" viewBox="0 0 40 10" fill="none">
            <path
              d="M1 8V7M3.5 8V5.5M6 8V3.5M8.5 8V1.5"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <path
              d="M15 3.5a5 5 0 0 1 7 0M16.5 5a3 3 0 0 1 4 0M18 6.5a.8.8 0 0 1 1 0"
              stroke="currentColor"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
            <rect
              x="28"
              y="2"
              width="10"
              height="6"
              rx="1.6"
              stroke="currentColor"
              strokeWidth=".8"
            />
            <rect
              x="29.3"
              y="3.3"
              width="7.4"
              height="3.4"
              rx=".6"
              fill="currentColor"
            />
            <path
              d="M39.2 4v2"
              stroke="currentColor"
              strokeWidth=".8"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <header className="absolute top-[100px] left-[20px] flex items-center gap-[5px] text-[10px] leading-none tracking-[-0.03em]">
          <span className="rounded-full bg-secondary px-[5px] py-[3px] text-secondary-foreground">
            COD1
          </span>
          <h2 className="font-medium">Frontier meets reality</h2>
        </header>

        <div
          role="group"
          aria-label="Abstract glass images. Drag horizontally or use the arrow keys to explore."
          tabIndex={0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          onKeyDown={onKeyDown}
          className={`absolute inset-x-0 top-[166px] flex h-[108px] touch-pan-y items-center overflow-hidden outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-ring ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
        >
          <OrbTrack x={x} glassReady={glassReady} />
          <GlassEdges x={x} onReady={setGlassReady} />
        </div>

        <div className="absolute inset-x-[20px] bottom-[180px]">
          <p className="max-w-[218px] text-[9px] leading-[1.23] tracking-[-0.025em]">
            Our team has helped build companies like Meta AI, Nvidia, Cruise,
            Scale, and Cohere.
          </p>
          <p className="mt-[20px] max-w-[216px] text-[9px] leading-[1.23] tracking-[-0.025em] text-muted-foreground/65">
            Help create a powerful new way to understand visual data. We share a
            vision of what AI can do and we&apos;re transforming the way people
            use video for good.
          </p>
        </div>

        <span className="absolute bottom-[33px] left-[20px] rounded-full bg-secondary px-[8px] py-[3px] text-[8px] leading-none text-muted-foreground">
          Trusted by leading Organization
        </span>
      </section>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 left-0 z-[2] h-[86px]"
      >
        <span className="absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent,#000)] backdrop-blur-[0.35px]" />
        <span className="absolute inset-x-0 top-[20%] bottom-0 [mask-image:linear-gradient(to_bottom,transparent,#000)] backdrop-blur-[0.75px]" />
        <span className="absolute inset-x-0 top-[40%] bottom-0 [mask-image:linear-gradient(to_bottom,transparent,#000)] backdrop-blur-[1.5px]" />
        <span className="absolute inset-x-0 top-[60%] bottom-0 [mask-image:linear-gradient(to_bottom,transparent,#000)] backdrop-blur-[3px]" />
        <span className="absolute inset-x-0 top-[78%] bottom-0 [mask-image:linear-gradient(to_bottom,transparent,#000)] backdrop-blur-[6px]" />
      </div>
    </div>
  )
}

export function GlassCarouselPreview() {
  return (
    <div
      aria-hidden="true"
      inert
      className="absolute inset-0 grid place-items-center overflow-hidden bg-muted"
    >
      <div className="relative h-[268px] w-[170px]">
        <div className="absolute top-0 left-1/2 h-[432px] w-[274px] origin-top -translate-x-1/2 scale-[0.62]">
          <GlassCarousel staticPreview />
        </div>
      </div>
    </div>
  )
}
