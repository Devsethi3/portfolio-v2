import { clearPondForeground } from "./pixel-pond-details"

type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D

// Atlas coordinates: these retain the actual stipple, depth and cast shadows
// of the reference instead of approximating them with smooth color fields.
export function drawReferenceWater(g: Ctx, reference: CanvasImageSource) {
  const layer =
    typeof OffscreenCanvas !== "undefined"
      ? new OffscreenCanvas(1536, 1024)
      : Object.assign(document.createElement("canvas"), {
          width: 1536,
          height: 1024,
        })
  const ctx = layer.getContext("2d", { willReadFrequently: true }) as Ctx
  ctx.drawImage(reference, 0, 0)
  const pixels = ctx.getImageData(0, 0, 1536, 1024)
  const original = new Uint8ClampedArray(pixels.data)
  const d = pixels.data
  // Lift the moving fish and float out of the still water. Nearby clean water
  // supplies the same pixel grain; feather only the replacement boundaries.
  const repairs = [
    { x: 783, y: 788, rx: 48, ry: 26, dx: 44, dy: 60 },
    { x: 962, y: 748, rx: 48, ry: 25, dx: 0, dy: 64 },
    { x: 873, y: 659, rx: 89, ry: 43, dx: 90, dy: -65 },
  ]
  for (let y = 350; y < 960; y++) {
    for (let x = 70; x < 1460; x++) {
      const i = (y * 1536 + x) * 4
      for (const patch of repairs) {
        const distance = Math.hypot(
          (x - patch.x) / patch.rx,
          (y - patch.y) / patch.ry
        )
        if (distance >= 1) continue
        const blend = Math.min(1, (1 - distance) * 7)
        const donor = ((y + patch.dy) * 1536 + x + patch.dx) * 4
        for (let c = 0; c < 3; c++)
          d[i + c] = original[i + c] * (1 - blend) + original[donor + c] * blend
      }
      // Remove the baked line and rod; the existing animated rig draws these.
      const onLine = x >= 868 && x <= 878 && y >= 470 && y < 636
      const onRod =
        x > 720 && x < 882 && Math.abs(y - (536 - (x - 709) * 0.41)) < 9
      if (onLine || onRod) {
        const donor =
          ((y + (onRod ? 18 : 0)) * 1536 + x + (onLine ? 16 : 0)) * 4
        d.set(original.subarray(donor, donor + 3), i)
      }
    }
  }
  for (let i = 0; i < d.length; i += 4) {
    // Key the neutral backdrop and warm foreground, keeping the navy shadows
    // and pale teal reflection pixels intact. Sprite masks remove cool foliage.
    if (
      d[i + 1] <= d[i] + 5 ||
      d[i + 2] <= d[i] + 5 ||
      d[i + 2] < d[i + 1] * 0.85
    )
      d[i + 3] = 0
  }
  ctx.putImageData(pixels, 0, 0)
  clearPondForeground(ctx)
  const water = ctx.getImageData(0, 0, 1536, 1024)
  // One irregular shoreline, with the water detail and shadows kept in their
  // original coordinates. Never stretch the foreground cut-outs: that moves
  // their transparent holes out from underneath the islands and dock.
  ctx.clearRect(0, 0, 1536, 1024)
  ctx.fillStyle = "#fff"
  ctx.save()
  ctx.translate(768, 640)
  ctx.scale(1.025, 1.055)
  ctx.translate(-768, -640)
  ctx.fill(
    new Path2D(
      "M65 520 C86 478 165 452 224 422 " +
        "C285 391 359 389 432 365 C520 335 619 359 704 351 " +
        "C777 343 814 376 889 371 C972 365 1031 400 1080 439 " +
        "C1130 478 1205 483 1248 522 C1300 564 1332 576 1380 603 " +
        "C1436 635 1486 664 1486 711 C1486 758 1432 811 1376 839 " +
        "C1328 859 1310 900 1251 919 " +
        "C1177 945 1113 968 1024 966 C953 966 916 948 844 955 " +
        "C757 965 704 937 630 929 C558 921 511 899 449 876 " +
        "C389 854 347 815 291 789 C239 765 213 732 168 710 " +
        "C119 686 133 649 101 625 C66 598 39 563 65 520 Z"
    )
  )
  ctx.restore()
  const silhouette = ctx.getImageData(0, 0, 1536, 1024).data
  const expanded = ctx.createImageData(1536, 1024)
  const alphaAt = (x: number, y: number) =>
    x < 0 || x >= 1536 || y < 0 || y >= 1024
      ? 0
      : silhouette[(y * 1536 + x) * 4 + 3] / 255
  for (let y = 290; y < 1024; y++) {
    for (let x = 0; x < 1536; x++) {
      // A wider, irregular stippled fringe: dense water breaks into small
      // opaque teal grains, then sparse flecks, rather than a smooth halo.
      const coverage =
        (alphaAt(x, y) * 4 +
          alphaAt(x - 5, y) * 2 +
          alphaAt(x + 5, y) * 2 +
          alphaAt(x, y - 5) * 2 +
          alphaAt(x, y + 5) * 2 +
          alphaAt(x - 12, y - 9) +
          alphaAt(x + 12, y + 9) +
          alphaAt(x - 12, y + 9) +
          alphaAt(x + 12, y - 9) +
          alphaAt(x - 23, y) +
          alphaAt(x + 23, y) +
          alphaAt(x, y - 23) +
          alphaAt(x, y + 23)) /
        20
      const nx = Math.floor(x / 2),
        ny = Math.floor(y / 2)
      const grain = Math.sin(nx * 127.1 + ny * 311.7) * 43758.5453
      const threshold = grain - Math.floor(grain)
      if (coverage <= threshold) continue
      const i = (y * 1536 + x) * 4
      // Reject the reference's white matte and partially cut-out pixels.
      // Fill those gaps inside this same raster, including beneath every post.
      const valid =
        water.data[i + 3] > 250 &&
        water.data[i] < 135 &&
        water.data[i + 1] < 185
      if (valid) {
        expanded.data.set(water.data.subarray(i, i + 3), i)
      } else {
        const sx = 790 + (x % 220),
          sy = 832 + (y % 70)
        const donor = (sy * 1536 + sx) * 4
        const dock =
          x > 265 &&
          x < 790 &&
          y > 405 + (x - 275) * 0.4 &&
          y < 535 + (x - 275) * 0.4
        const island = x > 1040 && x < 1395 && y > 595 && y < 710
        const shade = dock || island ? 0.43 : 1
        for (let c = 0; c < 3; c++)
          expanded.data[i + c] = original[donor + c] * shade
      }
      // Cool, slightly darker edge grains give the water thickness without
      // introducing an outline or a second pond beneath the original surface.
      const edgeDepth = (1 - coverage) * 0.16
      expanded.data[i] *= 1 - edgeDepth
      expanded.data[i + 1] *= 1 - edgeDepth * 0.75
      expanded.data[i + 2] *= 1 - edgeDepth * 0.45
      expanded.data[i + 3] = 255
    }
  }
  g.putImageData(expanded, 0, 0)
  layer.width = layer.height = 1
}

