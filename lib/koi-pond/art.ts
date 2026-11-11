export const POND_W = 212
export const POND_H = 120

export type Ctx = CanvasRenderingContext2D

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

export const rnd = (x: number, y: number, s = 0) => {
  const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453
  return n - Math.floor(n)
}

const vnoise = (x: number, y: number, s: number) => {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const xf = x - xi
  const yf = y - yi
  const u = xf * xf * (3 - 2 * xf)
  const v = yf * yf * (3 - 2 * yf)
  const a = rnd(xi, yi, s)
  const b = rnd(xi + 1, yi, s)
  const c = rnd(xi, yi + 1, s)
  const d = rnd(xi + 1, yi + 1, s)
  return a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v
}

export const px = (g: Ctx, x: number, y: number, c: string, w = 1, h = 1) => {
  g.fillStyle = c
  g.fillRect(Math.round(x), Math.round(y), w, h)
}

const disc = (g: Ctx, cx: number, cy: number, r: number, c: string) => {
  const R = r + 0.4
  for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
    for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
      const dx = x - cx
      const dy = y - cy
      if (dx * dx + dy * dy <= R * R) px(g, x, y, c)
    }
  }
}

/* ------------------------------------------------------------------ */
/* water, vines, petals                                                */
/* ------------------------------------------------------------------ */

// Warped cells form the broad, dark pools and thin blue channels in the reference.
// All noise and per-pixel work here is done once, never in the animation loop.
export function drawWater(g: Ctx) {
  const cells = Array.from({ length: 150 }, (_, i) => ({
    x: (i % 12) * 22 + rnd(i, 1, 90) * 16 - 12,
    y: Math.floor(i / 12) * 18 + rnd(i, 2, 90) * 12 - 12,
    color: Math.floor(rnd(i, 3, 90) * 4),
  }))
  const depths = ["#021724", "#031c2a", "#042130", "#062735"]
  for (let y = 0; y < POND_H; y++) {
    for (let x = 0; x < POND_W; x++) {
      const wx = x + (vnoise(x / 13, y / 10, 8) - 0.5) * 24
      const wy = y * 1.5 + (vnoise(x / 15, y / 10, 4) - 0.5) * 19
      let first = Infinity,
        second = Infinity,
        tone = 0
      for (const cell of cells) {
        const d = (wx - cell.x) ** 2 + (wy - cell.y) ** 2
        if (d < first) {
          second = first
          first = d
          tone = cell.color
        } else if (d < second) second = d
      }
      const edge = Math.sqrt(second) - Math.sqrt(first)
      const n = vnoise(x / 22, y / 18, 17)
      const color =
        edge < 0.65
          ? n > 0.5
            ? "#0a3040"
            : "#072735"
          : edge < 1.5
            ? "#062330"
            : depths[tone]
      px(g, x, y, color)
    }
  }
}

/** Thin reddish-brown roots that loop through the water. */
export function drawVines(g: Ctx) {
  g.globalAlpha = 0.55
  for (let k = 0; k < PADS.length; k++) {
    if (k % 3 === 0) continue
    const [x, y] = PADS[k]
    const length = 8 + rnd(k, 4, 50) * 19
    const lean = x < 90 ? 8 + rnd(k, 5, 50) * 20 : (rnd(k, 5, 50) - 0.5) * 30
    for (let i = 0; i < length * 4; i++) {
      const u = i / (length * 4)
      const sx = x + lean * Math.sin(u * 1.7) + Math.sin(u * 8 + k) * 3 * u
      const sy = y + length * u + Math.sin(u * 6) * 3
      px(g, sx, sy, i % 9 < 3 ? "#623d40" : "#472c39")
    }
  }
  g.globalAlpha = 1
}

export const PETALS: [number, number, number, string][] = [
  [66, 3, 4, "#a8323c"],
  [111, 22, 4, "#8c2a38"],
  [131, 34, 5, "#7a3a46"],
  [163, 14, 4, "#8c2a38"],
  [126, 8, 3, "#a8323c"],
  [150, 28, 3, "#6e2a38"],
]

