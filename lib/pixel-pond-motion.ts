import { createFisher, fisherPose, FISHER_BOUNDS } from "./pixel-pond-fisher"
import { createReferenceFish, createReferenceFloat } from "./pixel-pond-water"
import { createPondInteractions } from "./pixel-pond-interactions"
import { createPondSchool, type PondFish } from "./pixel-pond-school"
import { referenceRodMotion } from "./pixel-pond-rig"

type Ctx = CanvasRenderingContext2D

// One bounded overlay: no full-scene redraw or pixel readback during animation.
export const POND_MOTION = { x: 0, y: 290, width: 1536, height: 734 }
const TAU = Math.PI * 2
const mirrorY = (y: number) => 655 + (655 - y) * 0.56
const surfaceShift = (y: number, t: number) =>
  Math.sin(y * 0.12 - t) * 1.8 + Math.sin(y * 0.047 + t * 0.5) * 0.8
const waveSites = [
  [320, 725, 1],
  [470, 778, 0.8],
  [630, 822, 1.2],
  [825, 864, 1.1],
  [1010, 835, 1],
  [1130, 790, 0.8],
  [1260, 790, 0.7],
  [930, 585, 0.8],
  [974, 670, 0.9],
  [825, 710, 0.8],
  [330, 630, 0.65],
  [238, 671, 0.6],
]

function makeWave() {
  const image = document.createElement("canvas")
  image.width = 180
  image.height = 72
  const g = image.getContext("2d")!
  const dots = new Path2D()
  for (let y = 0; y < 72; y += 2)
    for (let x = 0; x < 180; x += 2) {
      const arc = 32 + Math.sin(x * 0.035) * 12 + Math.sin(x * 0.08) * 5
      const band = Math.max(0, 1 - Math.abs(y - arc) / 16)
      const eddy = 0.7 + Math.sin(x * 0.075 + y * 0.13) * 0.3
      const fade = Math.sin((x / 180) * Math.PI) ** 2
      const ordered = ((x * 3 + y * 7) % 19) / 19
      if (ordered < band * fade * eddy * 0.9) dots.rect(x, y, 2, 2)
    }
  g.fillStyle = "#86b4b6"
  g.fill(dots)
  return image
}

function makeFish() {
  const body = document.createElement("canvas")
  body.width = 84
  body.height = 32
  const g = body.getContext("2d")!
  // Long tapered body, small lateral fins and a narrow tail peduncle.
  // The reference is an underwater silhouette, with broken scale clusters.
  const silhouette = new Path2D(
    "M76 16 L72 13 65 11 53 10 42 11 34 13 28 15 19 16 19 19 29 20 36 22 43 26 47 26 45 22 55 22 67 20 74 18 Z"
  )
  g.fillStyle = "#153f50"
  g.fill(silhouette)
  g.save()
  g.clip(silhouette)
  for (let y = 10; y < 27; y += 2)
    for (let x = 22; x < 77; x += 2) {
      const n = (x * 19 + y * 37) % 31
      if (n > 12) continue
      g.fillStyle = n < 4 ? "#426e7a" : "#245260"
      g.fillRect(x, y, n % 3 === 0 ? 3 : 2, 2)
    }
  g.restore()
  const tail = document.createElement("canvas")
  tail.width = 26
  tail.height = 26
  const tg = tail.getContext("2d")!
  tg.fillStyle = "#194957"
  tg.fill(new Path2D("M25 11 L17 10 4 1 7 8 11 13 7 18 3 25 17 16 25 14 Z"))
  tg.fillStyle = "#417380"
  tg.fillRect(9, 10, 3, 2)
  tg.fillRect(15, 12, 2, 2)
  tg.fillStyle = "#2a60706b"
  tg.fill(new Path2D("M21 12 L7 5 12 12 Z M21 14 L12 15 6 22 Z"))
  return { body, tail }
}

