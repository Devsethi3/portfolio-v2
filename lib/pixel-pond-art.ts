import { createPondDetails } from "./pixel-pond-details"
import { drawReferenceWater } from "./pixel-pond-water"

/** Canvas geometry, with optional cached reference-detail sprites. */
type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D
type Surface = HTMLCanvasElement | OffscreenCanvas
type Pt = [number, number]
export const WIDTH = 1536
export const HEIGHT = 1024

const noise = (x: number, y: number, seed = 1) => {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453
  return n - Math.floor(n)
}
const mix = (a: Pt, b: Pt, t: number): Pt => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
]
function path(g: Ctx, p: Pt[]) {
  g.beginPath()
  g.moveTo(...p[0])
  for (const v of p.slice(1)) g.lineTo(...v)
  g.closePath()
}
function poly(g: Ctx, p: Pt[], color: string) {
  path(g, p)
  g.fillStyle = color
  g.fill()
}
function stroke(g: Ctx, a: Pt, b: Pt, color: string, width = 2) {
  g.beginPath()
  g.moveTo(...a)
  g.lineTo(...b)
  g.strokeStyle = color
  g.lineWidth = width
  g.stroke()
}
function oval(
  g: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  color: string
) {
  g.beginPath()
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  g.fillStyle = color
  g.fill()
}
function grain(
  g: Ctx,
  p: Pt[],
  colors: string[],
  seed: number,
  density = 0.3,
  step = 2
) {
  g.save()
  path(g, p)
  g.clip()
  const xs = p.map((v) => v[0]),
    ys = p.map((v) => v[1])
  const x0 = Math.min(...xs),
    x1 = Math.max(...xs)
  const y0 = Math.min(...ys),
    y1 = Math.max(...ys)
  const batches = colors.map(() => new Path2D())
  for (let y = y0; y < y1; y += step) {
    for (let x = x0; x < x1; x += step) {
      const r = noise(x, y, seed)
      if (r > density) continue
      batches[Math.floor(noise(x, y, seed + 9) * colors.length)].rect(
        Math.round(x),
        Math.round(y),
        step * 0.7,
        step * 0.7
      )
    }
  }
  batches.forEach((batch, i) => {
    g.fillStyle = colors[i]
    g.fill(batch)
  })
  g.restore()
}
function face(
  g: Ctx,
  p: Pt[],
  color: string,
  colors: string[],
  seed: number,
  density = 0.3
) {
  poly(g, p, color)
  grain(g, p, colors, seed, density)
}
function box(
  g: Ctx,
  x: number,
  y: number,
  w: number,
  d: number,
  h: number,
  colors: [string, string, string],
  texture = false
) {
  const top: Pt[] = [
    [x, y - h],
    [x + w, y - h + w * 0.48],
    [x + w - d, y - h + (w + d) * 0.48],
    [x - d, y - h + d * 0.48],
  ]
  const left: Pt[] = [
    top[3],
    top[2],
    [x + w - d, y + (w + d) * 0.48],
    [x - d, y + d * 0.48],
  ]
  const right: Pt[] = [
    top[2],
    top[1],
    [x + w, y + w * 0.48],
    [x + w - d, y + (w + d) * 0.48],
  ]
  poly(g, left, colors[1])
  poly(g, right, colors[2])
  poly(g, top, colors[0])
  if (texture) {
    grain(g, left, ["#28463b66", "#d8b77544"], x, 0.28)
    grain(g, right, ["#123a3844", "#efdbad44"], y, 0.24)
    grain(g, top, ["#f4e4b133", "#415e5944"], x + y, 0.2)
  }
}
function surface(): Surface {
  if (typeof OffscreenCanvas !== "undefined")
    return new OffscreenCanvas(WIDTH, HEIGHT)
  const c = document.createElement("canvas")
  c.width = WIDTH
  c.height = HEIGHT
  return c
}
function context(c: Surface): Ctx {
  const g = c.getContext("2d", { willReadFrequently: true }) as Ctx | null
  if (!g) throw new Error("A 2D canvas context is required for the pond scene.")
  return g
}

