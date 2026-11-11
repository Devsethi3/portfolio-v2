"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

/**
 * Pixel-art dock fishing scene on a 2D canvas (270 x 215 logical px),
 * scaled crisply with `image-rendering: pixelated`.
 *
 * - Static layer (pond, dock, people) is drawn once to an offscreen canvas.
 * - One rAF loop animates ripples, bobber, rod sway and fish.
 * - Pauses offscreen / when the tab is hidden; honors prefers-reduced-motion.
 * - Water mask is exposed internally so future interactions can hit-test water.
 */

export const SCENE_W = 270
export const SCENE_H = 215
const RENDER_SCALE = 4

type Ctx = CanvasRenderingContext2D
type Point = [number, number]
type ColorFn = (x: number, y: number) => string | null

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

const hash = (x: number, y: number, s = 0) => {
  const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453
  return n - Math.floor(n)
}
const smooth = (t: number) => t * t * (3 - 2 * t)
const vnoise = (x: number, y: number, s = 0) => {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const u = smooth(x - xi)
  const v = smooth(y - yi)
  const a = hash(xi, yi, s)
  const b = hash(xi + 1, yi, s)
  const c = hash(xi, yi + 1, s)
  const d = hash(xi + 1, yi + 1, s)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}

const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
]
const bayer = (x: number, y: number) => (BAYER[y & 3][x & 3] + 0.5) / 16

const px = (g: Ctx, x: number, y: number, c: string, w = 1, h = 1) => {
  g.fillStyle = c
  g.fillRect(Math.round(x), Math.round(y), w, h)
}

const add = (p: Point, q: Point, k = 1): Point => [p[0] + q[0] * k, p[1] + q[1] * k]

const inPoly = (x: number, y: number, pts: Point[]) => {
  let inside = false
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i]
    const [xj, yj] = pts[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)
      inside = !inside
  }
  return inside
}

const fillPoly = (g: Ctx, pts: Point[], color: string | ColorFn) => {
  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
    for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
      if (!inPoly(x + 0.5, y + 0.5, pts)) continue
      const c = typeof color === "string" ? color : color(x, y)
      if (c) px(g, x, y, c)
    }
  }
}

const line = (
  g: Ctx,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  c: string | ((i: number, n: number) => string)
) => {
  let x0 = Math.round(ax)
  let y0 = Math.round(ay)
  const x1 = Math.round(bx)
  const y1 = Math.round(by)
  const dx = Math.abs(x1 - x0)
  const dy = -Math.abs(y1 - y0)
  const sx = x0 < x1 ? 1 : -1
  const sy = y0 < y1 ? 1 : -1
  const n = Math.max(dx, -dy)
  let err = dx + dy
  let i = 0
  for (;;) {
    px(g, x0, y0, typeof c === "string" ? c : c(i, n))
    if (x0 === x1 && y0 === y1) break
    const e2 = 2 * err
    if (e2 >= dy) {
      err += dy
      x0 += sx
    }
    if (e2 <= dx) {
      err += dx
      y0 += sy
    }
    i++
  }
}

function drawSprite(
  g: Ctx,
  rows: string[],
  colors: Record<string, string>,
  x0: number,
  y0: number
) {
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const c = colors[row[x]]
      if (c) px(g, x0 + x, y0 + y, c)
    }
  })
}

/* ------------------------------------------------------------------ */
/* palette                                                             */
/* ------------------------------------------------------------------ */

const W = {
  base: "#4e8da8",
  deep: "#41809b",
  patch: "#6aa3bb",
  light: "#7aafc4",
  streakLight: "#82b6ca",
  streakDark: "#447f99",
  edgeIn: "#5d98b1",
  edgeOut: "#8bbacc",
  shadow: "#2d5a6f",
  shadowEdge: "#3a6d85",
  rippleLight: "#acd4e0",
  rippleDark: "#3a7490",
  fish: "#376f88",
}

