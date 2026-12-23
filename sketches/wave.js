export function wave(u, v, t, k = 3) {
  const { sin, cos, PI } = Math
  const phase = PI * u * k - t
  const offset = v * 2.8 + t * 0.4
  const x = u * 2 - 1
  const y = 0.43 * sin(phase + offset)
    + 0.25 * cos(phase - 1.8 * v)
    + 0.27 * (v - 0.5)
  return [x, y]
}
