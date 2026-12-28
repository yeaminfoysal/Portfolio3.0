// Draws a photo with the characters of this very file. The code comes in from the right, up to an edge.
// There the photo breaks into pixels, and every pixel turns into two characters.
const shader = `#version 300 es
precision highp float;
uniform sampler2D photo, letters, code;
uniform vec2 size, cell, start, span, pointer;
uniform float edge, near, time;
out vec4 color;

float random(vec2 at) {
  return fract(sin(dot(at, vec2(127.1, 311.7))) * 43758.5453);
}
vec4 look(vec2 at, float blur) {
  return textureLod(photo, (at - start) / span, blur);
}
float light(vec4 found) {
  return dot(found.rgb, vec3(0.3, 0.55, 0.15)) / max(found.a, 0.01);
}
// Shades of blue replace the real colors, with more contrast in the details of the face.
vec3 shade(vec2 at, float aura) {
  vec4 found = look(at, 0.0);
  float bright = light(found);
  float tone = bright * 0.78 + (bright - light(look(at, 4.8))) * 1.6;
  vec3 ink = mix(vec3(0.12, 0.26, 0.8), vec3(0.21, 0.44, 1), smoothstep(0.0, 0.34, tone));
  ink = mix(ink, vec3(0.47, 0.76, 1), smoothstep(0.3, 0.62, tone));
  ink = mix(ink, vec3(0.95, 0.99, 1), smoothstep(0.58, 0.92, tone));
  return mix(mix(vec3(0.05, 0.085, 0.24), vec3(0.085, 0.15, 0.42), aura), ink, found.a);
}
void main() {
  vec2 pixel = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
  vec2 spot = floor(pixel / cell);
  vec2 tile = vec2(floor(spot.x / 2.0), spot.y);
  vec2 middle = (tile + 0.5) * cell * vec2(2, 1);

  // How far a tile is on its way from the photo to the code. The edge moves like water.
  float reach = (middle.y - pointer.y) / size.y * 7.0;
  float front = edge + 0.022 * sin(spot.y * 0.31 + time * 0.9) + 0.016 * sin(spot.y * 0.13 - time * 0.6);
  front += near * 0.05 * exp(-reach * reach);
  float turn = clamp((middle.x / size.x - front) * 10.0 + random(tile), 0.0, 1.0);
  float zoom = cell.y * float(textureSize(photo, 0).x) / span.x;
  vec4 block = look(middle, log2(zoom)) * step(0.001, turn);

  // Read the file from line to line. Characters that have only just arrived still change.
  float place = spot.y * ceil(size.x / cell.x) + spot.x;
  float letter = texelFetch(code, ivec2(mod(place, float(textureSize(code, 0).x)), 0), 0).r * 255.0;
  float fresh = 1.0 - smoothstep(0.55, 0.9, turn);
  if (random(spot * 1.7) < fresh) letter = 33.0 + floor(random(spot + floor(time * 9.0)) * 93.0);
  vec2 inside = vec2(mod(letter, 16.0), floor(letter / 16.0)) + fract(pixel / cell);
  float ink = textureLod(letters, inside / vec2(16, 8), 0.0).a;

  vec2 away = pixel / size.x - vec2(0.5, 0.45);
  float aura = exp(-dot(away, away) * 7.0);
  vec2 far = (pixel - pointer) / size.x;
  vec3 tone = shade(pixel, aura) * (1.0 + near * 0.6 * exp(-dot(far, far) * 40.0));
  vec3 written = mix(mix(vec3(0.02, 0.032, 0.08), vec3(0.03, 0.055, 0.15), aura), tone, ink) + tone * 0.36;
  written = mix(written, vec3(0.72, 0.92, 1), ink * fresh * 0.6);
  color = mix(block, vec4(written, 1), smoothstep(0.45, 0.62, turn));
}`

// One triangle that is large enough to cover the whole canvas.
const triangle = `#version 300 es
void main() {
  gl_Position = vec4(vec2(gl_VertexID % 2, gl_VertexID / 2) * 4.0 - 1.0, 0, 1);
}`

export type CodePortrait = NonNullable<Awaited<ReturnType<typeof codePortrait>>>