const WOOD = {
  gap: "#5b3622",
  light: "#e0a466",
  rim: "#e8b072",
  shade: "#9f6236",
  grain: "#a96b3b",
  tones: ["#bb7843", "#c4804a", "#cd8a4f"],
  faceTop: "#b06f40",
  face: "#8e5431",
  faceLow: "#6a3c23",
  faceGap: "#4b2c1c",
  endTop: "#b87747",
  end: "#9b5e36",
  endLow: "#7a4628",
  beam: "#3a2c26",
}

/* ------------------------------------------------------------------ */
/* pond                                                                */
/* ------------------------------------------------------------------ */

// Irregular blob = union of ellipses + noise, dithered into the page.
const BLOB: [number, number, number, number][] = [
  [135, 118, 105, 50],
  [85, 98, 58, 34],
  [205, 105, 60, 46],
  [160, 150, 62, 30],
  [245, 116, 22, 16],
  [40, 104, 28, 14],
]

const blobField = (x: number, y: number) => {
  let f = -1
  for (const [cx, cy, rx, ry] of BLOB) {
    const dx = (x - cx) / rx
    const dy = (y - cy) / ry
    f = Math.max(f, 1 - Math.sqrt(dx * dx + dy * dy))
  }
  return f + (vnoise(x / 6, y / 6, 9) - 0.5) * 0.18
}

const EDGE = 0.16

function drawPond(g: Ctx, mask: Uint8Array) {
  for (let y = 0; y < SCENE_H; y++) {
    // sparse horizontal glints per row
    for (let x = 0; x < SCENE_W; x++) {
      const f = blobField(x, y)
      if (f <= 0) continue

      if (f < EDGE) {
        const p = f / EDGE
        if (bayer(x, y) < p) px(g, x, y, p > 0.55 ? W.edgeIn : W.edgeOut)
        continue
      }

      mask[y * SCENE_W + x] = 1
      const n = 0.65 * vnoise(x / 16, y / 9, 1) + 0.35 * vnoise(x / 7, y / 4, 3)
      let c = W.base
      if (n > 0.66) c = W.light
      else if (n > 0.6) c = (x + y) % 2 === 0 ? W.light : W.patch
      else if (n > 0.55) c = bayer(x, y) < 0.3 ? W.patch : W.base
      else if (n < 0.3) c = W.deep
      else if (f < EDGE + 0.06 && bayer(x, y) < 0.35) c = W.edgeIn
      px(g, x, y, c)
    }
  }
  // short horizontal streaks
  for (let y = 0; y < SCENE_H; y++) {
    const count = Math.floor(hash(y, 1, 11) * 4)
    for (let i = 0; i < count; i++) {
      const x = Math.floor(hash(i, y, 5) * SCENE_W)
      const len = 2 + Math.floor(hash(i, y, 6) * 5)
      const c = hash(i, y, 7) > 0.5 ? W.streakLight : W.streakDark
      for (let k = 0; k < len; k++) {
        if (mask[y * SCENE_W + x + k] && blobField(x + k, y) > EDGE + 0.05)
          px(g, x + k, y, c)
      }
    }
  }
}

/* ------------------------------------------------------------------ */
/* dock                                                                */
/* ------------------------------------------------------------------ */

const A: Point = [60, 51] // far-left corner of the deck
const LV: Point = [86, 31] // along the dock
const SV: Point = [-17, 10] // across the dock (towards viewer)
const T = 3 // deck thickness
const H = 20 // deck top to water surface
const PLANKS = 14
const B = add(A, LV)
const D = add(A, SV)
const Cn = add(B, SV)
const DET = LV[0] * SV[1] - LV[1] * SV[0]
const SLOPE = LV[1] / LV[0]

