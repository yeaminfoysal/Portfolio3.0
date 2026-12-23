export function bloom(u, v, t, k = 3) {
  const { sin, cos, PI } = Math
  const a = 2 * PI * u
  const r = 0.56 + 0.24 * v
    + 0.17 * cos(k * a + 3 * v + t)
  const tilt = a + 0.25 * sin(t + v)
  const x = r * cos(tilt)
  const y = r * sin(tilt)
  return [x, y]
}
