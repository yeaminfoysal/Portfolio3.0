export function helix(u, v, t, k = 3) {
  const { sin, cos, PI } = Math
  const phase = v < 0.5 ? 0 : PI
  const turn = PI * u * k + t + phase
  const r = 0.42 + 0.7 * (v % 0.5)
  const x = 1.6 * u - 0.8
    + 0.12 * cos(turn + v)
  const y = r * sin(turn + v)
  return [x, y]
}