function drawDockShadow(g: Ctx, mask: Uint8Array) {
  const off: Point = [3, H]
  const pts = [A, B, Cn, D].map((p) => add(p, off))
  fillPoly(g, pts, (x, y) => {
    if (!mask[y * SCENE_W + x]) return null
    const inner = inPoly(x + 0.5, y - 1.5, pts) && inPoly(x + 0.5, y + 2.5, pts)
    return inner ? W.shadow : bayer(x, y) < 0.5 ? W.shadow : W.shadowEdge
  })
}

function post(g: Ctx, x: number, top: number, water: number) {
  const xi = Math.round(x)
  for (let y = Math.round(top); y <= water + 2; y++) {
    const sub = y > water
    px(g, xi, y, sub ? "#2f5464" : "#575c64")
    px(g, xi + 1, y, sub ? "#26475a" : "#373b42")
    px(g, xi + 2, y, sub ? "#20404f" : "#24272c")
  }
  px(g, xi - 1, water, "#9fc9d6", 5, 1)
}

function drawDockSupports(g: Ctx) {
  const ts = [0.01, 0.34, 0.67, 0.965]
  // far row (mostly hidden behind the deck)
  for (const t of ts) {
    const [x, y] = add(A, LV, t)
    post(g, x + 1, y, Math.round(y + H))
  }
  // near row + rails between posts
  const near = ts.map((t) => add(add(D, LV, t), [1, 0]))
  near.forEach(([x, y], i) => {
    if (i < near.length - 1) {
      const [nx] = near[i + 1]
      for (let xx = Math.round(x) + 2; xx < Math.round(nx); xx++) {
        const yy = Math.round(y + (xx - x) * SLOPE + H * 0.5)
        px(g, xx, yy, "#565c64")
        px(g, xx, yy + 1, "#33373d")
      }
    }
    post(g, x, y + T, Math.round(y + H))
  })
}

function drawDeck(g: Ctx) {
  fillPoly(g, [A, B, Cn, D], (x, y) => {
    const dx = x + 0.5 - A[0]
    const dy = y + 0.5 - A[1]
    const s = (dx * SV[1] - dy * SV[0]) / DET
    const w = (LV[0] * dy - LV[1] * dx) / DET
    const f = s * PLANKS
    const i = Math.floor(f)
    const l = f - i
    if (l < 0.14) return WOOD.gap
    if (w < 0.07) return WOOD.rim
    if (l < 0.32) return WOOD.light
    if (l > 0.84 || w > 0.93) return WOOD.shade
    if (hash(x, y, 5) > 0.92) return WOOD.grain
    if (hash(i, Math.floor(w * 12), 6) > 0.86) return WOOD.grain
    return WOOD.tones[Math.floor(hash(i, 0, 3) * 3)]
  })

  // near long face with plank ends
  fillPoly(g, [D, Cn, add(Cn, [0, T]), add(D, [0, T])], (x, y) => {
    const s = (x + 0.5 - D[0]) / LV[0]
    const l = s * PLANKS - Math.floor(s * PLANKS)
    const row = y - (D[1] + s * LV[1])
    if (l < 0.14) return WOOD.faceGap
    if (row < 1) return WOOD.faceTop
    if (row > T - 1) return WOOD.faceLow
    return WOOD.face
  })

  // right end face
  fillPoly(g, [B, Cn, add(Cn, [0, T]), add(B, [0, T])], (x, y) => {
    const k = (B[0] - (x + 0.5)) / -SV[0]
    const row = y - (B[1] + k * SV[1])
    if (row < 1) return WOOD.endTop
    if (row > T - 1) return WOOD.endLow
    return WOOD.end
  })

  // stringer beams under the faces
  fillPoly(
    g,
    [add(D, [1, T]), add(Cn, [-1, T]), add(Cn, [-1, T + 2]), add(D, [1, T + 2])],
    WOOD.beam
  )
  fillPoly(
    g,
    [add(Cn, [1, T]), add(B, [-1, T]), add(B, [-1, T + 2]), add(Cn, [1, T + 2])],
    WOOD.beam
  )
}

