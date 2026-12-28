// The elements of the sample card. Tree positions are in em on a 26 × 18 em layer.
export const nodes = [
  { id: 'article', tone: '#8aadff', x: 7.6, y: 3.1, parent: null, text: '' },
  { id: 'img', tone: '#5fdcf7', x: 3.2, y: 7.5, parent: 0, text: '' },
  { id: 'div', tone: '#ad94ff', x: 11.9, y: 7.5, parent: 0, text: '' },
  { id: 'h3', tone: '#ff9fd0', x: 5.4, y: 11.9, parent: 2, text: 'Last ferry' },
  { id: 'p', tone: '#7ff0c3', x: 11.9, y: 11.9, parent: 2, text: 'Leaves at…' },
  { id: 'button', tone: '#ffc27d', x: 18.5, y: 11.9, parent: 2, text: 'Save a seat' },
] as const

export type NodeId = (typeof nodes)[number]['id']
type Point = [x: number, y: number, z: number]
export type Geometry = ReturnType<typeof measure>

// The direction from a tilted layer back to the viewer, in the layer's own coordinates.
function viewer(tilt: number, spin: number): Point {
  const a = (tilt * Math.PI) / 180
  const b = (spin * Math.PI) / 180
  return [Math.sin(a) * Math.sin(b), Math.sin(a) * Math.cos(b), Math.cos(a)]
}

// Lay a flat strip between two points in space and turn its face towards the viewer.
function beam(from: Point, to: Point, eye: Point) {
  const span = to.map((value, i) => value - from[i])
  const length = Math.hypot(...span)
  const x = span.map((value) => value / length)
  const lean = x[0] * eye[0] + x[1] * eye[1] + x[2] * eye[2]
  const face = eye.map((value, i) => value - x[i] * lean)
  const size = Math.hypot(...face)
  const z = face.map((value) => value / size)
  const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]]
  const matrix = [...x, 0, ...y, 0, ...z, 0, ...from, 1].map((value) => value.toFixed(4))
  return { width: length, transform: `matrix3d(${matrix.join(',')})` }
}

// offsetLeft and offsetTop ignore the 3D transforms that distort getBoundingClientRect.
function boxOf(target: HTMLElement, layer: HTMLElement) {
  let x = 0
  let y = 0
  let el: Element | null = target
  while (el instanceof HTMLElement && el !== layer) {
    x += el.offsetLeft
    y += el.offsetTop
    el = el.offsetParent
  }
  return { x, y, w: target.offsetWidth, h: target.offsetHeight }
}

// Find every element on each layer and connect the four places where it appears.
export function measure(scene: HTMLElement, turn: number) {
  const css = getComputedStyle(scene)
  const read = (name: string) => Number(css.getPropertyValue(name))
  const em = parseFloat(css.fontSize)
  const step = ['--dx', '--dy', '--dz'].map((name) => read(name) * em)
  const eye = viewer(read('--tilt'), read('--spin'))
  const [source, , , pixels] = scene.querySelectorAll<HTMLElement>('.layer')
  const angle = (turn * Math.PI) / 180

  return nodes.map(({ id, x, y }) => {
    const find = (layer: HTMLElement, selector: string) =>
      boxOf(layer.querySelector<HTMLElement>(selector)!, layer)
    const box = find(pixels, `.ferry-frame:last-of-type [data-node='${id}']`)
    const places = [
      find(source, `[data-node='${id}'] span:last-child`),
      { x: x * em, y: y * em, w: 0, h: 0 },
      box,
      box,
    ]
    const points = places.map((place, i): Point => {
      const cx = place.x + place.w / 2 - pixels.offsetWidth / 2
      const cy = place.y + place.h / 2 - pixels.offsetHeight / 2
      // Only the painted card turns. Its layout boxes stay where they are.
      const [cos, sin] = i === 3 ? [Math.cos(angle), Math.sin(angle)] : [1, 0]
      const level = i - 1.5
      return [
        cx * cos - cy * sin + level * step[0],
        cx * sin + cy * cos + level * step[1],
        level * step[2],
      ]
    })
    return { id, box, beams: [0, 1, 2].map((i) => beam(points[i], points[i + 1], eye)) }
  })
}

const columns = 10
const rows = 7
const steps = columns + rows - 1

// The edge of a diagonal staircase of tiles, listed from top to bottom.
function stairs(step: number) {
  return Array.from({ length: rows * 2 }, (_, i) => {
    const row = Math.floor(i / 2)
    return `${((step - row) * 100) / columns}% ${((row + (i % 2)) * 100) / rows}%`
  })
}
const left = (step: number) => `polygon(-100% 0%,${stairs(step)},-100% 100%)`
const right = (step: number) => `polygon(300% 0%,${stairs(step)},300% 100%)`
const edge = (step: number) => `polygon(${stairs(step + 1)},${stairs(step).reverse()})`

// CSS steps through these shapes to paint the card one diagonal of tiles at a time.
export const paintShapes = {
  '--new-from': left(0),
  '--new-to': left(steps),
  '--old-from': right(0),
  '--old-to': right(steps),
  '--edge-from': edge(0),
  '--edge-to': edge(steps),
}
