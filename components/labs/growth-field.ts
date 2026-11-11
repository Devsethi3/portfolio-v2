type Curve = { heights: Float32Array; max: number }

const resolution = 720
const ticks = [1, 0.66, 0.33, 0]

function curve(values: readonly number[]): Curve {
  const heights = Float32Array.from({ length: resolution + 1 }, (_, i) => {
    const x = (i / resolution) * (values.length - 1)
    const index = Math.floor(x)
    const t = x - index
    return (
      values[index] +
      ((values[index + 1] ?? values[index]) - values[index]) *
        t *
        t *
        (3 - 2 * t)
    )
  })
  return { heights, max: Math.max(...values) }
}

/** A single canvas owns its animation loop and the last displayed curve. */
export function mountGrowthField(
  canvas: HTMLCanvasElement,
  axis: HTMLElement,
  values: readonly number[],
  reduced: boolean
) {
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  const context = ctx
  let target = curve(values)
  let start = target
  const current = target.heights.slice()
  let max = target.max
  let since = -Infinity
  let width = 0,
    height = 0,
    cell = 3,
    cols = 0,
    rows = 0
  let light = new Float32Array(0)
  let frame = 0,
    visible = false
  let rawX = -10000,
    rawY = -10000,
    x = rawX,
    y = rawY
  const colors = Array.from(
    { length: 64 },
    (_, i) => `oklch(${0.88 - (0.34 * i) / 63} ${0.035 + (0.19 * i) / 63} 264)`
  )

  function schedule() {
    if (visible && !frame && width && height)
      frame = requestAnimationFrame(draw)
  }
  function draw(time: number) {
    frame = 0
    const t = reduced ? 1 : Math.min(1, (time - since) / 460)
    max = start.max + (target.max - start.max) * t
    for (let i = 0; i <= resolution; i++)
      current[i] = start.heights[i] + (target.heights[i] - start.heights[i]) * t
    ticks.forEach((f, i) => {
      const label = axis.children[i]
      const next = Math.round(f * max).toLocaleString("en-US")
      if (label.textContent !== next) label.textContent = next
    })
    const speed = Math.hypot(rawX - x, rawY - y)
    x += (rawX - x) * 0.45
    y += (rawY - y) * 0.45
    const radius = height * (0.24 + 0.26 * Math.min(1, speed / 50))
    context.clearRect(0, 0, width, height)
    // All squares on a row share the same phase and all cells share a palette.
    const waves = Array.from({ length: rows }, (_, r) =>
      reduced ? 1 : 1 + 0.07 * Math.sin(time / 850 - (r / rows) * 5)
    )
    for (let col = 0; col < cols; col++) {
      const cx = (col + 0.5) * cell
      const top =
        height *
        (1 -
          (0.84 *
            current[
              Math.min(resolution, Math.round((cx / width) * resolution))
            ]) /
            max)
      for (
        let row = Math.max(0, Math.ceil(top / cell - 0.5));
        row < rows;
        row++
      ) {
        const cy = (row + 0.5) * cell
        const id = row * cols + col
        const distance = Math.hypot(x - cx, y - cy)
        const aim = reduced ? 0 : Math.max(0, 1 - distance / radius)
        light[id] += (aim - light[id]) * (aim > light[id] ? 0.22 : 0.05)
        const glow = light[id]
        const edge = Math.exp(
          (-3.8 * (cy - top)) / Math.max(cell, height - top)
        )
        const strength = Math.min(1, edge * waves[row] + glow)
        context.fillStyle = "oklch(0.9 0.02 264)"
        context.fillRect(cx - 0.5, cy - 0.5, 1, 1)
        if (strength < 0.07) continue
        const size = cell * (0.28 + 0.42 * strength)
        const jitter =
          (id * 37) % 101 < 6
            ? glow * Math.sin(time / 60 + id) * cell * 0.28
            : 0
        context.fillStyle = colors[Math.round(strength * 63)]
        context.fillRect(
          cx - size / 2 + jitter,
          cy - size / 2 - jitter,
          size,
          size
        )
      }
    }
    if (!reduced) schedule()
  }
  function resize() {
    const bounds = canvas.getBoundingClientRect()
    width = bounds.width
    height = bounds.height
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    context.imageSmoothingEnabled = false
    cell = Math.max(3, Math.round(width / 180))
    cols = Math.ceil(width / cell)
    rows = Math.ceil(height / cell)
    light = new Float32Array(cols * rows)
    schedule()
  }
  function pointer(event: PointerEvent) {
    if (!visible) return
    const rect = canvas.getBoundingClientRect()
    rawX = event.clientX - rect.left
    rawY = event.clientY - rect.top
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) schedule()
    else {
      cancelAnimationFrame(frame)
      frame = 0
    }
  })
  intersection.observe(canvas)
  if (!reduced)
    window.addEventListener("pointermove", pointer, { passive: true })
  return {
    update(next: readonly number[]) {
      start = { heights: current.slice(), max }
      target = curve(next)
      since = performance.now()
      schedule()
    },
    dispose() {
      observer.disconnect()
      intersection.disconnect()
      window.removeEventListener("pointermove", pointer)
      cancelAnimationFrame(frame)
    },
  }
}