function drawTackleBox(g: Ctx) {
  const P: Point = [94, 74]
  const u: Point = [6, 2]
  const v: Point = [-3, 2]
  const top = [P, add(P, u), add(add(P, u), v), add(P, v)]
  fillPoly(g, top, "#8e9ca8")
  fillPoly(g, [top[3], top[2], add(top[2], [0, 3]), add(top[3], [0, 3])], "#5c6874")
  fillPoly(g, [top[1], top[2], add(top[2], [0, 3]), add(top[1], [0, 3])], "#47515b")
  px(g, P[0] + 1, P[1] + 1, "#b3c0ca", 3, 1)
  px(g, P[0] + 1, P[1] + 5, "#2c3136")
}

/* ------------------------------------------------------------------ */
/* people                                                              */
/* ------------------------------------------------------------------ */

const GRANDPA = [
  "...ooooo",
  "..ohhhhho",
  ".ohhhhhhho",
  ".ohhhhhHso",
  ".oHhhhHsso",
  "..oHHHsSo",
  "..ojjjjjo",
  ".ojjjjjjjo",
  "ojljjjjjjjo",
  "ojljjjjjjsso",
  "ojljjjjjjJo",
  "ojljjjjjjJo",
  "oJjjjjjjJJo",
  ".oJJJJJJJpo",
  "..oppppppppo",
  "...opppppppo",
  ".....oppo.opo",
  ".....oppo.opo",
  ".....obbo.obo",
  ".....obbbo.obbo",
]
const GRANDPA_C = {
  o: "#1f1b1a",
  h: "#e9e8e2",
  H: "#b8b8b2",
  s: "#e0a982",
  S: "#b57b58",
  j: "#4a4e56",
  J: "#33363c",
  l: "#666c74",
  p: "#2d3037",
  b: "#151313",
}
const GRANDPA_POS: Point = [131, 73]

const BLUE = [
  "..oooo",
  ".oddddo",
  "odddddso",
  "oddddsso",
  ".odddSo",
  "..ottto",
  ".otttttto",
  "otltttttso",
  "otltttttTo",
  "oTtttttTTo",
  ".oTTTTTTpo",
  "..opppppo",
  "...oppppo",
]
const BLUE_C = {
  o: "#1f1b1a",
  d: "#2b2420",
  s: "#e0a982",
  S: "#b57b58",
  t: "#4f7089",
  T: "#3a5568",
  l: "#6b8ca3",
  p: "#2f3440",
}
const BLUE_POS: Point = [118, 70]

const KID = [
  "..oooo",
  ".oddddo",
  "odddddso",
  "oddssSso",
  ".odsssSo",
  "..oRRRo",
  ".orrrrrro",
  "orlrrrrrRo",
  "orlrrrrsso",
  "orrrrrrRRo",
  ".oRRRRRRo",
  ".ojjjjjjo",
  "..ojjoJjo",
  "..ojo.oJo",
  "..ojo.oJo",
  "..ojo.ojo",
  "..oww.oww",
]
const KID_C = {
  o: "#1f1b1a",
  d: "#3a2a22",
  s: "#e0a982",
  S: "#b57b58",
  r: "#cc4338",
  R: "#8e2c27",
  l: "#e2685b",
  j: "#3d5a86",
  J: "#2c4266",
  w: "#e8e4dc",
}
const KID_POS: Point = [114, 78]

function drawPeople(g: Ctx) {
  drawSprite(g, BLUE, BLUE_C, ...BLUE_POS)
  drawSprite(g, GRANDPA, GRANDPA_C, ...GRANDPA_POS)
  drawSprite(g, KID, KID_C, ...KID_POS)
}

/* ------------------------------------------------------------------ */
/* rod, line, bobber                                                   */
/* ------------------------------------------------------------------ */

const ROD_BASE: Point = [135, 83]
const ROD_TIP: Point = [189, 72]
const BOBBER: Point = [182, 117]

