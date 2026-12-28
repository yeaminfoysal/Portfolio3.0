import { expect, test, type Locator } from '@playwright/test'

// Compare the drawn pixels, not just the canvas element's position.
async function pixelsChange(canvas: Locator) {
  return canvas.evaluate(async (el: HTMLCanvasElement) => {
    const before = el.toDataURL()
    await new Promise((resolve) => setTimeout(resolve, 220))
    return before !== el.toDataURL()
  })
}

test('the orbit and flowing wave follow the hero pause control', async ({ page }) => {
  await page.goto('/')
  const wave = page.locator('canvas.contours')
  const trail = page.locator('.hero-depth > .orbit-rails .comet')
  await expect(page.getByLabel('Pause rotation')).toBeVisible({ timeout: 15000 })
  await expect.poll(() => pixelsChange(wave)).toBe(true)
  const offset = await trail.evaluate((el) => getComputedStyle(el).strokeDashoffset)
  await expect(trail).not.toHaveCSS('stroke-dashoffset', offset)
  await page.getByLabel('Pause rotation').click()
  await expect(trail).toHaveCSS('animation-play-state', 'paused')
  await expect.poll(() => pixelsChange(wave)).toBe(false)
  await page.getByLabel('Resume rotation').click()
  await expect(trail).toHaveCSS('animation-play-state', 'running')
  await expect.poll(() => pixelsChange(wave)).toBe(true)
})

test('wireframes, ripples and background circuits follow the ambient effects command', async ({
  page,
}) => {
  await page.goto('/#stats')
  const icons = page.locator('.metric canvas')
  await expect(icons).toHaveCount(3)
  for (const icon of await icons.all()) await expect.poll(() => pixelsChange(icon)).toBe(true)
  await page.keyboard.press('Control+k')
  await page.getByRole('combobox').fill('pause ambient')
  await page.getByRole('option').click()
  await expect(page.locator('.dust')).toHaveCSS('animation-play-state', 'paused')
  for (const icon of await icons.all()) expect(await pixelsChange(icon)).toBe(false)
  await page.locator('#about').evaluate((s) => s.scrollIntoView())
  const firstRing = page.locator('.halo i').first()
  await expect(firstRing).toHaveCSS('animation-play-state', 'paused')
  await page.keyboard.press('Control+k')
  await page.getByRole('combobox').fill('resume ambient')
  await page.getByRole('option').click()
  await expect(firstRing).toHaveCSS('animation-play-state', 'running')
  await expect(page.locator('.traces .packet').first()).toHaveCSS('animation-play-state', 'running')
  await expect(page.locator('#home .comet').first()).toHaveCSS('animation-play-state', 'paused')
})

test('reduced motion keeps the illustrations still and the new effects out of the way', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/#stats')
  const globe = page.locator('.wireframe').first()
  await expect
    .poll(() =>
      globe.evaluate((el: HTMLCanvasElement) =>
        el
          .getContext('2d')!
          .getImageData(0, 0, el.width, el.height)
          .data.some((n) => n > 0),
      ),
    )
    .toBe(true)
  expect(await pixelsChange(globe)).toBe(false)
  await expect(page.locator('.effects')).toBeHidden()
  for (const selector of ['.halo i', '.comet', '.dust', '.floating-cap', '.trails', '.horizon i']) {
    await expect(page.locator(selector).first()).toHaveCSS('animation-name', 'none')
  }
})
