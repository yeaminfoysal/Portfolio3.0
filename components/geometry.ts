// Shared 66 × 44 outlines for the SVG wordmark and the extruded banner letters.
export const markOutlines = [
  [
    [0, 3], [11, 3], [17.9, 17.4], [31.8, 3], [45, 3],
    [22, 26.3], [18.3, 41], [8, 41], [12.2, 25],
  ],
  [
    [48, 3], [66, 3], [63.9, 11.7], [44, 11.7], [42.4, 18], [59, 18],
    [57, 26.4], [40.2, 26.4], [36.6, 41], [26.6, 41], [32, 19.3],
  ],
] as const

export type Solid = 'globe' | 'layers' | 'twist'
type Point = [number, number, number]
const tau = Math.PI * 2

// Sample a parametric surface once. Every frame just rotates and projects these lines.
function mesh(shape: Solid) {
  const paths: Point[][] = []
  function line(steps: number, point: (u: number) => Point) {
    paths.push(Array.from({ length: steps + 1 }, (_, i) => point(i / steps)))
  }
  if (shape === 'layers') {
    for (let i = 0; i < 15; i++) {
      line(4, (u) => [Math.cos(tau * u) * 0.69, (i - 7) * 0.073, Math.sin(tau * u) * 0.69])
    }
    for (let i = 0; i < 4; i++) {
      line(1, (u) => [
        Math.cos((i * Math.PI) / 2) * 0.69,
        (u - 0.5) * 1.022,
        Math.sin((i * Math.PI) / 2) * 0.69,
      ])
    }
  } else {
    function point(u: number, v: number): Point {
      const latitude = (v - 0.5) * Math.PI
      const y = shape === 'globe' ? Math.sin(latitude) * 0.77 : (v - 0.5) * 1.44
      const radius = shape === 'globe' ? Math.cos(latitude) * 0.77 : Math.hypot(0.22, y * 0.8)
      const angle = tau * u + (shape === 'twist' ? Math.atan(y * 3.6) : 0)
      return [radius * Math.cos(angle), y, radius * Math.sin(angle)]
    }
    for (let i = 0; i <= 16; i++) line(48, (u) => point(u, i / 16))
    for (let i = 0; i < 20; i++) line(24, (v) => point(i / 20, v))
  }
  return paths
}

export function solidRenderer(ctx: CanvasRenderingContext2D, shape: Solid) {
  const paths = mesh(shape)
  const color = getComputedStyle(ctx.canvas).color
  const size = ctx.canvas.width
  const light = ctx.createLinearGradient(0, 0, size, size)
  light.addColorStop(0, '#e1f6ff')
  light.addColorStop(0.4, color)
  light.addColorStop(0.85, color)
  light.addColorStop(1, '#daeeff')

  return (t: number) => {
    const yaw = shape === 'layers' ? 0.28 - 0.42 * t : 0.44 * t
    const pitch =
      shape === 'layers' ? 0.46 + 0.13 * Math.sin(t * 0.93) : 0.25 + 0.23 * Math.sin(t * 0.75)
    const roll =
      shape === 'layers'
        ? 0.08 * Math.sin(t * 0.67)
        : -0.36 + (shape === 'twist' ? t * 0.3 : 0.21 * Math.sin(t * 0.65))
    const cy = Math.cos(yaw),
      sy = Math.sin(yaw)
    const cp = Math.cos(pitch),
      sp = Math.sin(pitch)
    const cr = Math.cos(roll),
      sr = Math.sin(roll)
    ctx.clearRect(0, 0, size, size)
    ctx.strokeStyle = light
    ctx.lineWidth = Math.max(0.95, size * 0.005)
    ctx.lineJoin = 'round'
    ctx.fillStyle = '#e0f9ff'
    for (let i = 0; i < paths.length; i++) {
      const line = paths[i]
      ctx.beginPath()
      let depth = 0
      for (let j = 0; j < line.length; j++) {
        const [x, y, z] = line[j]
        const a = x * cy + z * sy
        const b = z * cy - x * sy
        const h = y * cp - b * sp
        const d = y * sp + b * cp
        const scale = (size * 0.475) / (1 - d * 0.15)
        const px = size * 0.5 + (a * cr - h * sr) * scale
        const py = size * 0.5 + (a * sr + h * cr) * scale
        depth += d
        if (j === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
        if ((i === 4 || i === 12) && j === 1 && d > 0) {
          ctx.globalAlpha = Math.min(1, d * 2)
          const r = size * 0.017
          ctx.fillRect(px - r * 0.5, py - r * 0.5, r, r)
        }
      }
      ctx.globalAlpha = Math.max(0.18, Math.min(0.94, 0.58 + (depth / line.length) * 0.74))
      ctx.stroke()
    }
  }
}

// Two travelling waves meet at different phases along each strand. Their nodes
// move across the banner even when the viewer isn't scrolling.
export function waveRenderer(ctx: CanvasRenderingContext2D) {
  const { width: w, height: h } = ctx.canvas
  const small = w / h < 2
  const strands = small ? 21 : 32
  const steps = Math.ceil(w / 11)
  const ink = ctx.createLinearGradient(0, 0, w, 0)
  ink.addColorStop(0, '#78aaff')
  ink.addColorStop(0.23, '#3c64ed')
  ink.addColorStop(0.5, '#74d9ff')
  ink.addColorStop(0.75, '#3964fc')
  ink.addColorStop(1, '#8aceff')

  return (t: number) => {
    ctx.clearRect(0, 0, w, h)
    ctx.strokeStyle = ink
    ctx.fillStyle = '#c6efff'
    const phase = t * 0.78
    for (let j = 0; j < strands; j++) {
      const v = j / (strands - 1)
      const drift = (v - 0.5) * 2.65
      const rider = ((t * 0.06 + j * 0.203) % 1) * steps
      let previousY = 0
      ctx.beginPath()
      for (let i = 0; i <= steps; i++) {
        const u = i / steps
        const x = u * w
        const s = u * (small ? 5.6 : 10.8)
        const swell =
          Math.sin(s - phase + drift) * 0.108 + Math.sin(s * 1.47 - phase * 1.45 - drift * 0.52) * 0.061
        const y =
          h *
          (0.68 +
            (v - 0.5) * 0.18 +
            swell -
            0.23 * u ** 4 +
            0.054 * Math.cos(phase * 0.76 + u * 6 + drift))
        if (!i) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
        if (rider >= i - 1 && rider < i && j % 5 === 1) {
          ctx.globalAlpha = 0.93
          const dotY = y + (previousY - y) * (i - rider)
          ctx.fillRect((w * rider) / steps - 1.3, dotY - 1.3, 2.6, 2.6)
        }
        previousY = y
      }
      ctx.globalAlpha = j % 8 === 0 ? 0.74 : 0.38
      ctx.lineWidth = j % 8 === 0 ? 1.4 : 0.95
      ctx.stroke()
    }
  }
}
