// The four numbers of a CSS cubic-bezier().
export type Curve = [x1: number, y1: number, x2: number, y2: number]

export const easings: { name: string; curve: Curve }[] = [
  { name: 'Linear', curve: [0.33, 0.33, 0.67, 0.67] },
  { name: 'Ease out', curve: [0.16, 1, 0.3, 1] },
  { name: 'In and out', curve: [0.76, 0, 0.24, 1] },
  { name: 'Overshoot', curve: [0.34, 1.5, 0.64, 1] },
]

const bezier = (a: number, b: number, t: number) =>
  3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3

// How far an eased motion has come. Time and progress both run from 0 to 1.
export function ease([x1, y1, x2, y2]: Curve, time: number) {
  if (time <= 0 || time >= 1) return time <= 0 ? 0 : 1
  let low = 0
  let high = 1
  for (let i = 0; i < 18; i++) {
    const t = (low + high) / 2
    if (bezier(x1, x2, t) < time) low = t
    else high = t
  }
  return bezier(y1, y2, low)
}

export const toCss = (curve: Curve) => `cubic-bezier(${curve.map((n) => +n.toFixed(2)).join(', ')})`