export async function codePortrait(canvas: HTMLCanvasElement, picture: HTMLImageElement, source: string) {
  const ratio = () => Math.min(devicePixelRatio, 2)
  const size = () => [canvas.clientWidth, canvas.clientHeight].map((side) => Math.round(side * ratio()))
  // Giving a new size to a canvas that has its context already would hold up the page.
  ;[canvas.width, canvas.height] = size()
  const gl = canvas.getContext('webgl2', { antialias: false })
  if (!gl) return
  // The browser only links in the background if this comes first.
  const parallel = gl.getExtension('KHR_parallel_shader_compile')
  const program = gl.createProgram()
  for (const [type, text] of [
    [gl.VERTEX_SHADER, triangle],
    [gl.FRAGMENT_SHADER, shader],
  ] as const) {
    const part = gl.createShader(type)!
    gl.shaderSource(part, text)
    gl.compileShader(part)
    gl.attachShader(program, part)
  }
  gl.linkProgram(program)

  // The photo is decoded and the program is linked while the page keeps moving.
  const font = getComputedStyle(canvas).fontFamily
  const file = await (await fetch(picture.currentSrc)).blob()
  const [photo] = await Promise.all([
    createImageBitmap(file, { resizeWidth: 512, resizeQuality: 'high', premultiplyAlpha: 'premultiply' }),
    document.fonts.load('700 10px ' + font),
  ])
  while (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
    await new Promise(requestAnimationFrame)
  }
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
  gl.useProgram(program)

  const at = (name: string) => gl.getUniformLocation(program, name)
  const [edge, near, time, pointer] = ['edge', 'near', 'time', 'pointer'].map(at)
  const textures = ['photo', 'letters', 'code'].map((name, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.uniform1i(at(name), unit)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, unit ? gl.NEAREST : gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, unit ? gl.NEAREST : gl.LINEAR)
    return gl.TEXTURE0 + unit
  })
  gl.activeTexture(textures[0])
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.activeTexture(textures[2])
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
  const text = source.replace(/\s+/g, ' ').slice(0, gl.getParameter(gl.MAX_TEXTURE_SIZE))
  const bytes = Uint8Array.from(text, (letter) => letter.charCodeAt(0))
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, text.length, 1, 0, gl.RED, gl.UNSIGNED_BYTE, bytes)

  return {
    // Place the photo like the one on the page, and prepare every character at its exact size.
    fit() {
      const [width, height] = ([canvas.width, canvas.height] = size())
      gl.viewport(0, 0, width, height)
      const cell = [Math.round(5 * ratio()), Math.round(8.6 * ratio())]
      const sheet = document.createElement('canvas')
      sheet.width = cell[0] * 16
      sheet.height = cell[1] * 8
      const pen = sheet.getContext('2d')!
      pen.font = `700 ${cell[0] / 0.6}px ${font}`
      pen.textAlign = 'center'
      pen.textBaseline = 'middle'
      for (let i = 33; i < 127; i++) {
        pen.fillText(String.fromCharCode(i), ((i % 16) + 0.5) * cell[0], ((i >> 4) + 0.54) * cell[1])
      }
      gl.activeTexture(textures[1])
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet)
      const scale = Math.max(width / photo.width, height / photo.height)
      const span = [photo.width * scale, photo.height * scale]
      const place = getComputedStyle(picture).objectPosition.split(' ').map(parseFloat)
      gl.uniform2f(at('size'), width, height)
      gl.uniform2f(at('cell'), cell[0], cell[1])
      gl.uniform2f(at('span'), span[0], span[1])
      gl.uniform2f(at('start'), ((width - span[0]) * place[0]) / 100, ((height - span[1]) * place[1]) / 100)
    },
    // The edge and the pointer are parts of the canvas from 0 to 1, and the time is in seconds.
    draw(state: { edge: number; near: number; time: number; x: number; y: number }) {
      gl.uniform1f(edge, state.edge)
      gl.uniform1f(near, state.near)
      gl.uniform1f(time, state.time)
      gl.uniform2f(pointer, state.x * canvas.width, state.y * canvas.height)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}