function water(g: Ctx) {
  // Work in three-pixel cells so the ordered dots remain legible at the
  // displayed size. Coverage is dithered, never blurred into a smooth halo.
  const cell = 3
  const mask = surface()
  mask.width = Math.ceil(WIDTH / cell)
  mask.height = Math.ceil(HEIGHT / cell)
  const m = context(mask)
  const data = m.createImageData(mask.width, mask.height)
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
  const palette = [
    [20, 61, 77],
    [29, 79, 95],
    [40, 96, 111],
    [51, 113, 127],
    [69, 132, 143],
    [100, 157, 161],
  ]
  const cos = Math.cos(0.17),
    sin = Math.sin(0.17)
  for (let y = 0; y < mask.height; y++)
    for (let x = 0; x < mask.width; x++) {
      const i = (y * mask.width + x) * 4
      const px = x * cell - 768,
        py = y * cell - 625
      const u = (px * cos + py * sin) / 690
      const v = (-px * sin + py * cos) / 275
      const angle = Math.atan2(v, u)
      const radius = Math.hypot(u, v)
      // Expand coverage only; keep the existing color and texture field fixed.
      const spreadRadius = Math.hypot((u * 690) / 720, (v * 275) / 325)
      // Broad asymmetry with smaller shoreline scallops, retaining clearance
      // around both islands without moving any of the scene's objects.
      const shore =
        1 +
        Math.sin(angle * 3 + 0.7) * 0.036 +
        Math.sin(angle * 7 - 1.2) * 0.018 +
        Math.sin(angle * 11) * 0.008
      const coverage = Math.max(
        0,
        Math.min(1, (shore + 0.025 - spreadRadius) / 0.075)
      )
      if (!coverage) continue
      const r = noise(x, y, 17)
      const ordered = (bayer[(y % 4) * 4 + (x % 4)] + 0.5) / 16
      if (ordered * 0.85 + r * 0.15 > coverage) continue
      // Quantize broad color pools into adjacent blue-grey shades. Bayer
      // transitions supply the woven stipple visible in the reference.
      const sx = (x * cell) / 2,
        sy = (y * cell) / 2
      // Overlapping, irregular light pools instead of continuous pale ribbons.
      // Quantized cells retain the reference's granular teal surface at page size.
      const warp = Math.sin(sx * 0.013 + sy * 0.017) * 1.4
      const pools =
        Math.sin(sx * 0.025 + warp) * Math.cos(sy * 0.041) * 0.54 +
        Math.sin(sx * 0.053 - sy * 0.037) * Math.cos(sy * 0.067) * 0.28 +
        Math.sin(sx * 0.093 + sy * 0.081) * 0.12
      const crest = Math.max(0, Math.sin(sy * 0.12 + sx * 0.026 + warp) - 0.78)
      const depth = Math.exp(
        -(((sx - 260) / 170) ** 2 + ((sy - 265) / 82) ** 2)
      )
      const tone = Math.max(
        0,
        Math.min(
          palette.length - 1,
          2.65 +
            pools * 1.9 +
            crest * 0.65 -
            depth * 0.95 +
            radius * 0.12 +
            (r - 0.5) * 0.42
        )
      )
      const low = Math.floor(tone)
      const color =
        palette[
          Math.min(palette.length - 1, low + (tone - low > ordered ? 1 : 0))
        ]
      data.data[i] = color[0]
      data.data[i + 1] = color[1]
      data.data[i + 2] = color[2]
      data.data[i + 3] = 255
    }
  m.putImageData(data, 0, 0)
  g.save()
  g.imageSmoothingEnabled = false
  g.drawImage(mask, 0, 0, mask.width * cell, mask.height * cell)
  g.restore()
  mask.width = mask.height = 1
}

