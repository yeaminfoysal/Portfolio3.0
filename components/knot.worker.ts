import { PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import { knotCamera, type Finish } from './knot'
import { createKnotScene } from './knot-scene'

export type DrawMessage = {
  canvas?: OffscreenCanvas
  size?: number
  paused?: boolean
  finish?: Finish
  visible?: boolean
  drag?: number
}

let renderer: WebGLRenderer
let knot: ReturnType<typeof createKnotScene>
let visible = true,
  paused = false,
  ready = false
let last = 0,
  frame = 0
const aim = { x: 0, y: 0, spin: 0 }
let finish: Finish = 'glass'
const scene = new Scene()
const camera = new PerspectiveCamera(knotCamera.fov, 1, 0.1, 100)
camera.position.set(...knotCamera.position)

function render(now: number) {
  frame = 0
  if (!visible || !renderer) return
  const dt = ready ? Math.min((now - last) / 1000, 0.05) : 0
  last = now
  const moving = knot.update(aim, dt, paused, finish)
  renderer.render(scene, camera)
  if (!ready) {
    // Let the browser present the first OffscreenCanvas frame before hiding the poster.
    ready = true
    requestAnimationFrame(() => self.postMessage('ready'))
  }
  if (!paused || moving) {
    frame = requestAnimationFrame(render)
  }
}

self.onmessage = ({ data }: MessageEvent<DrawMessage>) => {
  if (data.canvas) {
    const canvas = data.canvas
    canvas.addEventListener('webglcontextlost', () => self.postMessage('fallback'))
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
    knot = createKnotScene(true)
    scene.add(knot.root)
  }
  if (data.size && (data.canvas || data.size !== renderer.domElement.width)) {
    renderer.setSize(data.size, data.size, false)
  }
  if (data.drag) aim.spin += data.drag * 0.012
  paused = data.paused ?? paused
  finish = data.finish ?? finish
  visible = data.visible ?? visible
  if (!frame && visible && renderer) frame = requestAnimationFrame(render)
}
