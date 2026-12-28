// The small website in What I do. Positions are its own CSS pixels, and the section shows it scaled down.
export type Box = { x: number; y: number; w: number; h: number }
type Layout = { headline: number; boxes: Box[] }

export const narrowest = 390
export const widest = 1280
export const devices = ['Phone', 'Tablet', 'Desktop']
export const breakpoints = [600, 900]

// 0 is a phone, 1 a tablet and 2 a desktop.
export const deviceAt = (width: number) => breakpoints.filter((from) => width >= from).length

const at = (x: number, y: number, w: number, h: number): Box => ({ x, y, w, h })

// A card has its picture above the text. In a narrow list the picture moves beside it.
const upright = (card: Box) => [
  card,
  at(10, 10, card.w - 20, card.h - 82),
  at(18, card.h - 62, card.w - 36, 48),
]
const row = (card: Box) => [
  card,
  at(8, 8, 104, card.h - 16),
  at(128, card.h / 2 - 24, card.w - 146, 48),
]

// The boxes are the introduction, its picture, the banner at the end, and then the card, picture and
// text of every show.
const layouts: ((width: number) => Layout)[] = [
  (w) => ({
    headline: 54,
    boxes: [
      at(24, 308, w - 48, 216),
      at(20, 84, w - 40, 212),
      at(20, 868, w - 40, 170),
      ...[0, 1, 2].flatMap((i) => row(at(20, 536 + i * 108, w - 40, 96))),
    ],
  }),
  (w) => {
    const half = (w - 104) / 2
    return {
      headline: 60,
      boxes: [
        at(40, 138, w * 0.46 - 40, 240),
        at(w * 0.48, 96, w * 0.52 - 40, 290),
        at(40, 936, w - 80, 170),
        ...upright(at(40, 416, half, 236)),
        ...upright(at(64 + half, 416, half, 236)),
        ...upright(at(40, 676, w - 80, 236)),
      ],
    }
  },
  (w) => {
    const third = (w - 176) / 3
    return {
      headline: 76,
      boxes: [
        at(64, 88, w * 0.42 - 64, 256),
        at(w * 0.45, 86, w * 0.55 - 64, 262),
        at(64, 634, w - 128, 170),
        ...[0, 1, 2].flatMap((i) => upright(at(64 + i * (third + 24), 372, third, 216))),
      ],
    }
  },
]

// Between two devices, every box is part of the way from its old place to its new one.
export function layoutPage(width: number, device: number): Layout {
  const from = Math.min(1, Math.max(0, Math.floor(device)))
  const before = layouts[from](width)
  const after = layouts[from + 1](width)
  const mix = (a: number, b: number) => a + (b - a) * (device - from)
  return {
    headline: mix(before.headline, after.headline),
    boxes: before.boxes.map((box, i) => {
      const next = after.boxes[i]
      return at(mix(box.x, next.x), mix(box.y, next.y), mix(box.w, next.w), mix(box.h, next.h))
    }),
  }
}