const LEFT: Pt[] = [
  [153, 449],
  [212, 415],
  [298, 380],
  [337, 338],
  [391, 312],
  [446, 325],
  [499, 316],
  [559, 330],
  [627, 323],
  [676, 338],
  [720, 347],
  [749, 367],
  [741, 390],
  [696, 406],
  [650, 413],
  [601, 435],
  [560, 420],
  [514, 408],
  [462, 422],
  [419, 457],
  [365, 483],
  [305, 505],
  [254, 519],
  [221, 505],
  [185, 493],
  [157, 476],
]
const RIGHT: Pt[] = [
  [1054, 591],
  [1097, 570],
  [1140, 562],
  [1190, 567],
  [1230, 562],
  [1290, 578],
  [1320, 579],
  [1365, 598],
  [1384, 618],
  [1373, 646],
  [1322, 663],
  [1284, 680],
  [1248, 675],
  [1222, 684],
  [1198, 671],
  [1167, 670],
  [1126, 651],
  [1084, 640],
  [1054, 619],
]

function island(g: Ctx, outline: Pt[], seed: number) {
  const bottom = outline.map(([x, y]): Pt => [x, y + 19])
  face(g, bottom, "#294b40", ["#193c39", "#4a6150"], seed)
  // Individual exposed soil blocks under the sod.
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length]
    if (b[0] > a[0]) continue
    const side: Pt[] = [a, b, [b[0], b[1] + 15], [a[0], a[1] + 15]]
    face(
      g,
      side,
      "#b48d52",
      ["#d4ac6e", "#795d36", "#8c713f", "#d8b678"],
      seed + i,
      0.65
    )
    for (let t = 0; t < 1; t += 0.13) {
      const q = mix(a, b, t)
      stroke(g, [q[0], q[1] + 6], [q[0], q[1] + 13], "#5b513d", 1)
    }
  }
  face(
    g,
    outline,
    "#7e9444",
    ["#a4b353", "#95a64c", "#617e3f", "#395d3c", "#b2ba65"],
    seed,
    0.72
  )
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length]
    const count = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2
    for (let k = 0; k < count; k++) {
      const q = mix(a, b, k / count),
        r = noise(k, i, seed)
      stroke(
        g,
        q,
        [q[0] + r * 3 - 1, q[1] - 2 - r * 6],
        r > 0.5 ? "#a7b45b" : "#7b944c",
        1.5
      )
    }
  }
}

function grass(g: Ctx, x: number, y: number, size = 1) {
  for (let i = 0; i < 9; i++) {
    const r = noise(i, x, y),
      dx = (i - 4) * 3 * size,
      h = (7 + r * 20) * size
    poly(
      g,
      [
        [x + dx, y],
        [x + dx + (r - 0.5) * 9 * size, y - h],
        [x + dx + 2 * size, y],
      ],
      i % 3 ? "#7f9b4e" : "#b5bc67"
    )
  }
}