export function createReferenceFish(reference: CanvasImageSource) {
  const texture = document.createElement("canvas")
  texture.width = 96
  texture.height = 52
  const tg = texture.getContext("2d", { willReadFrequently: true })!
  tg.drawImage(reference, 735, 762, 96, 52, 0, 0, 96, 52)
  const grain = tg.getImageData(0, 0, 96, 52).data
  const fish = document.createElement("canvas")
  fish.width = 104
  fish.height = 52
  const g = fish.getContext("2d")!
  // Tapered tail root, split caudal fin and translucent paired fins.
  g.fillStyle = "#1d5062b8"
  g.fill(new Path2D("M32 24 L22 22 8 14 13 25 8 37 22 30 33 28 Z"))
  g.fillStyle = "#2e627080"
  g.fill(new Path2D("M46 20 L52 10 65 18 Z M61 29 L55 39 72 31 Z"))
  const body = new Path2D(
    "M28 24 L39 20 49 14 63 11 76 14 87 19 94 25 " +
      "L88 32 78 37 65 39 52 36 41 31 28 28 Z"
  )
  g.fillStyle = "#1b4a5d"
  g.fill(body)
  g.save()
  g.clip(body)
  // Cool back, softly lit flank, broken scale clusters sampled from the atlas.
  g.fillStyle = "#285a6b"
  g.fill(new Path2D("M35 26 L56 21 77 22 93 26 79 35 59 35 Z"))
  for (let y = 12; y < 40; y += 2) {
    for (let x = 30; x < 93; x += 2) {
      const sample = (((y * 3) % 52) * 96 + ((x * 3) % 96)) * 4
      const n = (grain[sample] + grain[sample + 1] + x * 3 + y * 7) % 19
      if (n > 7) continue
      g.fillStyle = n < 3 ? "#163f52" : "#467584"
      g.globalAlpha = n < 3 ? 0.65 : 0.55
      g.fillRect(x, y, 2, n % 2 ? 1 : 2)
    }
  }
  g.restore()
  g.fillStyle = "#173f50b3"
  g.fill(new Path2D("M77 22 L75 26 77 30 79 29 77 26 79 23 Z"))
  g.fillStyle = "#112f40"
  g.fillRect(86, 23, 2, 2)
  g.fillStyle = "#507d873d"
  g.fillRect(65, 19, 8, 1)
  // The reference has compact, pointed paired fins rather than long feelers.
  // Their broken blue-green edges retain the submerged pixel silhouette.
  g.globalCompositeOperation = "destination-over"
  g.fillStyle = "#17495bdd"
  g.fill(
    new Path2D("M77 29 L68 40 50 47 56 36 64 29 Z M69 16 L57 6 51 2 52 16 Z")
  )
  g.globalCompositeOperation = "source-over"
  g.fillStyle = "#3970808c"
  g.fill(new Path2D("M65 38 L53 44 59 37 Z M57 10 L53 5 54 14 Z"))
  g.fillStyle = "#4c7c8773"
  for (const [x, y] of [
    [53, 44],
    [57, 41],
    [62, 39],
    [53, 8],
    [55, 12],
  ])
    g.fillRect(x, y, 2, 1)
  g.globalCompositeOperation = "source-over"
  texture.width = texture.height = 1
  return fish
}

