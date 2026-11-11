import { rnd, type Ctx } from "./art"

const TAU = Math.PI * 2
const SIZE = 48
const TEXTURE_W = 34
const TEXTURE_H = 17
const CENTER_Y = 8

type Color = readonly [number, number, number, number]
type Point = readonly [number, number]
type FishDefinition = {
  x: number
  y: number
  angle: number
  scale: number
  gold: boolean
  phase: number
  frequency: number
}

// Positions, facing direction, body proportions and tail cadence traced from
// the supplied 4.7 s clip. Idle movement deliberately preserves its composition.
const DEFINITIONS: FishDefinition[] = [
  {
    x: 58,
    y: 57,
    angle: 2.68,
    scale: 0.87,
    gold: false,
    phase: 0.2,
    frequency: 1.08,
  },
  {
    x: 45,
    y: 83,
    angle: -0.32,
    scale: 1,
    gold: false,
    phase: 2.1,
    frequency: 0.92,
  },
  {
    x: 33,
    y: 68,
    angle: 0.31,
    scale: 0.82,
    gold: true,
    phase: 4.3,
    frequency: 1.2,
  },
]

const SILVER: Color[] = [
  [0, 0, 0, 0],
  [218, 232, 226, 255],
  [169, 196, 198, 255],
  [112, 153, 166, 255],
  [222, 74, 83, 255],
  [179, 49, 66, 255],
  [240, 112, 112, 255],
  [186, 212, 207, 225],
  [9, 34, 41, 255],
]
const GOLD: Color[] = [
  [0, 0, 0, 0],
  [217, 162, 46, 255],
  [193, 128, 30, 255],
  [151, 97, 26, 255],
  [230, 175, 50, 255],
  [190, 124, 31, 255],
  [239, 190, 66, 255],
  [199, 143, 37, 240],
  [48, 45, 22, 255],
]

function inside(x: number, y: number, points: Point[]) {
  let hit = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [ax, ay] = points[i],
      [bx, by] = points[j]
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax)
      hit = !hit
  }
  return hit
}

function makeTexture(gold: boolean, variant: number) {
  const texture = new Uint8Array(TEXTURE_W * TEXTURE_H)
  const patches: Point[][] = [
    [
      [9, -1],
      [12, -2],
      [16, -2],
      [16, 0],
      [14, 1],
      [12, 1],
      [12, 2],
      [10, 1],
    ],
    [
      [16, -3],
      [20, -3],
      [21, -1],
      [23, -1],
      [22, 2],
      [20, 3],
      [17, 2],
      [18, 0],
      [16, 0],
    ],
    [
      [24, -3],
      [28, -2],
      [29, -1],
      [30, 1],
      [28, 2],
      [25, 2],
      [24, 0],
      [23, 0],
    ],
  ]
  for (let y = 0; y < TEXTURE_H; y++) {
    for (let x = 0; x < TEXTURE_W; x++) {
      const sy = y - CENTER_Y
      const ay = Math.abs(sy)
      let color = 0
      // Split caudal fin, narrow peduncle, broad shoulders and rounded nose.
      if (
        x >= 1 &&
        x <= 7 &&
        ay <= (7 - x) * 0.48 + 0.6 &&
        (x > 2 || ay > 0.9)
      ) {
        color = (x + y) % 3 === 0 ? 3 : 7
      }
      const u = (x - 7) / 25
      const width =
        u >= 0 && u <= 1 ? 0.6 + Math.sin(Math.pow(u, 0.8) * Math.PI) * 3.5 : 0
      if (x >= 7 && x <= 32 && ay <= width) {
        color = ay > width - 0.8 ? 3 : sy > 1.1 ? 2 : 1
        if (gold) {
          if (sy < 0 && x > 15 && x < 26) color = 4
          if (sy < -1 && x > 20 && x < 25) color = 6
        } else {
          for (const patch of patches) {
            if (inside(x, sy + (variant === 1 && x < 23 ? 0.65 : 0), patch)) {
              color = sy > 1 ? 5 : rnd(x, y, variant) > 0.86 ? 6 : 4
            }
          }
        }
        // Small broken dorsal highlight, no noisy all-over dithering.
        if (sy === -2 && x > 13 && x < 25 && x % 5 === 0) color = gold ? 6 : 1
      }
      if (x >= 19 && x <= 23 && ay > 3 && ay <= 6 - Math.abs(x - 20) * 0.7) {
        color = x % 2 ? 7 : 3
      }
      if (x === 29 && ay === 2) color = 8
      if (x === 32 && sy === 0) color = 2
      texture[y * TEXTURE_W + x] = color
    }
  }
  return texture
}

export type Fish = {
  definition: FishDefinition
  texture: Uint8Array
  sprite: HTMLCanvasElement
  context: Ctx
  image: ImageData
  wave: Float32Array
  x: number
  y: number
  offsetX: number
  offsetY: number
  vx: number
  vy: number
  turn: number
  phase: number
  excitement: number
  targetX: number
  targetY: number
  interest: number
}