type Tree = {
  x: number
  top: number
  base: number
  width: number
  seed: number
}
const TREES: Tree[] = [
  { x: 391, top: 74, base: 341, width: 87, seed: 1 },
  { x: 481, top: 163, base: 345, width: 56, seed: 2 },
  { x: 578, top: 158, base: 374, width: 72, seed: 3 },
  { x: 262, top: 177, base: 456, width: 82, seed: 4 },
  { x: 1206, top: 280, base: 574, width: 68, seed: 5 },
  { x: 1290, top: 355, base: 622, width: 79, seed: 6 },
  { x: 1129, top: 393, base: 610, width: 65, seed: 7 },
]
function pine(g: Ctx, tree: Tree) {
  const { x, top, base, width, seed } = tree
  const h = base - top,
    tiers = Math.round(h / 32)
  box(g, x, base - 8, 18, 17, h * 0.35, ["#806c3d", "#304839", "#675438"], true)
  // Each bough is an irregular, thick isometric shelf, lit from upper right.
  for (let i = tiers - 1; i >= 0; i--) {
    const t = (i + 1) / tiers,
      w = width * Math.pow(t, 0.86)
    const y = top + 16 + (i * (h - 59)) / tiers
    const tip: Pt = [x + 2, y - w * 0.55]
    const l: Pt = [x - w, y + 1],
      f: Pt = [x - 5, y + w * 0.39],
      r: Pt = [x + w, y - w * 0.08]
    const edge: Pt[] = [
      l,
      [x - w * 0.83, y + w * 0.15],
      [x - w * 0.62, y + w * 0.19],
      [x - w * 0.46, y + w * 0.34],
      f,
      [x + w * 0.26, y + w * 0.26],
      [x + w * 0.51, y + w * 0.15],
      r,
    ]
    const thick = 12 + t * 10
    const skirt = [
      ...edge,
      ...edge.toReversed().map(([a, b]): Pt => [a, b + thick]),
    ]
    face(g, skirt, "#3e6541", ["#2c5945", "#537c47", "#7c914d"], seed + i, 0.52)
    face(
      g,
      [tip, l, ...edge.slice(1, 5), [x + 3, y + 7]],
      "#355e46",
      ["#234f43", "#47734d", "#658249"],
      seed + i + 20,
      0.42
    )
    face(
      g,
      [tip, [x + 3, y + 7], f, ...edge.slice(5)],
      "#98a94f",
      ["#758f45", "#b4bb63", "#899f50", "#576f3d"],
      seed + i + 40,
      0.57
    )
    poly(
      g,
      [
        [x - 5, y],
        [x + 9, y - 5],
        [x + 10, y + 19],
        [x - 5, y + 23],
      ],
      "#365d3d"
    )
    // Needle clusters soften the geometric shelves without losing their facets.
    for (let j = 0; j < edge.length - 1; j++) {
      const a = edge[j],
        b = edge[j + 1],
        n = Math.hypot(b[0] - a[0], b[1] - a[1]) * 2
      for (let k = 0; k < n; k++) {
        const q = mix(a, b, k / n),
          v = noise(k, j, seed + i * 7)
        g.fillStyle =
          q[0] > x
            ? v > 0.55
              ? "#a9b65d"
              : "#829b4a"
            : v > 0.55
              ? "#416e4c"
              : "#285643"
        g.fillRect(
          Math.round(q[0] + (v - 0.5) * 9),
          Math.round(q[1] + noise(k, i, seed) * thick),
          1.5,
          1.5
        )
      }
    }
    grain(g, [tip, l, f, r], ["#bac475", "#274f40"], i + seed, 0.18, 3)
  }
  face(
    g,
    [
      [x - 5, top + 13],
      [x - 3, top + 2],
      [x + 3, top - 2],
      [x + 10, top + 5],
      [x + 10, top + 20],
      [x + 1, top + 25],
    ],
    "#9ba955",
    ["#c4ca7c", "#527343"],
    seed,
    0.5
  )
}

function stone(g: Ctx, x: number, y: number, s = 1) {
  box(g, x, y, 27 * s, 22 * s, 23 * s, ["#c0c5b9", "#6b9195", "#a0aaa4"], true)
  box(
    g,
    x + 22 * s,
    y + 13 * s,
    20 * s,
    19 * s,
    17 * s,
    ["#d0d0bd", "#8aa3a0", "#b4b8a9"],
    true
  )
}
function mushroom(g: Ctx, x: number, y: number, s = 1) {
  box(g, x, y + 5 * s, 3 * s, 3 * s, 9 * s, ["#f2dfb6", "#d7cda4", "#a59f78"])
  oval(g, x, y, 9 * s, 6 * s, "#a84027")
  poly(
    g,
    [
      [x - 9 * s, y],
      [x - 6 * s, y - 7 * s],
      [x, y - 10 * s],
      [x + 7 * s, y - 6 * s],
      [x + 9 * s, y],
      [x + 2 * s, y + 3 * s],
    ],
    "#e45432"
  )
  oval(g, x - 2 * s, y - 5 * s, 2 * s, 2 * s, "#fff1ca")
  oval(g, x + 5 * s, y - 1 * s, 1.6 * s, 1.7 * s, "#f7edcf")
  oval(g, x - 6 * s, y - 1 * s, 1.3 * s, 1.3 * s, "#ffeac4")
}

