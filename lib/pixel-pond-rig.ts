// Tip displacement measured across the supplied 171-frame, 30 fps reference.
// Ten samples per second, with compression jitter removed before interpolation.
const TIP: readonly (readonly [number, number])[] = [
  [0, -1],
  [0, -1],
  [0, -1.01],
  [0, 0.17],
  [0, 1.03],
  [0.22, 1.14],
  [1.78, 0.73],
  [2, 0.08],
  [2, 0.81],
  [1.33, 0.47],
  [-1, -2.5],
  [-3, -4.8],
  [-4, -8.08],
  [-3, -10.43],
  [-3.22, -10.3],
  [-1.78, -8.01],
  [-0.67, -4.84],
  [0.22, -2.21],
  [1.78, -0.11],
  [2, 0],
  [1.67, 0.05],
  [0.33, 0.23],
  [-1.22, 0.22],
  [0.56, 1.68],
  [2, 0.13],
  [2, -1.5],
  [0.33, -0.97],
  [-2.33, 0.15],
  [-0.67, 0.06],
  [0.11, -0.26],
  [0.89, 0.09],
  [1, 0.1],
  [1.67, 0.1],
  [2, 0.1],
  [2, 0.1],
  [2, 0.23],
  [2, 0.47],
  [2, 0.5],
  [2.11, 0.38],
  [3.22, 0.16],
  [4, 0.25],
  [4, 0.25],
  [3.89, 0.37],
  [3.11, 0.41],
  [3, 0.5],
  [3, 0.28],
  [3, 0.1],
  [2.67, 0.15],
  [2, 0.42],
  [2, 0.5],
  [2, 0.5],
  [0.67, 0.23],
  [0, 0.12],
  [-0.33, 0.03],
  [-1, 0.1],
  [-1, 0.1],
  [-1, 0.1],
]
const PERIOD = 5.7

export function referenceRodMotion(t: number) {
  const phase = (((t % PERIOD) + PERIOD) % PERIOD) * 10
  const index = Math.floor(phase),
    f = phase - index
  const at = (offset: number, axis: number) =>
    TIP[(index + offset + TIP.length) % TIP.length][axis]
  const interpolate = (axis: number) => {
    const a = at(-1, axis),
      b = at(0, axis),
      c = at(1, axis),
      d = at(2, axis)
    return (
      0.5 *
      (2 * b +
        (-a + c) * f +
        (2 * a - 5 * b + 4 * c - d) * f * f +
        (-a + 3 * b - 3 * c + d) * f * f * f)
    )
  }
  // Scale displacement to the existing rod length, preserving its placement.
  return { x: interpolate(0) * 1.8, y: interpolate(1) * 1.8 }
}
