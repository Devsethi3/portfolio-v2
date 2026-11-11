"use client"

import { useEffect, useId, useRef } from "react"
import { cn } from "@/lib/utils"
import {
  POND_W,
  POND_H,
  PADS,
  FLOWERS,
  PETALS,
  rnd,
  px,
  drawWater,
  drawVines,
  drawMound,
  drawReeds,
  drawPad,
  drawFlower,
  type Ctx,
} from "@/lib/koi-pond/art"
import {
  createFish,
  drawFish,
  reactFish,
  updateFish,
} from "@/lib/koi-pond/fish"

export { POND_W, POND_H } from "@/lib/koi-pond/art"

const SCALE = 4
const TAU = Math.PI * 2
const MAX_RIPPLES = 32
const MAX_DROPS = 48
const CRIMSON_LEAVES = [
  [5, 54],
  [82, 23],
  [120, 32],
  [197, 28],
  [8, 5],
]
const AMBIENT_RIPPLES = [
  [98, 44],
  [79, 97],
  [113, 23],
  [20, 88],
]
type Ripple = {
  x: number
  y: number
  age: number
  life: number
  strength: number
  radius: number
}
type Drop = {
  x: number
  y: number
  vx: number
  vy: number
  z: number
  vz: number
  age: number
}

function layer(width: number, height: number, paint: (g: Ctx) => void) {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext("2d")!
  context.imageSmoothingEnabled = false
  paint(context)
  return canvas
}

function ring(g: Ctx, x: number, y: number, radius: number, alpha: number) {
  g.globalAlpha = alpha
  g.fillStyle = "#79b9bb"
  // A broken, stepped ellipse reads as pixel water rather than a vector circle.
  const count = Math.max(16, Math.ceil(radius * 7))
  let lastX = -Infinity,
    lastY = -Infinity
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * TAU
    if (Math.sin(angle * 3 + radius * 0.2) < -0.78) continue
    const rx = Math.round(Math.cos(angle) * radius)
    const ry = Math.round(Math.sin(angle) * radius * 0.46)
    if (rx === lastX && ry === lastY) continue
    g.fillRect(x + rx, y + ry, 1, 0.65)
    lastX = rx
    lastY = ry
  }
  g.globalAlpha = 1
}