function swimmingFish(
  g: Ctx,
  sprite: ReturnType<typeof makeFish>,
  fish: PondFish,
  referenceFish?: HTMLCanvasElement
) {
  const { x, y, heading, size } = fish
  const beat = Math.sin(fish.tail)
  // Short, low-contrast surface wakes follow the moving tail, not the fish's
  // current position. Their world positions stay behind as the fish swims on.
  g.save()
  for (const wake of fish.wake) {
    const p = wake.age / 0.8
    g.globalAlpha = (1 - p) ** 2 * wake.strength * 0.23
    g.strokeStyle = "#86b5b7"
    g.lineWidth = 1.1
    g.beginPath()
    g.ellipse(wake.x, wake.y, 4 + p * 13, 1.5 + p * 4.5, 0, 0.25, Math.PI * 1.7)
    g.stroke()
  }
  g.restore()
  g.save()
  g.translate(x, y)
  g.rotate(heading)
  g.scale(size, size * 0.96)
  g.globalAlpha = fish.opacity
  g.imageSmoothingEnabled = false
  if (referenceFish) {
    g.globalAlpha = fish.opacity
    // The caudal fin hinges independently at the narrow tail root. The head
    // remains steady, with only a small travelling bend in the rear body.
    const rootFlex =
      Math.sin(fish.tail - 0.45) * 1.4 - fish.angularVelocity * 0.6
    g.save()
    g.translate(-24, rootFlex)
    g.rotate(
      beat * (0.34 + Math.min(1, fish.speed / 90) * 0.2) -
        fish.angularVelocity * 0.1
    )
    g.imageSmoothingEnabled = true
    g.drawImage(sprite.tail, -27, -15, 29, 31)
    g.restore()
    for (let sx = 28; sx < 104; sx += 2) {
      const tailWeight = Math.max(0, (68 - sx) / 40) ** 2
      const flex =
        Math.sin(fish.tail - sx * 0.065) *
          tailWeight *
          (1.4 + Math.min(1, fish.speed / 100)) -
        fish.angularVelocity * tailWeight * 0.7
      g.drawImage(referenceFish, sx, 0, 2, 52, sx - 52, -26 + flex, 2, 52)
    }
    g.restore()
    return
  }
  // Only the tail swings. The head follows the path tangent without rocking.
  g.save()
  g.translate(-21, 1)
  g.rotate(beat * 0.18)
  g.drawImage(sprite.tail, -24, -12)
  g.restore()
  g.drawImage(sprite.body, -42, -16)
  g.restore()
}

function makeRipple() {
  const image = document.createElement("canvas")
  image.width = 184
  image.height = 84
  const g = image.getContext("2d")!
  const pixels = g.createImageData(184, 84)
  // A textured crest with a bright core and scattered edges, baked once.
  // Elliptical distance keeps thickness uniform in the water's perspective.
  for (let y = 0; y < 84; y++)
    for (let x = 0; x < 184; x++) {
      const nx = x - 92,
        ny = (y - 42) / 0.4
      const angle = Math.atan2(ny, nx)
      const distance = Math.abs(
        Math.hypot(nx, ny) - 78 - Math.sin(angle * 7) * 0.7
      )
      const n = ((x * 73 + y * 151 + x * y * 7) % 101) / 101
      const coverage = Math.max(0, 1 - distance / 4.2)
      if (n > coverage * 0.94) continue
      const i = (y * 184 + x) * 4
      pixels.data[i] = 162 + n * 32
      pixels.data[i + 1] = 199 + n * 24
      pixels.data[i + 2] = 191 + n * 23
      pixels.data[i + 3] = 255
    }
  g.putImageData(pixels, 0, 0)
  return image
}

