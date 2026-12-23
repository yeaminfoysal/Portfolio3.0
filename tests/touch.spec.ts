import { test, expect } from '@playwright/test'

test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })

test('swiping over the sculpture preserves vertical page scrolling', async ({ page }) => {
  await page.goto('/')
  const art = page.locator('.webgl canvas')
  await expect(art).toBeVisible({ timeout: 15000 })
  await page.getByRole('button', { name: 'Pause rotation' }).tap()
  await expect(page.getByRole('button', { name: 'Resume rotation' })).toBeVisible()
  const client = await page.context().newCDPSession(page)
  const box = await art.boundingBox()
  if (!box) throw new Error('Missing interactive canvas')
  const x = box.x + box.width * 0.7,
    y = box.y + box.height * 0.55
  async function swipe(dx: number, dy: number) {
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
    for (let i = 1; i <= 10; i++) {
      await client.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: x + (dx * i) / 10, y: y + (dy * i) / 10 }],
      })
    }
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  }
  const before = await art.screenshot()
  await swipe(-140, 0)
  await expect.poll(async () => before.equals(await art.screenshot())).toBe(false)
  expect(await page.evaluate(() => scrollY)).toBeLessThan(4)
  await swipe(0, -160)
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(40)
})