/** A small, self-contained canvas scene. React never renders animation frames. */
export default function PixelKoiPond({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const descriptionId = useId()

  useEffect(() => {
    const canvas = canvasRef.current
    const button = buttonRef.current
    if (!canvas || !button) return
    const g = canvas.getContext("2d", { alpha: false })
    if (!g) return
    g.setTransform(SCALE, 0, 0, SCALE, 0, 0)
    g.imageSmoothingEnabled = false

    const water = layer(POND_W, POND_H, (ctx) => {
      drawWater(ctx)
      drawVines(ctx)
    })
    const grass = layer(POND_W, POND_H, (ctx) => {
      drawMound(ctx)
      drawReeds(ctx)
    })
    const reflections = layer(POND_W, POND_H, (ctx) => {
      for (let i = 0; i < 42; i++) {
        const x = rnd(i, 1, 145) * POND_W
        const y = rnd(i, 2, 145) * POND_H
        for (let j = 0; j < 11 + rnd(i, 3, 145) * 10; j++) {
          px(ctx, x + j, y + Math.sin(j * 0.2 + i) * 2, "#276176")
        }
      }
    })
    const pads = [...PADS]
      .sort((a, b) => a[1] - b[1])
      .map((pad) => {
        const [x, y, rx, ry, tone] = pad
        const flowers = FLOWERS.filter(([fx, fy]) => {
          const nearest = PADS.reduce((a, b) =>
            Math.hypot(fx - a[0], fy - a[1]) < Math.hypot(fx - b[0], fy - b[1])
              ? a
              : b
          )
          return nearest === pad
        })
        const sprite = layer(rx * 2 + 12, ry * 2 + 12, (ctx) => {
          drawPad(ctx, [rx + 6, ry + 6, rx, ry, tone])
          for (const [fx, fy] of flowers)
            drawFlower(ctx, fx - x + rx + 6, fy - y + ry + 6)
        })
        return { x, y, rx, ry, sprite }
      })
    const fish = createFish()
    const ripples: Ripple[] = []
    const drops: Drop[] = []
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let reduced = motion.matches
    let inView = false
    let raf = 0
    let running = false
    let disposed = false
    let last = 0
    let time = 0
    let ambientAt = 3.2
    let ambientIndex = 0
    let lastPointerAt = 0
    let lastClickAt = -Infinity
    let lastPointerX = -100,
      lastPointerY = -100
    let resetTimer = 0

    const addRipple = (x: number, y: number, strength: number, radius = 0) => {
      if (ripples.length >= MAX_RIPPLES) ripples.shift()
      ripples.push({
        x,
        y,
        strength,
        radius,
        age: 0,
        life: 1.7 + strength * 0.7,
      })
    }

    const render = () => {
      g.drawImage(water, 0, 0)
      g.globalAlpha = 0.055 + Math.sin(time * 0.6) * 0.015
      g.drawImage(
        reflections,
        Math.sin(time * 0.23) * 0.6,
        Math.cos(time * 0.3) * 0.3
      )
      g.globalAlpha = 1

      for (let i = 0; i < PETALS.length; i++) {
        const [x, y, length, color] = PETALS[i]
        const dx = Math.sin(time * 0.5 + i * 1.7) * 1.5
        const dy = Math.sin(time * 0.7 + i * 2) * 0.7
        g.save()
        g.translate(x + dx, y + dy)
        for (let j = 0; j < length; j++)
          px(g, j, -Math.floor(j * 0.4), color, 1, 2)
        g.restore()
      }
      // Narrow crimson leaves add the muted drifting accents visible in the clip.
      for (let i = 0; i < 5; i++) {
        const x = CRIMSON_LEAVES[i][0] + Math.sin(time * 0.8 + i) * 1.7
        const y = CRIMSON_LEAVES[i][1] + Math.cos(time * 0.6 + i) * 0.8
        g.fillStyle = i % 2 ? "#76223b" : "#8b1638"
        for (let j = 0; j < 6; j++)
          g.fillRect(
            x + Math.round(Math.sin(j * 0.6 + time * 0.7) * 0.8),
            y + j,
            j < 2 || j > 4 ? 1 : 2,
            1
          )
      }

      for (const koi of fish) drawFish(g, koi)
      for (const ripple of ripples) {
        const progress = ripple.age / ripple.life
        const radius = ripple.radius + ripple.age * 13
        ring(
          g,
          ripple.x,
          ripple.y,
          radius,
          (1 - progress) ** 2 * ripple.strength * 0.6
        )
        if (radius > 4 && ripple.strength > 0.3)
          ring(
            g,
            ripple.x,
            ripple.y,
            radius - 3,
            (1 - progress) ** 2 * ripple.strength * 0.24
          )
      }

      g.drawImage(grass, 0, 0)
      for (let i = 0; i < pads.length; i++) {
        const pad = pads[i]
        let bob = Math.sin(time * 0.65 + i * 2.3) * 0.18
        let drift = Math.sin(time * 0.34 + i) * 0.22
        for (const ripple of ripples) {
          const distance = Math.hypot(
            pad.x - ripple.x,
            (pad.y - ripple.y) * 1.6
          )
          const front = ripple.age * 13 - distance
          if (front > -3 && front < 10) {
            const amount =
              Math.sin(front * 0.55) *
              Math.exp(-Math.abs(front) * 0.2) *
              ripple.strength
            bob += amount * 0.75
            drift += amount * 0.4
          }
        }
        g.drawImage(
          pad.sprite,
          pad.x - pad.rx - 6 + drift,
          pad.y - pad.ry - 6 + bob
        )
      }
      for (const drop of drops) {
        g.globalAlpha = Math.min(0.85, 1 - drop.age)
        g.fillStyle = "#b4dedd"
        g.fillRect(drop.x, drop.y - drop.z, 0.7, 1.2)
        g.globalAlpha *= 0.3
        g.fillRect(drop.x, drop.y - drop.z - 1.2, 0.7, 1)
      }
      g.globalAlpha = 1
    }

    const update = (dt: number) => {
      time += dt
      for (const koi of fish) updateFish(koi, time, dt)
      for (let i = ripples.length - 1; i >= 0; i--) {
        ripples[i].age += dt
        if (ripples[i].age >= ripples[i].life) ripples.splice(i, 1)
      }
      for (let i = drops.length - 1; i >= 0; i--) {
        const drop = drops[i]
        drop.age += dt
        drop.x += drop.vx * dt
        drop.y += drop.vy * dt
        drop.vz -= 55 * dt
        drop.z += drop.vz * dt
        if (drop.z <= 0 || drop.age >= 1) {
          addRipple(drop.x, drop.y, 0.16, 0.6)
          drops.splice(i, 1)
        }
      }
      if (time >= ambientAt) {
        const [x, y] = AMBIENT_RIPPLES[ambientIndex++ % AMBIENT_RIPPLES.length]
        addRipple(x, y, 0.17, 0.4)
        ambientAt = time + 4.6
      }
    }

    const frame = (now: number) => {
      if (!running || disposed) return
      const dt = Math.min(1 / 30, Math.max(0, (now - last) / 1000))
      last = now
      update(dt)
      render()
      raf = requestAnimationFrame(frame)
    }
    const sync = () => {
      const next = inView && !document.hidden && !reduced
      if (next === running) return
      running = next
      if (running) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      } else cancelAnimationFrame(raf)
    }
    const onMotion = () => {
      reduced = motion.matches
      drops.length = ripples.length = 0
      sync()
      render()
    }
    const position = (event: MouseEvent | PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      return {
        x: Math.max(
          0,
          Math.min(POND_W, ((event.clientX - rect.left) * POND_W) / rect.width)
        ),
        y: Math.max(
          0,
          Math.min(POND_H, ((event.clientY - rect.top) * POND_H) / rect.height)
        ),
      }
    }
    const onClick = (event: MouseEvent) => {
      const now = performance.now()
      if (now - lastClickAt < 110) return
      lastClickAt = now
      const { x, y } = event.detail === 0 ? { x: 90, y: 57 } : position(event)
      addRipple(x, y, reduced ? 0.45 : 0.8, reduced ? 5 : 1)
      if (reduced) {
        render()
        window.clearTimeout(resetTimer)
        resetTimer = window.setTimeout(() => {
          ripples.length = 0
          if (!disposed) render()
        }, 550)
        return
      }
      let startled = false
      for (const koi of fish) startled = reactFish(koi, x, y) || startled
      const count = startled ? 7 : 5
      for (let i = 0; i < count; i++) {
        if (drops.length >= MAX_DROPS) drops.shift()
        const angle = (TAU * i) / count + time
        drops.push({
          x,
          y,
          vx: Math.cos(angle) * 7,
          vy: Math.sin(angle) * 3.5,
          z: 0.2,
          vz: 11 + rnd(i, count, Math.floor(time)) * 7,
          age: 0,
        })
      }
      render()
    }
    const onPointerMove = (event: PointerEvent) => {
      if (reduced || !running || event.pointerType !== "mouse") return
      const now = performance.now()
      const { x, y } = position(event)
      if (
        now - lastPointerAt < 160 ||
        Math.hypot(x - lastPointerX, y - lastPointerY) < 7
      )
        return
      lastPointerAt = now
      lastPointerX = x
      lastPointerY = y
      addRipple(x, y, 0.13, 0.5)
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      sync()
    })
    observer.observe(canvas)
    document.addEventListener("visibilitychange", sync)
    motion.addEventListener("change", onMotion)
    button.addEventListener("click", onClick)
    canvas.addEventListener("pointermove", onPointerMove, { passive: true })
    for (const koi of fish) updateFish(koi, 0, 0)
    render()

    return () => {
      disposed = true
      running = false
      cancelAnimationFrame(raf)
      window.clearTimeout(resetTimer)
      observer.disconnect()
      document.removeEventListener("visibilitychange", sync)
      motion.removeEventListener("change", onMotion)
      button.removeEventListener("click", onClick)
      canvas.removeEventListener("pointermove", onPointerMove)
    }
  }, [])

  return (
    <div
      className={cn(
        "relative mx-[-3.7736%] w-[calc(100%+7.5472%)] overflow-hidden rounded-2xl bg-[#021724] [mask-image:url('/canvas-edge-feather.svg')] [mask-mode:alpha] [mask-size:100%_100%] [mask-repeat:no-repeat] [-webkit-mask-image:url('/canvas-edge-feather.svg')] [-webkit-mask-repeat:no-repeat] [-webkit-mask-size:100%_100%]",
        className
      )}
    >
      <button
        ref={buttonRef}
        type="button"
        className="block w-full cursor-pointer touch-manipulation rounded-[inherit] border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-teal-200"
        aria-label="Make ripples in the koi pond"
        aria-describedby={descriptionId}
      >
        <canvas
          ref={canvasRef}
          width={POND_W * SCALE}
          height={POND_H * SCALE}
          className="block h-auto w-full [image-rendering:pixelated]"
          role="img"
          aria-label="A pixel art pond with two red-and-white koi and one golden koi, dark blue water, floating lily pads, white blossoms, and still reeds with blue flowers."
        />
      </button>
      <span id={descriptionId} className="sr-only">
        Tap the water to make ripples, or a fish to make it dart away. Press
        Enter or Space to ripple the water.
      </span>
    </div>
  )
}
