/**
 * Silhouettes in the supplied 359 × 281 reference's pixel coordinates.
 * The original PNG is kept intact: only these tree shapes are sampled by the
 * canvas, so its sky, ground, and rabbit never enter the scene.
 */
const CANOPY = `
  M77 25 L80 28 81 32 84 36 82 39 88 44 86 47 93 52
  92 55 100 60 101 63 94 64 99 69 97 72 104 77 103 80
  111 85 110 89 103 91 109 96 108 99 115 105 113 109
  118 113 124 108 123 105 129 100 128 97 134 92 137 85
  141 81 144 84 146 91 151 98 150 101 156 107 155 110
  163 115 165 119 160 123 155 124 161 129 160 133
  168 139 166 142 171 146 170 151 175 155 180 149
  178 146 184 140 182 137 187 132 185 129 190 123
  193 117 197 108 200 110 202 116 205 122 204 125
  210 131 208 134 215 140 214 143 219 148 218 151
  213 153 219 159 217 161 225 168 227 172 222 174
  220 174 225 180 224 183 230 188 228 192 232 197
  230 201 236 208 234 211 237 214 233 218 229 218
  228 222 223 221 220 224 215 222 212 225 207 222
  203 226 198 224 194 225 190 222 186 225 181 222
  176 223 172 220 167 222 163 218 159 222 154 221
  151 225 147 223 143 226 139 222 134 225 130 221
  125 223 121 220 117 223 112 221 109 224 105 220
  100 223 96 219 91 223 87 221 83 224 78 220 74 223
  69 219 64 223 60 220 56 224 51 221 48 225 44 221
  39 224 36 221 31 223 29 219 23 220 24 216 18 216
  19 212 13 210 16 206 13 204 18 200 17 197 21 193
  20 190 25 186 23 183 29 178 27 175 20 173 21 170
  28 166 25 164 31 159 29 156 36 151 34 148 39 144
  29 142 30 139 38 134 35 131 42 125 40 122 44 118
  33 117 34 114 42 109 40 106 46 102 44 99 49 94
  42 92 42 89 49 85 47 82 54 77 51 74 57 70 54 67
  60 63 53 61 54 58 61 53 60 50 65 46 63 43 68 38
  70 33 74 29 Z
`

// The foreground tree also supplies a separate small pine on the far bank.
const SMALL_CANOPY = `
  M197 108 L200 110 202 116 205 122 204 125 210 131
  208 134 215 140 214 143 219 148 218 151 213 153
  219 159 217 161 225 168 227 172 222 174 220 174
  225 180 224 183 230 188 228 192 232 197 230 201
  236 208 234 211 237 214 233 218 229 218 228 222
  223 221 220 224 215 222 212 225 207 222 203 226
  198 224 194 225 190 222 186 225 181 222 176 223
  172 220 165 219 164 215 168 212 165 209 169 205
  168 201 172 197 170 193 176 188 171 185 176 181
  174 177 179 173 174 170 178 167 176 164 182 159
  178 156 182 152 180 149 178 146 184 140 182 137
  187 132 185 129 190 123 193 117 Z
`

const foliageTextures = new WeakMap<HTMLImageElement, HTMLCanvasElement>()
const TREE_SIZE = 0.88

/** Grade foliage once, preserving the source image, warm bark, and pale tips. */
function foliageTexture(reference: HTMLImageElement): CanvasImageSource {
  const cached = foliageTextures.get(reference)
  if (cached) return cached
  const canvas = document.createElement("canvas")
  canvas.width = reference.naturalWidth
  canvas.height = reference.naturalHeight
  const ctx = canvas.getContext("2d")
  if (!ctx) return reference
  ctx.drawImage(reference, 0, 0)
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const data = pixels.data
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue
    const r = data[i],
      g = data[i + 1],
      b = data[i + 2]
    const green = Math.min(1, Math.max(0, (g - r) / 20))
    const cool = Math.min(1, Math.max(0, (g - b + 18) / 30))
    const highlights = Math.min(1, Math.max(0, (235 - Math.max(r, g, b)) / 45))
    const amount = green * cool * highlights
    // Deeper green midtones and shadows; the highlight mask keeps pale tips soft.
    data[i] = r + ((r - 150) * 0.16 - 10) * amount
    data[i + 1] = g + ((g - 150) * 0.16 + 3) * amount
    data[i + 2] = b + ((b - 150) * 0.16 - 20) * amount
  }
  ctx.putImageData(pixels, 0, 0)
  foliageTextures.set(reference, canvas)
  return canvas
}

export function drawReferenceTrees(
  g: CanvasRenderingContext2D,
  reference: HTMLImageElement,
  ground: number
) {
  const texture = foliageTexture(reference)
  const grove = new Path2D(CANOPY)
  // Bark is sampled from the same reference, under the overlapping foliage.
  grove.rect(69, 209, 15, 52)
  grove.rect(134, 214, 14, 47)
  grove.rect(193, 214, 14, 47)

  const small = new Path2D(SMALL_CANOPY)
  small.rect(193, 214, 14, 47)

  const paint = (shape: Path2D, x: number, scale: number, flip = false) => {
    g.save()
    g.translate(x, ground - 261 * scale)
    g.scale(flip ? -scale : scale, scale)
    g.clip(shape)
    g.imageSmoothingEnabled = false
    g.drawImage(texture, 0, 0)
    g.restore()
  }

  // Scale each group around its existing horizontal center and ground contact.
  // This keeps the composition fixed while giving the sky more breathing room.
  const groveCenter = 125
  const smallCenter = 200.5
  const leftCenter = 9 + groveCenter * 0.54
  const middleCenter = 144 + smallCenter * 0.36
  const rightCenter = 331 - groveCenter * 0.5
  const leftScale = 0.54 * TREE_SIZE
  const middleScale = 0.36 * TREE_SIZE
  const rightScale = 0.5 * TREE_SIZE

  paint(grove, leftCenter - groveCenter * leftScale, leftScale)
  paint(small, middleCenter - smallCenter * middleScale, middleScale)
  paint(grove, rightCenter + groveCenter * rightScale, rightScale, true)
}