function drawRod(g: Ctx, tip: Point, bobY: number) {
  line(g, ROD_BASE[0], ROD_BASE[1], tip[0], tip[1], (i, n) =>
    i / n < 0.25 ? "#4a372c" : "#2b2320"
  )
  line(g, ROD_BASE[0], ROD_BASE[1] + 1, ROD_BASE[0] + 12, ROD_BASE[1] - 1.5, "#2b2320")
  // grandpa's hand over the rod
  px(g, 140, 82, GRANDPA_C.s, 2, 1)
  px(g, 140, 83, GRANDPA_C.S, 2, 1)

  line(g, tip[0], tip[1] + 1, BOBBER[0], bobY - 1, "#c46a5e")
  px(g, BOBBER[0], bobY - 1, "#f2ece2")
  px(g, BOBBER[0], bobY, "#d8453b", 2, 1)
  px(g, BOBBER[0], bobY + 1, "#9d2e28", 2, 1)
}

/* ------------------------------------------------------------------ */
/* ripples & fish                                                      */
/* ------------------------------------------------------------------ */

type Ring = { x: number; y: number; age: number; life: number; maxR: number }

const EMITTERS = [
  { x: 118, y: 130, maxR: 13, life: 3.2, count: 3 },
  { x: 138, y: 154, maxR: 20, life: 3.8, count: 3 },
  { x: 183, y: 119, maxR: 6, life: 2.4, count: 2 },
]

const FISH = [
  { cx: 160, cy: 142, ax: 12, speed: 0.25, phase: 0 },
  { cx: 184, cy: 170, ax: 14, speed: 0.2, phase: 2.4 },
]

function drawRing(g: Ctx, mask: Uint8Array, r: Ring) {
  const p = r.age / r.life
  if (p < 0 || p >= 1) return
  const rad = r.maxR * (1 - (1 - p) * (1 - p))
  if (rad < 0.8) return
  g.globalAlpha = Math.ceil((1 - p) * 4) / 4
  const ell = (rx: number, yOff: number, c: string) => {
    const steps = Math.max(16, Math.ceil(rx * 7))
    g.fillStyle = c
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2
      const x = Math.round(r.x + Math.cos(a) * rx)
      const y = Math.round(r.y + yOff + Math.sin(a) * rx * 0.42)
      if (mask[y * SCENE_W + x]) g.fillRect(x, y, 1, 1)
    }
  }
  ell(rad, 0, W.rippleLight)
  if (rad > 3) ell(rad - 1.5, 1, W.rippleDark)
  g.globalAlpha = 1
}

function drawFish(g: Ctx, mask: Uint8Array, t: number) {
  for (const f of FISH) {
    const a = t * f.speed + f.phase
    const x = Math.round(f.cx + Math.sin(a) * f.ax)
    const y = Math.round(f.cy + Math.sin(a * 2) * 1.5)
    const right = Math.cos(a) > 0
    const rows = [".xxx.x", "xxxxxx", ".xxx.x"]
    rows.forEach((row, ry) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== "x") continue
        const xx = right ? x + (row.length - 1 - i) : x + i
        if (mask[(y + ry) * SCENE_W + xx]) px(g, xx, y + ry, W.fish)
      }
    })
  }
}

/* ------------------------------------------------------------------ */
/* component                                                           */
/* ------------------------------------------------------------------ */

