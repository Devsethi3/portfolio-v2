"use client"

import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import { WIDTH, HEIGHT } from "@/lib/pixel-pond-art"
import { createPondMotion, POND_MOTION as WATER } from "@/lib/pixel-pond-motion"
import { loadPondScene } from "@/lib/pixel-pond-render"
import { loadPondReference } from "@/lib/pixel-pond-details"

export const SCENE_W = WIDTH
export const SCENE_H = HEIGHT

export default function PixelPondScene({ className }: { className?: string }) {
  const sceneRef = useRef<HTMLCanvasElement>(null)
  const motionRef = useRef<HTMLCanvasElement>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const canvas = sceneRef.current,
      overlay = motionRef.current
    if (!canvas || !overlay) return
    const ctx = canvas.getContext("2d"),
      motionCtx = overlay.getContext("2d")
    if (!ctx || !motionCtx) return
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)")
    let disposed = false,
      started = false,
      ready = false,
      visible = false
    let raf = 0,
      clock = 0,
      last = 0
    let animation: ReturnType<typeof createPondMotion> | undefined
    motionCtx.setTransform(1, 0, 0, 1, -WATER.x, -WATER.y)

    const paint = () => {
      const start = performance.now()
      motionCtx.clearRect(WATER.x, WATER.y, WATER.width, WATER.height)
      animation?.draw(motionCtx, preference.matches ? 0 : clock, clock)
      if (process.env.NODE_ENV === "development") {
        overlay.dataset.paintMs = (performance.now() - start).toFixed(2)
        overlay.dataset.frameTime = clock.toFixed(3)
        overlay.dataset.splashState = animation?.active ? "active" : "idle"
      }
    }
    const frame = (now: number) => {
      raf = 0
      if (
        disposed ||
        !ready ||
        !visible ||
        document.hidden ||
        (preference.matches && !animation?.active)
      )
        return
      if (now - last >= 1000 / 30) {
        clock += Math.min((now - last) / 1000, 0.1)
        last = now
        paint()
      }
      raf = requestAnimationFrame(frame)
    }
    const sync = () => {
      cancelAnimationFrame(raf)
      raf = 0
      overlay.dataset.animationState = preference.matches
        ? "reduced-motion"
        : "paused"
      if (
        !disposed &&
        ready &&
        visible &&
        !document.hidden &&
        (!preference.matches || animation?.active)
      ) {
        last = performance.now()
        overlay.dataset.animationState = "running"
        raf = requestAnimationFrame(frame)
      }
    }
    const initialize = () => {
      if (started) return
      started = true
      void Promise.all([loadPondScene(), loadPondReference()])
        .then(([result, reference]) => {
          if (disposed) {
            reference?.close()
            return
          }
          ctx.clearRect(0, 0, WIDTH, HEIGHT)
          ctx.drawImage(result.image, 0, 0)
          animation = createPondMotion(result.image, reference)
          reference?.close()
          canvas.dataset.renderState = "ready"
          canvas.dataset.renderMs = result.duration.toFixed(1)
          canvas.dataset.renderer = result.renderer
          ready = true
          paint()
          sync()
        })
        .catch((error) => {
          if (disposed) return
          console.error("PixelPondScene:", error)
          canvas.dataset.renderState = "error"
          setFailed(true)
        })
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) initialize()
      sync()
    })
    observer.observe(canvas)
    const waterPoint = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      return {
        x: ((event.clientX - rect.left) * WIDTH) / rect.width,
        y: ((event.clientY - rect.top) * HEIGHT) / rect.height,
      }
    }
    const onPointerDown = (event: PointerEvent) => {
      if (!ready || !event.isPrimary || event.button !== 0) return
      const { x, y } = waterPoint(event)
      if (animation?.splash(x, y, clock, preference.matches)) {
        paint()
        if (!raf) sync()
      }
    }
    const onPointerMove = (event: PointerEvent) => {
      const { x, y } = waterPoint(event)
      canvas.style.cursor = animation?.isWater(x, y) ? "pointer" : "default"
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        !ready ||
        event.repeat ||
        (event.key !== "Enter" && event.key !== " ")
      )
        return
      event.preventDefault()
      animation?.splash(920, 810, clock, preference.matches)
      paint()
      if (!raf) sync()
    }
    const onMotion = () => {
      animation?.clearSplashes()
      if (ready) paint()
      sync()
    }
    document.addEventListener("visibilitychange", sync)
    preference.addEventListener("change", onMotion)
    canvas.addEventListener("pointerdown", onPointerDown)
    canvas.addEventListener("pointermove", onPointerMove)
    canvas.addEventListener("keydown", onKeyDown)
    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      observer.disconnect()
      document.removeEventListener("visibilitychange", sync)
      preference.removeEventListener("change", onMotion)
      canvas.removeEventListener("pointerdown", onPointerDown)
      canvas.removeEventListener("pointermove", onPointerMove)
      canvas.removeEventListener("keydown", onKeyDown)
      canvas.style.cursor = ""
      motionCtx.resetTransform()
      animation?.dispose()
    }
  }, [])

  return (
    <div className={cn("relative isolate w-full", className)}>
      <canvas
        ref={sceneRef}
        width={WIDTH}
        height={HEIGHT}
        role="button"
        tabIndex={0}
        aria-label="Rabbit fishing in a pond. Click the water to splash, or press Enter or Space."
        data-render-state="pending"
        className="block h-auto w-full rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
      />
      <canvas
        ref={motionRef}
        width={WATER.width}
        height={WATER.height}
        aria-hidden="true"
        className="pointer-events-none absolute"
        style={{
          left: `${(WATER.x / WIDTH) * 100}%`,
          top: `${(WATER.y / HEIGHT) * 100}%`,
          width: `${(WATER.width / WIDTH) * 100}%`,
          height: `${(WATER.height / HEIGHT) * 100}%`,
        }}
      />
      {failed && (
        <p
          role="status"
          className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground"
        >
          The pond scene could not be drawn. Please refresh to try again.
        </p>
      )}
    </div>
  )
}
