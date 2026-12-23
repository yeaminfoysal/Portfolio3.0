import { test, expect } from '@playwright/test'

test('code lab links, parameters, pause and copy', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/')
  await expect(page.locator('html')).toHaveClass(/lenis/)
  await page.getByRole('link', { name: 'Code Lab' }).click()
  const lab = page.locator('#lab')
  await expect(lab.locator('.lab-frame')).toHaveClass(/in-view/)
  const source = lab.locator('code')
  await expect(source).toContainText('function wave(')
  await lab.getByLabel('Pause sketch').click()
  const slider = lab.getByRole('slider')
  await slider.press('End')
  await expect(slider).toHaveValue('8')
  await expect(source).toContainText('k = 8')
  await lab.getByLabel('Copy JavaScript function').click()
  const normalize = (text: string) => text.replace(/\r\n/g, '\n').trim()
  await expect
    .poll(async () => normalize(await page.evaluate(() => navigator.clipboard.readText())))
    .toBe(normalize((await source.textContent())!))
  await lab.getByRole('button', { name: 'Helix' }).click()
  await expect(source).toContainText('function helix(')
  await lab.getByRole('button', { name: 'Bloom' }).click()
  await expect(source).toContainText('function bloom(')
  await expect(source).toContainText('k = 8')
  await lab.getByLabel('Reset frequency').click()
  await expect(slider).toHaveValue('3')
  await lab.getByLabel('Play sketch').click()
  await expect(lab.getByLabel('Pause sketch')).toBeVisible()
  await page.keyboard.press('Control+k')
  await page.getByRole('combobox').fill('code lab')
  await expect(page.getByRole('option')).toHaveCount(1)
})

test('mobile lab remains usable without animation and redraws after a parameter change', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#lab')
  const canvas = page.locator('#lab canvas')
  await expect(canvas).toBeInViewport()
  await expect(page.getByLabel('Pause sketch')).toHaveCount(0)
  const pixels = () => canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL())
  await expect
    .poll(() =>
      canvas.evaluate((c: HTMLCanvasElement) => {
        const rgba = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data
        return rgba.some((value) => value > 0)
      }),
    )
    .toBe(true)
  const before = await pixels()
  await page.locator('#frequency').press('ArrowRight')
  await expect.poll(async () => (await pixels()) !== before).toBe(true)
  await expect(page.locator('#lab code')).toContainText('k = 4')
  expect(await page.locator('.source pre').evaluate((p) => p.scrollWidth <= p.clientWidth)).toBe(true)
})

test('inspect the YF emblem mesh on a paused model', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Pause rotation').click()
  const toggle = page.getByRole('button', { name: 'Wireframe' })
  await toggle.focus()
  const art = page.locator('.webgl canvas')
  await expect(art).toBeVisible()
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await toggle.press('Enter')
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  await toggle.press('Space')
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
})

test('the YF mark replays on focus and the terminal line fits', async ({ page }) => {
  await page.goto('/')
  const mark = page.locator('.brand .mark-fill').first()
  await expect(page.locator('html')).toHaveClass(/lenis/)
  await expect(page.locator('.brand .mark-light')).toHaveAttribute('transform', /124/)
  await page.getByRole('link', { name: 'YF home' }).focus()
  await expect.poll(() => mark.evaluate((el) => Number(getComputedStyle(el).opacity))).toBeLessThan(0.9)
  await expect(mark).toHaveCSS('opacity', '1')
  const label = page.locator('.hero-copy .prompt b')
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 844 })
    expect(await label.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
  }
})