export default function PixelDockScene({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    ctx.imageSmoothingEnabled = false
    ctx.setTransform(RENDER_SCALE, 0, 0, RENDER_SCALE, 0, 0)

    // static layer
    const mask = new Uint8Array(SCENE_W * SCENE_H)
    const scene = document.createElement("canvas")
    scene.width = SCENE_W * RENDER_SCALE
    scene.height = SCENE_H * RENDER_SCALE
    const sg = scene.getContext("2d")
    if (!sg) return
    sg.setTransform(RENDER_SCALE, 0, 0, RENDER_SCALE, 0, 0)
    drawPond(sg, mask)
    drawDockShadow(sg, mask)
    drawDockSupports(sg)
    drawDeck(sg)
    drawTackleBox(sg)
    drawPeople(sg)

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    let reduceMotion = motionQuery.matches
    const splashes: Ring[] = []

    /* ---- interaction: click water to splash ---- */
    const toScene = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      return {
        x: Math.round(((e.clientX - rect.left) / rect.width) * SCENE_W),
        y: Math.round(((e.clientY - rect.top) / rect.height) * SCENE_H),
      }
    }
    const isWater = (x: number, y: number) => !!mask[y * SCENE_W + x]
    const onPointerDown = (e: PointerEvent) => {
      const { x, y } = toScene(e)
      if (!isWater(x, y)) return
      if (splashes.length > 30) splashes.shift()
      splashes.push({ x, y, age: 0, life: 1.4, maxR: 14 })
      splashes.push({ x, y, age: -0.15, life: 1.1, maxR: 9 })
    }
    const onPointerMove = (e: PointerEvent) => {
      const { x, y } = toScene(e)
      canvas.style.cursor = isWater(x, y) ? "pointer" : "default"
    }
    canvas.addEventListener("pointerdown", onPointerDown)
    canvas.addEventListener("pointermove", onPointerMove)

    /* ---- loop ---- */
    let raf = 0
    let last = performance.now()
    let clock = 0
    let running = false
    let inView = false

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      clock += dt
      const t = reduceMotion ? 1.2 : clock

      ctx.clearRect(0, 0, SCENE_W, SCENE_H)
      ctx.drawImage(scene, 0, 0, SCENE_W, SCENE_H)

      drawFish(ctx, mask, t)
      for (const e of EMITTERS) {
        for (let k = 0; k < e.count; k++) {
          drawRing(ctx, mask, {
            x: e.x,
            y: e.y,
            age: (t + (k * e.life) / e.count) % e.life,
            life: e.life,
            maxR: e.maxR,
          })
        }
      }
      for (let i = splashes.length - 1; i >= 0; i--) {
        const r = splashes[i]
        r.age += dt
        if (r.age >= r.life) splashes.splice(i, 1)
        else drawRing(ctx, mask, r)
      }

      const sway = reduceMotion ? 0 : Math.round(Math.sin(t * 0.9) * 0.6)
      const bob = reduceMotion ? 0 : Math.round(Math.sin(t * 2.1) * 0.6)
      drawRod(ctx, [ROD_TIP[0], ROD_TIP[1] + sway], BOBBER[1] + bob)

      if (running) raf = requestAnimationFrame(frame)
    }

    const sync = () => {
      const should = inView && !document.hidden
      if (should === running) return
      running = should
      if (running) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      } else cancelAnimationFrame(raf)
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      sync()
    })
    observer.observe(canvas)
    document.addEventListener("visibilitychange", sync)
    const onMotion = () => (reduceMotion = motionQuery.matches)
    motionQuery.addEventListener("change", onMotion)

    // draw one frame immediately (also covers SSR hydration before observer fires)
    frame(performance.now())

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      canvas.removeEventListener("pointerdown", onPointerDown)
      canvas.removeEventListener("pointermove", onPointerMove)
      document.removeEventListener("visibilitychange", sync)
      motionQuery.removeEventListener("change", onMotion)
    }
  }, [])

  return (
    <div className={cn("relative w-full", className)}>
      <canvas
        ref={canvasRef}
        width={SCENE_W * RENDER_SCALE}
        height={SCENE_H * RENDER_SCALE}
        className="block h-auto w-full touch-manipulation [image-rendering:pixelated]"
        role="img"
        aria-label="Pixel art of an older man, a kid in red and a person in blue sitting at the end of a wooden dock, fishing in a calm pond. Click the water to make a splash."
      />
    </div>
  )
}