function fishingRig(
  g: Ctx,
  ripple: HTMLCanvasElement,
  t: number,
  sampledWater: boolean,
  sampledFloat?: HTMLCanvasElement
) {
  const { handX, handY } = fisherPose(t)
  // Reproduce the clip's small fidgets and brief lift, rooted at the hand.
  // Water damps the float: it does not copy the tip's full displacement.
  const motion = referenceRodMotion(t)
  const lag = referenceRodMotion(t - 0.22)
  const phase = t * 1.65
  const tipX = 880 + motion.x
  const tipY = 455 + motion.y
  const controlX = 792 + motion.x * 0.32
  const controlY = 489 + motion.y * 0.42
  const x = 880 + lag.x * 0.12 + Math.sin(phase) * 0.55
  const y = 659 + lag.y * 0.07 + Math.sin(phase - 0.5) * 0.8
  const tilt = Math.sin(phase - 0.7) * 0.025
  const lineX = sampledFloat ? x + Math.sin(tilt) * 24 : x
  const lineY = sampledFloat ? y - Math.cos(tilt) * 24 : y - 9
  g.save()
  g.lineCap = "round"
  // Mirror the rod into the same compressed water plane as the figure.
  g.strokeStyle = "#143a49bb"
  g.lineWidth = 1.6
  g.beginPath()
  for (let i = 0; i <= 24; i++) {
    const s = i / 24
    const rx = (1 - s) ** 2 * handX + 2 * (1 - s) * s * controlX + s * s * tipX
    const rodY =
      (1 - s) ** 2 * handY + 2 * (1 - s) * s * controlY + s * s * tipY
    const ry = mirrorY(rodY)
    const wobble = surfaceShift(ry, t)
    if (!i) g.moveTo(rx + wobble, ry)
    else g.lineTo(rx + wobble, ry)
  }
  if (!sampledWater) g.stroke()
  // The grip stays fixed. Flex grows towards the tip; the line attaches to
  // that exact tip and the same bobber used as the ripple origin.
  g.beginPath()
  g.moveTo(handX, handY)
  g.quadraticCurveTo(controlX, controlY, tipX, tipY)
  g.strokeStyle = "#624524"
  g.lineWidth = 4.5
  g.stroke()
  g.beginPath()
  g.moveTo(handX, handY - 1)
  g.quadraticCurveTo(controlX, controlY - 1, tipX, tipY - 1)
  g.strokeStyle = "#d0ae70"
  g.lineWidth = 2
  g.stroke()
  g.strokeStyle = "#f0e7c9"
  g.lineWidth = 1.7
  g.beginPath()
  g.moveTo(tipX, tipY)
  g.quadraticCurveTo(
    (tipX + lineX) / 2 + Math.sin(phase - 0.2) * 0.7,
    (tipY + lineY) / 2,
    lineX,
    lineY
  )
  g.stroke()
  // Broken underwater continuation follows the same motion with attenuation.
  g.strokeStyle = "#204958a6"
  g.lineWidth = 1.6
  g.beginPath()
  g.moveTo(x, y + 8)
  for (let yy = y + 10; yy <= mirrorY(tipY); yy += 2)
    g.lineTo(x + surfaceShift(yy, t), yy)
  if (!sampledWater) g.stroke()
  g.save()
  g.translate(x, y)
  // The reference's broader ripple pulse follows the lift with a short delay.
  const pulse = 0.5 - 0.5 * Math.cos((t * TAU) / 3.2)
  const spread = 1.12 + pulse * 0.14 + Math.max(0, -lag.y) * 0.002
  g.scale(spread, spread)
  bobberRipples(g, ripple, 0, 0, t, !!sampledFloat)
  g.restore()
  if (sampledFloat) {
    g.imageSmoothingEnabled = false
    g.translate(x, y)
    g.rotate(tilt)
    g.drawImage(sampledFloat, -12, -25)
    g.restore()
    return
  }
  g.globalAlpha = 1
  g.fillStyle = "#255e6477"
  g.beginPath()
  g.ellipse(x, y + 4, 11, 4, 0, 0, TAU)
  g.fill()
  g.fillStyle = "#8a452b"
  g.beginPath()
  g.ellipse(x, y - 1, 6, 5, 0, 0, TAU)
  g.fill()
  g.fillStyle = "#d7552d"
  g.fillRect(x - 4, y - 6, 8, 6)
  g.fillStyle = "#e9e7d5"
  g.fillRect(x - 5, y, 10, 3)
  g.fillStyle = "#f4b56b"
  g.fillRect(x - 2, y - 6, 3, 3)
  g.fillStyle = "#ebe3bd"
  g.fillRect(x - 1, y - 9, 2, 3)
  g.restore()
}

function bobberRipples(
  g: Ctx,
  ripple: HTMLCanvasElement,
  x: number,
  y: number,
  t: number,
  sampled: boolean,
  opacity = 1
) {
  if (sampled) {
    // Keep the reference's uneven, broken concentric crests. Small radial
    // breathing plus scanline refraction moves the actual sampled detail.
    const scale = 1 + Math.sin(t * 1.15) * 0.045
    g.globalAlpha = (0.9 + Math.sin(t * 1.15 - 0.6) * 0.08) * opacity
    g.imageSmoothingEnabled = false
    for (let sy = 0; sy < 84; sy += 2) {
      const shift = Math.sin(sy * 0.23 - t * 1.8) * 0.8
      g.drawImage(
        ripple,
        0,
        sy,
        184,
        2,
        x - 92 * scale + shift,
        y + (sy - 42) * scale,
        184 * scale,
        2 * scale + 0.1
      )
    }
    g.globalAlpha = 1
    return
  }
  // Four concentric crests continuously leave the float. The outer ring fades
  // before wrapping, so the animation never pops or collapses to one thin line.
  for (let ring = 0; ring < 4; ring++) {
    const phase = (t / 7 + (ring + 0.5) / 4) % 1
    const radius = 13 + phase * 65
    const scale = radius / 78
    g.globalAlpha = Math.min(1, phase * 12) * (1 - phase) ** 0.7 * 0.9 * opacity
    // Preserve a readable crest at page size; stipple breaks up its edges.
    // Only stippled crests: a continuous vector ellipse looks like a wire hoop.
    g.drawImage(ripple, x - 92 * scale, y - 42 * scale, 184 * scale, 84 * scale)
  }
  // The float displaces a persistent bright meniscus; a small bob produces
  // a short upward glint, not a burst of unrelated particles.
  g.globalAlpha = 0.85 * opacity
  g.strokeStyle = "#cee1d2"
  g.lineWidth = 2.2
  g.beginPath()
  g.ellipse(x, y + 1, 12, 4.8, 0, 0, TAU)
  g.stroke()
  const age = t % 7
  if (age < 0.38) {
    g.globalAlpha = Math.sin((age / 0.38) * Math.PI) * 0.75 * opacity
    g.fillStyle = "#dfecdd"
    const height = 48 * age - 126 * age * age
    g.fillRect(x + 6, y - 4 - height, 2, 3)
  }
  g.globalAlpha = 1
}

