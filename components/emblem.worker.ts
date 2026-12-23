/* Alternate YF banner, disabled while the trefoil knot is active.
import { PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import { createEmblem } from './emblem'

export type DrawMessage = {
  canvas?: OffscreenCanvas
  size?: number
  paused?: boolean
  wireframe?: boolean
  visible?: boolean
  drag?: number
  dragging?: boolean
}

let renderer: WebGLRenderer
const emblem = createEmblem(true)
let visible = true,
  paused = false,
  ready = false
let last = 0,
  frame = 0,
  settleUntil = 0
const aim = { x: 0, y: 0, spin: 0, dragging: false }
let wireframe = false
const scene = new Scene()
const camera = new PerspectiveCamera(36, 1, 0.1, 100)
camera.position.z = 12.6

function render(now: number) {
  frame = 0
  if (!visible || !renderer) return
  const dt = Math.min((now - last) / 1000, 0.05)
  last = now
  emblem.update(aim, dt, paused, wireframe)
  renderer.render(scene, camera)
  if (!ready) {
    self.postMessage('ready')
    ready = true
  }
  if (!paused || now < settleUntil || emblem.meshMix.value !== Number(wireframe)) {
    frame = requestAnimationFrame(render)
  }
}

self.onmessage = ({ data }: MessageEvent<DrawMessage>) => {
  if (data.canvas) {
    const canvas = data.canvas
    canvas.addEventListener('webglcontextlost', () => self.postMessage('fallback'))
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
    scene.add(emblem.root)
  }
  if (data.size) renderer.setSize(data.size, data.size, false)
  aim.dragging = data.dragging ?? aim.dragging
  if (data.drag) {
    aim.spin += data.drag * 0.012
    settleUntil = performance.now() + 850
  }
  paused = data.paused ?? paused
  wireframe = data.wireframe ?? wireframe
  visible = data.visible ?? visible
  if (!frame && visible && renderer) frame = requestAnimationFrame(render)
}
*/
