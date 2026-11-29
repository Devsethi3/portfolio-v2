// Deform the existing artwork into an edge-attached glass neck. All geometry is
// position-driven, so dragging backwards retraces the reveal without a new tween.
export function glassEdgeAmount(distance: number) {
  const progress = Math.min(1, Math.max(0, (58 - distance) / 30))
  return progress * progress * (3 - 2 * progress)
}

export function glassOrbScale(position: number) {
  const focus = Math.max(0, 1 - Math.abs(position - 130) / 95)
  return 0.64 + 0.4 * focus ** 1.6
}

export function drawGlassEdge(
  context: CanvasRenderingContext2D,
  texture: HTMLCanvasElement,
  position: number
) {
  const right = position > 130
  const distance = right ? 260 - position : position
  const amount = glassEdgeAmount(distance)
  if (!amount || distance < -42) return

  const radius = 41 * glassOrbScale(position)
  // The outside of the lens stays attached until its rounded end has left.
  const start = (distance - radius) * (1 - amount) - 9 * amount
  const end = distance + radius
  if (end <= 0) return

  context.save()
  if (right) {
    context.translate(260, 0)
    context.scale(-1, 1)
  }

  const visibility = Math.min(1, end / 12)
  context.globalAlpha = visibility * visibility * (3 - 2 * visibility)
  // The reference's blue/violet caustic softens the lip at the screen edge.
  context.save()
  context.translate(0, 54)
  context.scale(1, radius / 10)
  const caustic = context.createRadialGradient(0, 0, 0, 0, 0, 11)
  caustic.addColorStop(0, `rgba(68, 199, 255, ${amount * 0.6})`)
  caustic.addColorStop(0.5, `rgba(88, 128, 255, ${amount * 0.24})`)
  caustic.addColorStop(1, "rgba(98, 155, 255, 0)")
  context.fillStyle = caustic
  context.fillRect(0, -11, 11, 22)
  context.restore()

  // One CSS-pixel sample preserves the lens silhouette at display size while
  // avoiding hundreds of tiny canvas copies for every animation frame.
  const step = 1
  for (let left = Math.max(0, start); left < end; left += step) {
    const innerHalf = left >= distance
    const progress = Math.min(
      1,
      Math.max(0, (left - start) / (distance - start))
    )
    const normal = innerHalf
      ? (left - distance) / radius
      : -(1 - progress) * (1 - amount * 0.62)
    const sourceX = 41 + normal * 41
    if (sourceX < 0 || sourceX >= 82) continue

    const roundHeight = Math.sqrt(Math.max(0.001, 1 - normal * normal))
    // A flared lip at the wall, a pinched neck, and a tangent join to the orb.
    const neckHeight =
      1 - 0.64 * Math.sin(Math.PI * progress) ** 2 + 0.14 * (1 - progress) ** 6
    const height = innerHalf
      ? radius * 2
      : radius * 2 * (1 + amount * (neckHeight / roundHeight - 1))
    const sample = right ? 82 - sourceX : sourceX
    const sampleWidth = Math.min(0.65, 82 - sample)
    if (sampleWidth <= 0) continue
    context.drawImage(
      texture,
      sample * 3,
      0,
      sampleWidth * 3,
      246,
      left,
      54 - height / 2,
      step + 0.12,
      height
    )
  }

  // Chromatic refraction is confined to the glass at the attachment point.
  context.globalCompositeOperation = "source-atop"
  const fringe = context.createLinearGradient(0, 0, 15, 0)
  fringe.addColorStop(0, `rgba(58, 216, 255, ${amount * 0.7})`)
  fringe.addColorStop(0.35, `rgba(95, 116, 255, ${amount * 0.35})`)
  fringe.addColorStop(1, "rgba(111, 92, 255, 0)")
  context.fillStyle = fringe
  context.fillRect(0, 0, Math.min(15, end), 108)
  context.restore()
}