/* ------------------------------------------------------------------ */
/* lily pads and flowers                                               */
/* ------------------------------------------------------------------ */

type Tone = "b" | "m" | "d"
export type PadDef = [number, number, number, number, Tone]

const PAD_TONES: Record<
  Tone,
  { hi: string; mid: string; lo: string; edge: string }
> = {
  b: { hi: "#18c85a", mid: "#0cb04b", lo: "#079641", edge: "#078940" },
  m: { hi: "#0ca64f", mid: "#088745", lo: "#067640", edge: "#06673c" },
  d: { hi: "#087e59", mid: "#08634c", lo: "#075744", edge: "#064336" },
}

export const PADS: PadDef[] = [
  // top-left cluster
  [3, 15, 10, 4, "m"],
  [14, 16, 7, 4, "d"],
  [40, 11, 8, 3, "b"],
  [30, 20, 3, 1, "b"],
  [8, 25, 6, 3, "b"],
  [24, 25, 5, 2, "b"],
  [40, 25, 9, 5, "b"],
  [66, 23, 5, 3, "m"],
  [73, 25, 7, 4, "b"],
  [62, 31, 8, 4, "b"],
  [60, 26, 7, 4, "b"],
  [14, 33, 8, 5, "b"],
  [27, 34, 9, 5, "b"],
  [42, 29, 10, 4, "b"],
  [47, 33, 8, 4, "b"],
  [31, 44, 7, 3, "d"],
  [24, 38, 10, 3, "m"],
  [4, 42, 7, 3, "m"],
  [18, 22, 6, 3, "m"],
  [53, 28, 5, 3, "m"],
  // top-centre
  [97, 0, 10, 2, "m"],
  [116, 1, 9, 3, "b"],
  [113, 6, 6, 2, "m"],
  [126, 7, 6, 3, "m"],
  [146, 7, 7, 3, "m"],
  [134, 12, 5, 2, "d"],
  [126, 16, 4, 2, "d"],
  [147, 12, 6, 2, "d"],
  [182, 7, 6, 3, "d"],
  [197, 6, 6, 2, "b"],
  [135, 2, 6, 2, "d"],
  // middle
  [89, 80, 7, 2, "m"],
  [97, 76, 5, 3, "d"],
  [104, 66, 8, 3, "m"],
  [101, 70, 2, 1, "b"],
  [80, 75, 3, 1, "b"],
  [119, 79, 6, 3, "d"],
  [125, 80, 4, 2, "m"],
  [109, 89, 7, 3, "d"],
  [115, 94, 6, 2, "m"],
  [134, 67, 9, 3, "m"],
  [139, 62, 5, 2, "d"],
  [135, 98, 7, 3, "m"],
  [59, 98, 4, 2, "m"],
  // bottom-left
  [20, 103, 6, 2, "b"],
  [11, 107, 6, 2, "m"],
  [43, 110, 9, 3, "m"],
  [36, 113, 5, 2, "m"],
  [52, 107, 3, 2, "m"],
  [4, 102, 2, 1, "b"],
  [11, 98, 2, 1, "m"],
  // right cluster
  [144, 86, 10, 3, "m"],
  [151, 72, 9, 4, "b"],
  [161, 79, 9, 4, "b"],
  [172, 64, 8, 4, "b"],
  [176, 67, 11, 4, "b"],
  [160, 60, 6, 3, "m"],
  [184, 75, 10, 5, "b"],
  [200, 72, 8, 4, "m"],
  [180, 87, 7, 3, "m"],
  [160, 89, 9, 5, "b"],
  [190, 92, 7, 3, "d"],
  [203, 96, 8, 4, "m"],
  [173, 95, 8, 3, "d"],
  [145, 81, 8, 4, "m"],
  [135, 67, 6, 3, "m"],
  [196, 82, 6, 3, "m"],
  [208, 78, 5, 3, "b"],
]

export const FLOWERS: [number, number][] = [
  [19, 18],
  [61, 28],
  [15, 32],
  [28, 32],
  [176, 68],
  [160, 71],
  [180, 77],
  [163, 88],
  [140, 2],
]