const A: Pt = [276, 400],
  B: Pt = [414, 345],
  C: Pt = [768, 554],
  D: Pt = [626, 609]
function deckAt(u: number, v: number): Pt {
  return mix(mix(A, D, u), mix(B, C, u), v)
}
function dock(g: Ctx) {
  const posts: [number, number, number][] = [
    [282, 493, 88],
    [406, 566, 89],
    [514, 611, 80],
    [626, 685, 78],
    [768, 627, 81],
  ]
  for (const [x, y, h] of posts)
    box(g, x, y, 13, 13, h, ["#c0945e", "#4c4930", "#735636"], true)
  face(
    g,
    [A, D, [D[0], D[1] + 22], [A[0], A[1] + 22]],
    "#59442d",
    ["#343d2c", "#8b663d"],
    22
  )
  face(
    g,
    [D, C, [C[0], C[1] + 22], [D[0], D[1] + 22]],
    "#b78b54",
    ["#8a6940", "#d2a268"],
    23
  )
  const colors = ["#c38c4e", "#b98246", "#ce9859", "#bf874b", "#d19a59"]
  for (let k = 0; k < 13; k++) {
    const u = k / 13,
      u1 = (k + 1) / 13
    const q = [deckAt(u, 0), deckAt(u, 1), deckAt(u1, 1), deckAt(u1, 0)]
    face(
      g,
      q,
      colors[k % colors.length],
      ["#956431", "#a7743e", "#e3af6c", "#d5a263"],
      k,
      0.65
    )
    stroke(g, q[0], q[1], "#6e573b", 2)
    stroke(
      g,
      [q[0][0] + 1, q[0][1] + 2],
      [q[1][0] + 1, q[1][1] + 2],
      "#edbf88",
      1
    )
    for (let j = 0; j < 40; j++) {
      const p = deckAt(u + 0.008 + noise(j, k) * 0.06, noise(k, j, 4))
      stroke(
        g,
        p,
        [p[0] + 5 + noise(j, k, 8) * 17, p[1] - 3 - noise(j, k, 8) * 7],
        "#86582c88",
        1.2
      )
    }
    for (const v of [0.06, 0.94]) {
      const p = deckAt(u + 0.04, v)
      g.fillStyle = "#775a3e"
      g.fillRect(p[0], p[1], 2, 2)
    }
  }
  for (const [x, y, h] of [
    [282, 493, 88],
    [406, 566, 89],
    [514, 611, 80],
    [626, 685, 78],
    [768, 627, 105],
  ] as [number, number, number][]) {
    box(g, x, y, 14, 12, h, ["#d5a168", "#68482d", "#333c2e"], true)
  }
}

