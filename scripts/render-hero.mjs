import { readFile } from 'node:fs/promises'
import { stripTypeScriptTypes } from 'node:module'
import { chromium } from '@playwright/test'
import sharp from 'sharp'

// Load the actual shader and geometry locally, without starting the Next.js server.
const three = new URL(import.meta.resolve('three'))
const modules = new Map([
  ['/three.js', await readFile(three)],
  ['/three.core.js', await readFile(new URL('three.core.js', three))],
  ['/knot.js', stripTypeScriptTypes(await readFile('components/knot.ts', 'utf8'))],
])
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage()
  await page.route('**/*', (route) => {
    const path = new URL(route.request().url()).pathname
    if (path === '/') {
      return route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><script type="importmap">{"imports":{"three":"/three.js"}}</script>',
      })
    }
    const body = modules.get(path)
    return body ? route.fulfill({ contentType: 'text/javascript', body }) : route.abort()
  })
  await page.goto('http://localhost/')
  for (const [file, width, compact] of [['hero.webp', 1080, false], ['hero-small.webp', 640, true]]) {
    const png = await page.evaluate(async ({ width, compact }) => {
      const { Mesh, PerspectiveCamera, Scene, ShaderMaterial, WebGLRenderer } = await import('three')
      const { createKnot, fragment, knotCamera, knotRotation, vertex } = await import('/knot.js')
      const camera = new PerspectiveCamera(knotCamera.fov, 1, 0.1, 100)
      camera.position.set(...knotCamera.position)
      const mesh = new Mesh(
        createKnot(compact),
        new ShaderMaterial({
          uniforms: { meshMix: { value: 0 }, scatter: { value: 0 }, time: { value: 0 } },
          vertexShader: vertex,
          fragmentShader: fragment,
        }),
      )
      mesh.rotation.set(...knotRotation)
      const renderer = new WebGLRenderer({ alpha: true, antialias: true })
      renderer.setSize(width * 2, width * 2)
      renderer.render(new Scene().add(mesh), camera)
      return renderer.domElement.toDataURL().split(',')[1]
    }, { width, compact })
    await sharp(Buffer.from(png, 'base64'))
      .resize(width)
      .webp({ quality: 95, smartSubsample: true })
      .toFile('public/' + file)
  }
} finally {
  await browser.close()
}
