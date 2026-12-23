import { Mesh, PerspectiveCamera, Scene, ShaderMaterial, WebGLRenderer } from 'three'
import { createKnot, fragment, knotCamera, knotRotation, rotateKnot, updateMesh, vertex } from './knot'

export type DrawMessage = {
  canvas?: OffscreenCanvas
  size?: number
  paused?: boolean
  wireframe?: boolean
  visible?: boolean
  drag?: number
}

let renderer: WebGLRenderer
let object: Mesh
let visible = true,
  paused = false,
  ready = false
let elapsed = 0,
  last = 0,
  frame = 0,
  settleUntil = 0
const aim = { x: 0, y: 0, spin: 0 }
const meshMix = { value: 0 }
let wireframe = false
const scene = new Scene()
const camera = new PerspectiveCamera(knotCamera.fov, 1, 0.1, 100)
camera.position.set(...knotCamera.position)

function render(now: number) {
  frame = 0
  if (!visible || !renderer) return
  const dt = ready ? Math.min((now - last) / 1000, 0.05) : 0
  last = now
  if (!paused) elapsed += dt
  updateMesh(meshMix, wireframe, dt)
  rotateKnot(object.rotation, aim, dt, elapsed)
  renderer.render(scene, camera)
  if (!ready) {
    // Let the browser present the first OffscreenCanvas frame before hiding the poster.
    ready = true
    requestAnimationFrame(() => self.postMessage('ready'))
  }
  if (!paused || now < settleUntil || meshMix.value !== Number(wireframe)) {
    frame = requestAnimationFrame(render)
  }
}

self.onmessage = ({ data }: MessageEvent<DrawMessage>) => {
  if (data.canvas) {
    const canvas = data.canvas
    canvas.addEventListener('webglcontextlost', () => self.postMessage('fallback'))
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
    object = new Mesh(
      createKnot(true),
      new ShaderMaterial({ uniforms: { meshMix }, vertexShader: vertex, fragmentShader: fragment }),
    )
    object.rotation.set(...knotRotation)
    scene.add(object)
  }
  if (data.size && (data.canvas || data.size !== renderer.domElement.width)) {
    renderer.setSize(data.size, data.size, false)
  }
  if (data.drag) {
    aim.spin += data.drag * 0.012
    settleUntil = performance.now() + 850
  }
  paused = data.paused ?? paused
  wireframe = data.wireframe ?? wireframe
  visible = data.visible ?? visible
  if (!frame && visible && renderer) frame = requestAnimationFrame(render)
}