function toolbox(g: Ctx) {
  box(g, 608, 543, 28, 22, 20, ["#c5cdc4", "#789ba2", "#9fb4b3"], true)
  box(g, 608, 532, 28, 22, 9, ["#ccd1c5", "#92adb1", "#afbeb9"], true)
  stroke(g, [587, 538], [614, 551], "#557c87", 1)
  stroke(g, [614, 551], [636, 540], "#688b92", 1)
  box(g, 598, 545, 6, 2, 5, ["#5c7780", "#3f6772", "#c0ceca"])
  stroke(g, [610, 521], [618, 525], "#839a9c", 2)
}
function bird(g: Ctx) {
  stroke(g, [1115, 392], [1117, 403], "#554c2e", 2)
  stroke(g, [1125, 394], [1126, 402], "#554c2e", 2)
  poly(
    g,
    [
      [1120, 372],
      [1137, 377],
      [1157, 394],
      [1143, 397],
      [1123, 388],
    ],
    "#1d6983"
  )
  poly(
    g,
    [
      [1100, 360],
      [1113, 355],
      [1129, 365],
      [1140, 380],
      [1128, 393],
      [1116, 396],
      [1104, 390],
      [1097, 378],
    ],
    "#e7ac35"
  )
  poly(
    g,
    [
      [1113, 356],
      [1127, 365],
      [1141, 380],
      [1123, 388],
      [1111, 376],
    ],
    "#348ea6"
  )
  poly(
    g,
    [
      [1121, 369],
      [1133, 374],
      [1149, 388],
      [1135, 387],
      [1122, 381],
    ],
    "#459bb1"
  )
  oval(g, 1104, 358, 14, 13, "#348fa6")
  poly(
    g,
    [
      [1091, 355],
      [1080, 359],
      [1095, 366],
      [1102, 364],
    ],
    "#b3782e"
  )
  stroke(g, [1082, 359], [1096, 360], "#dc9b36", 2)
  oval(g, 1104, 358, 2.5, 3, "#203f41")
  g.fillStyle = "#a6c9c1"
  g.fillRect(1104, 356, 1, 1)
  stroke(g, [1128, 378], [1138, 384], "#227c95", 1.5)
}

function reflection(
  g: Ctx,
  source: Surface,
  waterline: number,
  bottom: number,
  opacity: number,
  squash = 0.74
) {
  // Composite once. Source-atop on every scanline forces repeated full-surface
  // blending on some GPUs and was the source of the frozen initial frame.
  const reflected = surface(),
    rg = context(reflected)
  rg.imageSmoothingEnabled = false
  for (let y = waterline; y < bottom; y += 2) {
    const sy = Math.floor(waterline - (y - waterline) / squash)
    if (sy < 0) break
    rg.globalAlpha =
      opacity * (1 - ((y - waterline) / (bottom - waterline)) * 0.28)
    const dx = Math.sin(y * 0.16) * 1.8 + Math.sin(y * 0.047) * 2.2
    rg.drawImage(source, 0, sy, WIDTH, 2 / squash, dx, y, WIDTH, 2)
  }
  g.save()
  g.globalCompositeOperation = "source-atop"
  g.drawImage(reflected, 0, 0)
  g.restore()
  reflected.width = reflected.height = 1
}
function waterGrain(g: Ctx) {
  // Texture the water and its reflected silhouettes together, once in the worker.
  const pixels = g.getImageData(0, 290, WIDTH, 680)
  const d = pixels.data
  for (let y = 0; y < 680; y += 2)
    for (let x = 0; x < WIDTH; x += 2) {
      const i = (y * WIDTH + x) * 4
      if (!d[i + 3]) continue
      const n = noise(x, y, 42)
      const delta = n > 0.72 ? 21 : n < 0.23 ? -15 : 0
      if (!delta) continue
      for (let yy = 0; yy < 2; yy++)
        for (let xx = 0; xx < 2; xx++) {
          const j = ((y + yy) * WIDTH + x + xx) * 4
          d[j] += delta
          d[j + 1] += delta
          d[j + 2] += delta
        }
    }
  g.putImageData(pixels, 0, 290)
}

