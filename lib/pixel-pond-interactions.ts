import { clearPondForeground } from "./pixel-pond-details"
import { FISHER_BOUNDS } from "./pixel-pond-fisher"

type Splash = { x: number; y: number; start: number; reduced: boolean }
type RipplePainter = (
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  opacity: number
) => void

/** Cached water mask and bounded effects; no pixel reads in the animation loop. */
export function createPondInteractions(
  image: CanvasImageSource,
  paintRipple: RipplePainter
) {
  const mask = document.createElement("canvas")
  mask.width = 1536
  mask.height = 1024
  const m = mask.getContext("2d", { willReadFrequently: true })!
  m.drawImage(image, 0, 0)
  clearPondForeground(m)
  m.clearRect(
    FISHER_BOUNDS.x - 6,
    FISHER_BOUNDS.y - 6,
    FISHER_BOUNDS.width + 12,
    FISHER_BOUNDS.height + 12
  )
  const pixels = m.getImageData(0, 0, mask.width, mask.height)
  for (let i = 0; i < pixels.data.length; i += 4) {
    const d = pixels.data
    if (d[i + 1] <= d[i] + 5 || d[i + 2] <= d[i] + 5) d[i + 3] = 0
  }
  m.putImageData(pixels, 0, 0)
  const fx = document.createElement("canvas")
  fx.width = mask.width
  fx.height = mask.height
  const f = fx.getContext("2d")!
  const splashes: Splash[] = []
  const isWater = (x: number, y: number) => {
    if (x < 2 || x >= mask.width - 2 || y < 2 || y >= mask.height - 2)
      return false
    return [
      [0, 0],
      [-2, 0],
      [2, 0],
      [0, -2],
      [0, 2],
    ].every(
      ([dx, dy]) =>
        pixels.data[
          (Math.floor(y + dy) * mask.width + Math.floor(x + dx)) * 4 + 3
        ] > 240
    )
  }
  return {
    isWater,
    get active() {
      return splashes.length > 0
    },
    splash(x: number, y: number, now: number, reduced: boolean) {
      if (!isWater(x, y)) return false
      if (splashes.length >= 8) splashes.shift()
      splashes.push({ x, y, start: now, reduced })
      return true
    },
    clear() {
      splashes.length = 0
    },
    draw(g: CanvasRenderingContext2D, now: number) {
      if (!splashes.length) return
      f.clearRect(0, 0, fx.width, fx.height)
      for (let i = splashes.length - 1; i >= 0; i--) {
        const s = splashes[i],
          age = Math.max(0, now - s.start)
        const life = s.reduced ? 0.65 : 1.65
        if (age >= life) {
          splashes.splice(i, 1)
          continue
        }
        const progress = age / life
        const size = s.reduced ? 0.8 : 0.08 + 1.2 * (1 - Math.exp(-age * 2.5))
        const fade = s.reduced
          ? 1 - progress
          : (1 - Math.exp(-age * 32)) *
            Math.exp(-age * 0.85) *
            (1 - progress ** 3)
        f.save()
        f.translate(s.x, s.y)
        f.scale(size, size)
        // Exactly the float's cached crests and refraction, with a finite life.
        paintRipple(f, 0, 0, s.reduced ? 0 : age, fade)
        f.restore()
        if (s.reduced) continue
        // Same ballistic splash idea as PixelFishingScene, in this scene's scale.
        for (let drop = 0; drop < 3; drop++) {
          const vx = (drop - 1) * 36
          const speed = 92 + (drop % 2) * 18
          const gravity = 620
          const landing = (2 * speed) / gravity
          const x = s.x + vx * Math.min(age, landing)
          if (age < landing) {
            const y = s.y - speed * age + 0.5 * gravity * age * age
            const stretch =
              2 + Math.min(2, Math.abs(-speed + gravity * age) / 60)
            f.fillStyle = "#548d9b"
            f.fillRect(x, y, 2, stretch)
            f.fillStyle = "#9bc3c2"
            f.fillRect(x, y, 1, 1)
          } else if (age - landing < 0.45 && isWater(x, s.y)) {
            const p = (age - landing) / 0.45
            f.save()
            f.translate(x, s.y)
            f.scale(0.12 + p * 0.16, 0.12 + p * 0.16)
            paintRipple(f, 0, 0, age, (1 - p) ** 2 * 0.24)
            f.restore()
          }
        }
      }
      // Effects cannot paint across the shore, dock, rabbit or islands.
      f.globalCompositeOperation = "destination-in"
      f.drawImage(mask, 0, 0)
      f.globalCompositeOperation = "source-over"
      g.drawImage(fx, 0, 0)
    },
    dispose() {
      splashes.length = 0
      mask.width = mask.height = fx.width = fx.height = 1
    },
  }
}
