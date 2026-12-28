// How strong a line is for the difference between the light on its two sides, from 0 to 1.
const ramp = Uint8ClampedArray.from({ length: 256 }, (_, i) =>
  Math.round(255 * Math.min(1, Math.max(0, i / 255 - 0.045) * 2.7) ** 0.8),
)

// Turn a picture into a drawing of its edges: the more a pixel differs from its neighbors, the
// brighter the line. This works for any screenshot, so new covers need no extra files.
export function drawLines(picture: HTMLImageElement, canvas: HTMLCanvasElement, color: string) {
  // Without a layout, for example while a filter hides it, the picture has no width.
  const width = Math.min(picture.naturalWidth, (picture.clientWidth || 400) * 2)
  const height = Math.round((width * picture.naturalHeight) / picture.naturalWidth)
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(picture, 0, 0, width, height)
  const image = ctx.getImageData(0, 0, width, height)
  const { data } = image
  const light = new Float32Array(width * height)
  for (let i = 0, at = 0; i < light.length; i++, at += 4) {
    light[i] = data[at] * 0.35 + data[at + 1] * 0.5 + data[at + 2] * 0.15
  }
  data.fill(0)
  for (let y = 1; y < height - 1; y++) {
    for (let i = y * width + 1; i < (y + 1) * width - 1; i++) {
      const above = i - width
      const below = i + width
      const falling = light[below + 1] - light[above - 1]
      const rising = light[above + 1] - light[below - 1]
      const across = falling + rising + 2 * (light[i + 1] - light[i - 1])
      const down = falling - rising + 2 * (light[below] - light[above])
      data[i * 4 + 3] = ramp[Math.min(255, Math.sqrt(across * across + down * down) / 4) | 0]
    }
  }
  ctx.putImageData(image, 0, 0)
  ctx.globalCompositeOperation = 'source-in'
  ctx.fillStyle = color
  ctx.fillRect(0, 0, width, height)
}

// The light a screen throws into the room: its colors without any detail.
export function paintGlow(picture: HTMLImageElement, canvas: HTMLCanvasElement) {
  canvas.width = 40
  canvas.height = 24
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(picture, 0, 0, 40, 24)
}