export function* drawPondScene(
  g: Ctx,
  reference?: CanvasImageSource
): Generator<void> {
  const detail = reference ? createPondDetails(reference) : undefined
  const drawTree = (ctx: Ctx, tree: Tree) =>
    detail ? detail.draw(ctx, tree.seed - 1) : pine(ctx, tree)

  try {
    if (reference) {
      drawReferenceWater(g, reference)
      yield
    } else {
      water(g)
      yield
      // Reflect the very same tree meshes; preserve their branch silhouettes.
      for (const t of TREES) {
        const c = surface(),
          p = context(c)
        drawTree(p, t)
        p.globalCompositeOperation = "source-atop"
        p.fillStyle = "#082c3de0"
        p.fillRect(0, 0, WIDTH, HEIGHT)
        const line =
          t.seed === 1
            ? 485
            : t.seed === 2
              ? 420
              : t.seed === 3
                ? 410
                : t.base + 15
        if (line !== t.base) {
          const shifted = surface(),
            s = context(shifted)
          s.drawImage(c, 0, line - t.base)
          reflection(
            g,
            shifted,
            line,
            line + (t.base - t.top) * 0.85,
            0.86,
            0.85
          )
          shifted.width = shifted.height = 1
        } else
          reflection(g, c, line, line + (t.base - t.top) * 0.85, 0.86, 0.85)
        c.width = c.height = 1
        yield
      }
      const dockLayer = surface(),
        dg = context(dockLayer)
      for (const [x, y, h] of [
        [282, 493, 88],
        [406, 566, 89],
        [514, 611, 80],
        [626, 685, 78],
        [768, 627, 81],
      ])
        box(dg, x, y, 13, 13, h, ["#183c43", "#10333c", "#173a40"])
      reflection(g, dockLayer, 610, 788, 0.65, 0.85)
      dockLayer.width = dockLayer.height = 1
      yield
      g.save()
      g.globalCompositeOperation = "source-atop"
      poly(
        g,
        [
          [276, 436],
          [619, 630],
          [766, 576],
          [781, 640],
          [625, 707],
          [266, 505],
        ],
        "#082b3dcc"
      )
      poly(
        g,
        RIGHT.map(([x, y]): Pt => [x, y + 23]),
        "#164c58bb"
      )
      g.restore()
      waterGrain(g)
    }
    if (detail) {
      detail.draw(g, 13)
      detail.draw(g, 14)
    } else {
      island(g, LEFT, 13)
      island(g, RIGHT, 29)
    }
    yield
    // Contact shadows keep the trunks and stones grounded in the grass.
    if (!detail)
      for (const t of TREES)
        oval(g, t.x - 12, t.base + 7, t.width * 0.7, 17, "#234b3e88")
    for (const t of TREES.slice(0, 3)) {
      drawTree(g, t)
      yield
    }
    if (detail) {
      detail.draw(g, 9)
      detail.draw(g, 10)
    } else {
      stone(g, 538, 370, 0.9)
      stone(g, 692, 345, 1)
    }
    mushroom(g, 580, 399, 0.9)
    mushroom(g, 615, 379, 0.9)
    mushroom(g, 730, 362, 0.9)
    for (const [x, y, s] of [
      [620, 368, 1],
      [640, 351, 0.7],
      [563, 400, 0.65],
      [705, 383, 0.6],
    ])
      grass(g, x, y, s)
    if (detail) detail.draw(g, 15)
    else dock(g)
    // Small contact shadows follow the deck plane beneath the seated fisherman
    // and tackle box, retaining the original silhouettes and placement.
    g.save()
    path(g, [
      [276, 400],
      [414, 345],
      [768, 554],
      [626, 609],
    ])
    g.clip()
    oval(g, 687, 574, 36, 11, "#332f2855")
    oval(g, 682, 571, 24, 7, "#242e304a")
    oval(g, 593, 577, 38, 9, "#2b302b45")
    g.restore()
    yield
    drawTree(g, TREES[3])
    mushroom(g, 216, 451, 0.8)
    grass(g, 290, 478, 1.1)
    grass(g, 310, 472, 0.65)
    for (const t of TREES.slice(4)) {
      drawTree(g, t)
      yield
    }
    if (detail) detail.draw(g, 11)
    else stone(g, 1188, 612, 1)
    mushroom(g, 1082, 590, 0.8)
    mushroom(g, 1326, 636, 0.8)
    mushroom(g, 1228, 642, 0.9)
    for (const [x, y, s] of [
      [1161, 630, 1],
      [1236, 641, 0.8],
      [1280, 650, 0.65],
      [1339, 612, 0.7],
      [1108, 624, 0.6],
    ])
      grass(g, x, y, s)
    if (detail) {
      detail.draw(g, 8)
      detail.draw(g, 12)
    } else {
      bird(g)
      toolbox(g)
    }
  } finally {
    detail?.dispose()
  }
}