export function createReferenceFloat(reference: CanvasImageSource) {
  const ripple = document.createElement("canvas")
  ripple.width = 184
  ripple.height = 84
  const ctx = ripple.getContext("2d", { willReadFrequently: true })!
  ctx.drawImage(reference, 781, 617, 184, 84, 0, 0, 184, 84)
  const pixels = ctx.getImageData(0, 0, 184, 84)
  const source = new Uint8ClampedArray(pixels.data)
  for (let y = 0; y < 84; y++) {
    for (let x = 0; x < 184; x++) {
      const i = (y * 184 + x) * 4
      const radius = Math.hypot(x - 92, (y - 42) / 0.43)
      // The atlas includes the vertical fishing line above the float. Sample
      // its neighbouring water crests so clicks never reproduce that spike.
      const lineOrFloat = x >= 84 && x <= 101 && y < 49
      const sampleX = lineOrFloat ? (x < 92 ? 81 : 104) : x
      const green = source[(y * 184 + sampleX) * 4 + 1]
      const crest = Math.max(0, Math.min(1, (green - 118) / 65))
      pixels.data[i] = 176
      pixels.data[i + 1] = 207
      pixels.data[i + 2] = 194
      pixels.data[i + 3] = radius > 10 && radius < 87 ? crest * 255 : 0
    }
  }
  ctx.putImageData(pixels, 0, 0)
  const float = document.createElement("canvas")
  float.width = 24
  float.height = 30
  const fg = float.getContext("2d")!
  fg.clip(
    new Path2D(
      "M10 1 L14 1 14 11 18 14 20 19 20 24 16 27 7 27 4 24 4 18 8 13 10 11 Z"
    )
  )
  fg.drawImage(reference, 861, 634, 24, 30, 0, 0, 24, 30)
  return { ripple, float }
}