export function createFish(): Fish[] {
  return DEFINITIONS.map((definition, i) => {
    const sprite = document.createElement("canvas")
    sprite.width = sprite.height = SIZE
    const context = sprite.getContext("2d")!
    return {
      definition,
      texture: makeTexture(definition.gold, i),
      sprite,
      context,
      image: context.createImageData(SIZE, SIZE),
      wave: new Float32Array(TEXTURE_W),
      x: definition.x,
      y: definition.y,
      offsetX: 0,
      offsetY: 0,
      vx: 0,
      vy: 0,
      turn: 0,
      phase: definition.phase,
      excitement: 0,
      targetX: 0,
      targetY: 0,
      interest: 0,
    }
  })
}

export function updateFish(fish: Fish, time: number, dt: number) {
  const d = fish.definition
  fish.interest = Math.max(0, fish.interest - dt)
  fish.excitement *= Math.exp(-dt * 1.8)
  const interested = Math.min(1, fish.interest)
  // Damped springs return fish to their home without position/heading jumps.
  fish.vx += (fish.targetX * interested - fish.offsetX) * dt * 3.4
  fish.vy += (fish.targetY * interested - fish.offsetY) * dt * 3.4
  const damping = Math.exp(-dt * 2.5)
  fish.vx *= damping
  fish.vy *= damping
  fish.offsetX += fish.vx * dt
  fish.offsetY += fish.vy * dt
  fish.x = d.x + fish.offsetX + Math.sin(time * 0.58 + d.phase) * 1.1
  fish.y = d.y + fish.offsetY + Math.sin(time * 0.73 + d.phase) * 0.55
  const cross = Math.cos(d.angle) * fish.vy - Math.sin(d.angle) * fish.vx
  const targetTurn = Math.max(-0.55, Math.min(0.55, cross * 0.055))
  fish.turn += (targetTurn - fish.turn) * (1 - Math.exp(-dt * 4))
  fish.phase =
    (fish.phase + dt * TAU * d.frequency * (1 + fish.excitement * 1.7)) % TAU
}

export function reactFish(fish: Fish, x: number, y: number) {
  const dx = x - fish.x,
    dy = y - fish.y
  const distance = Math.hypot(dx, dy)
  if (distance < 14) {
    const direction =
      distance > 1 ? Math.atan2(-dy, -dx) : fish.definition.angle
    fish.vx += Math.cos(direction) * 21
    fish.vy += Math.sin(direction) * 21
    // Limit repeated taps so a fish can never be flung out of the pond.
    const speed = Math.hypot(fish.vx, fish.vy)
    if (speed > 28) {
      fish.vx *= 28 / speed
      fish.vy *= 28 / speed
    }
    fish.excitement = 1
    fish.interest = 0
    return true
  }
  if (distance < 85) {
    fish.targetX = dx * 0.14
    fish.targetY = dy * 0.14
    fish.interest = 2.8
    fish.excitement = Math.max(fish.excitement, 0.25)
  }
  return false
}

export function drawFish(g: Ctx, fish: Fish) {
  const { definition: d, image, texture, wave } = fish
  const palette = d.gold ? GOLD : SILVER
  const angle = d.angle + fish.turn + Math.sin(fish.phase * 0.5) * 0.025
  const cos = Math.cos(angle) / d.scale,
    sin = Math.sin(angle) / d.scale
  for (let x = 0; x < TEXTURE_W; x++) {
    const u = 1 - x / 33
    wave[x] =
      Math.sin(fish.phase - u * 4.8) * u * u * (2.2 + fish.excitement * 1.4)
  }
  const pixels = image.data
  pixels.fill(0)
  // Inverse rasterization avoids gaps when the fish turns. Only a 48x48
  // sprite changes; textures, palettes, buffers and canvases are reused.
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const ox = x - SIZE / 2,
        oy = y - SIZE / 2
      const tx = Math.round(ox * cos + oy * sin + 18)
      if (tx < 0 || tx >= TEXTURE_W) continue
      let ty = -ox * sin + oy * cos - wave[tx]
      if (tx >= 19 && tx <= 23 && Math.abs(ty) > 3)
        ty /= 0.86 + Math.sin(fish.phase + 0.6) * 0.14
      const row = Math.round(ty + CENTER_Y)
      if (row < 0 || row >= TEXTURE_H) continue
      const color = palette[texture[row * TEXTURE_W + tx]]
      if (!color[3]) continue
      const index = (y * SIZE + x) * 4
      pixels[index] = color[0]
      pixels[index + 1] = color[1]
      pixels[index + 2] = color[2]
      pixels[index + 3] = color[3]
    }
  }
  fish.context.putImageData(image, 0, 0)
  g.globalAlpha = 0.1
  g.drawImage(fish.sprite, fish.x - SIZE / 2 + 0.7, fish.y - SIZE / 2 + 2)
  g.globalAlpha = 1
  // Fractional translation at display resolution gives smooth 60 Hz gliding
  // while individual artwork pixels keep their deliberately square edges.
  g.drawImage(fish.sprite, fish.x - SIZE / 2, fish.y - SIZE / 2)
}