export function drawPad(g: Ctx, [cx, cy, rx, ry, tone]: PadDef) {
  const P = PAD_TONES[tone]
  const notch = rnd(cx, cy, 9) * Math.PI * 2
  for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
    for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
      const dx = (x - cx) / rx
      const dy = (y - cy) / ry
      const d = dx * dx + dy * dy
      if (d > 1 + (rnd(x, y, 3) - 0.5) * 0.14) continue
      const ang = Math.atan2(dy, dx)
      const da = Math.atan2(Math.sin(ang - notch), Math.cos(ang - notch))
      if (Math.abs(da) < 0.16 && d > 0.28) continue
      const light = -dx * 0.5 - dy * 0.8 + (rnd(x, y, 4) - 0.5) * 0.3
      let c: string
      if (d > 0.88) c = light > 0.65 ? P.hi : P.edge
      else if (light > 0.65) c = P.hi
      else if (light > -0.5) c = P.mid
      else c = P.lo
      px(g, x, y, c)
    }
  }
}

export function drawFlower(g: Ctx, x: number, y: number) {
  px(g, x - 1, y + 2, "#0a5a3a", 3, 1)
  px(g, x - 1, y - 1, "#e2f4dc", 3, 3)
  px(g, x, y - 2, "#f2ffe9", 2, 1)
  px(g, x - 2, y, "#f2ffe9", 1, 2)
  px(g, x + 2, y, "#e2f4dc", 1, 1)
  px(g, x, y + 2, "#c0e9c6", 1, 1)
  px(g, x, y, "#69b97c")
}

export function drawMound(g: Ctx) {
  const tones = ["#0c4a38", "#0a3a33", "#0e5a3c"]
  for (let i = 0; i < 70; i++) {
    disc(
      g,
      142 + rnd(i, 1, 80) * 56,
      49 + rnd(i, 2, 80) * 13,
      2 + rnd(i, 3, 80) * 3,
      tones[i % 3]
    )
  }
}

/* ------------------------------------------------------------------ */
/* reeds and blue flowers                                              */
/* ------------------------------------------------------------------ */

const REEDS = Array.from({ length: 130 }, (_, i) => {
  const x = 145 + Math.pow(rnd(i, 1, 70), 0.9) * 67
  const base = 50 + rnd(i, 2, 70) * 18
  const top = 22 + Math.abs(x - 170) * 0.25 + rnd(i, 3, 70) * 14
  return {
    x,
    base,
    h: Math.round(base - top),
    lean: ((x - 170) / 40) * 1.6 + (rnd(i, 4, 70) - 0.5) * 0.8,
    ph: rnd(i, 5, 70) * Math.PI * 2,
    dark: rnd(i, 6, 70) > 0.55,
  }
})

const REED_LIGHT = ["#07553b", "#108347", "#21a455", "#50bc70"]
const REED_DARK = ["#06392f", "#075238", "#117c43", "#2e985c"]

const BLUE_FLOWERS: [number, number][] = [
  [158, 27],
  [168, 23],
  [167, 30],
  [179, 30],
  [186, 28],
  [178, 35],
  [158, 37],
  [190, 37],
  [150, 46],
  [197, 39],
  [205, 46],
  [164, 32],
]

export function drawReeds(g: Ctx) {
  for (const b of REEDS) {
    const pal = b.dark ? REED_DARK : REED_LIGHT
    for (let j = 0; j < b.h; j++) {
      const u = j / b.h
      const bend = Math.sin(b.ph + u * 2) * u * u * 0.65
      const x = b.x + b.lean * u * u * b.h * 0.15 + bend
      px(g, x, b.base - j, pal[u < 0.3 ? 0 : u < 0.6 ? 1 : u < 0.85 ? 2 : 3])
    }
  }
  for (const [x, y] of BLUE_FLOWERS) {
    px(g, x, y, "#2a62ee", 2, 2)
    px(g, x, y, "#5aa8ff")
    px(g, x + 1, y + 1, "#1c3fb0")
  }
}