export function createPondMotion(
  image: CanvasImageSource,
  reference?: CanvasImageSource
) {
  const wave = makeWave()
  const fish = makeFish()
  const sampledFloat = reference ? createReferenceFloat(reference) : undefined
  const ripple = sampledFloat?.ripple ?? makeRipple()
  const fisher = createFisher()
  const referenceFish = reference ? createReferenceFish(reference) : undefined
  const interactions = createPondInteractions(image, (g, x, y, t, opacity) =>
    bobberRipples(g, ripple, x, y, t, !!sampledFloat, opacity)
  )
  const school = createPondSchool(interactions.isWater)
  const reflectionArea = new Path2D(
    "M210 704 L1032 704 1220 740 1360 780 1260 863 875 916 485 850 Z"
  )
  return {
    isWater: interactions.isWater,
    splash(x: number, y: number, now: number, reduced: boolean) {
      const accepted = interactions.splash(x, y, now, reduced)
      if (accepted && !reduced) school.startle(x, y)
      return accepted
    },
    clearSplashes: interactions.clear,
    get active() {
      return interactions.active
    },
    draw(g: Ctx, t: number, interactionTime = t) {
      // Refract cached water/reflections in narrow strips, bounded to open
      // foreground water. No terrain, dock, or character is displaced.
      g.save()
      g.clip(reflectionArea)
      for (let y = 702; y < 920; y += 4) {
        const offset =
          Math.sin(y * 0.085 - t * 0.95) * 1.7 + Math.sin(y * 0.033 + t * 0.7)
        g.drawImage(image, 170, y, 1210, 4, 170 + offset, y, 1210, 4)
      }
      g.restore()
      fisher.draw(t)
      // The reflected pose is the same rendered frame as the character,
      // compressed vertically, tinted by water and broken by the same waves.
      g.save()
      for (let y = 684; !reference && y < 788; y += 2) {
        const sourceY = 655 - FISHER_BOUNDS.y - (y - 655) / 0.56
        if (sourceY < 0) break
        const dx = surfaceShift(y, t)
        g.globalAlpha = 0.54 * (1 - (y - 684) / 240)
        g.drawImage(
          fisher.frame,
          0,
          sourceY,
          FISHER_BOUNDS.width,
          2 / 0.56,
          FISHER_BOUNDS.x + dx,
          y,
          FISHER_BOUNDS.width,
          2
        )
      }
      g.restore()
      school.update(t)
      school.fish.forEach((swimmer) =>
        swimmingFish(g, fish, swimmer, referenceFish)
      )
      waveSites.forEach(([x, y, scale], i) => {
        const phase = t * 0.42 + i * 1.83
        g.globalAlpha = (0.18 + 0.09 * Math.sin(phase)) * 0.45
        g.drawImage(
          wave,
          x - 90 * scale + Math.sin(phase * 0.6) * 11,
          y - 36 * scale + Math.cos(phase) * 3,
          180 * scale,
          72 * scale
        )
      })
      g.globalAlpha = 1
      interactions.draw(g, interactionTime)
      g.drawImage(fisher.frame, FISHER_BOUNDS.x, FISHER_BOUNDS.y)
      fishingRig(g, ripple, t, !!reference, sampledFloat?.float)
    },
    dispose() {
      wave.width = wave.height = 1
      fish.body.width = fish.body.height = 1
      fish.tail.width = fish.tail.height = 1
      ripple.width = ripple.height = 1
      fisher.dispose()
      interactions.dispose()
      if (referenceFish) referenceFish.width = referenceFish.height = 1
      if (sampledFloat) sampledFloat.float.width = sampledFloat.float.height = 1
    },
  }
}
