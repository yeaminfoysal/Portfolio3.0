import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { entered } from './entrance'

const about = (page: Page) => page.locator('#about')
const word = (page: Page, name: string) => page.locator('.about-word', { hasText: name })
const slider = (page: Page) => page.getByRole('slider', { name: 'Design and code in the portrait' })

async function visit(page: Page, ready = 'true') {
  await page.goto('/')
  await about(page).evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
  await entered(page, '#about [data-enter]')
  await expect(about(page)).toHaveAttribute('data-ready', ready)
}
// How much of the portrait is a photo, from 0 to 1.
const share = (page: Page) =>
  page
    .locator('.portrait-bar')
    .evaluate((el) => Number(getComputedStyle(el).getPropertyValue('--share')))
const point = async (page: Page, x: number, y: number) => {
  const box = (await page.locator('.portrait-view').boundingBox())!
  return { x: box.x + box.width * x, y: box.y + box.height * y }
}
// The suit is almost black in the photo and blue in the code. This looks at the pixels on the screen.
async function drawnIn(page: Page, side: 'left' | 'right') {
  const { x, y } = await point(page, side === 'left' ? 0.24 : 0.76, 0.7)
  const picture = await page.screenshot({ clip: { x: x - 20, y: y - 20, width: 40, height: 40 } })
  const blue = await page.evaluate(async (data) => {
    const blob = await (await fetch('data:image/png;base64,' + data)).blob()
    const context = new OffscreenCanvas(40, 40).getContext('2d')!
    context.drawImage(await createImageBitmap(blob), 0, 0, 40, 40)
    const pixels = context.getImageData(0, 0, 40, 40).data
    return pixels.reduce((sum, value, i) => sum + [-value, 0, value, 0][i % 4], 0) / 1600
  }, picture.toString('base64'))
  return blue > 40 ? 'code' : 'photo'
}
const drawn = async (page: Page) => [await drawnIn(page, 'left'), await drawnIn(page, 'right')]

test.describe('with a mouse', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('the code takes over the photo and gives one half back', async ({ page }) => {
    await visit(page)
    expect(await share(page)).toBeCloseTo(1, 1)
    await expect.poll(() => share(page), { intervals: [60] }).toBeLessThan(0.01)
    await expect.poll(() => share(page)).toBe(0.5)
    expect(await drawn(page)).toEqual(['photo', 'code'])
    // The characters come from the file that draws them.
    const [first] = readFileSync('components/code-portrait.ts', 'utf8').split(/\r?\n/)
    expect(await page.content()).toContain(first)
  })

  test('the edge follows the mouse and stays where it was clicked', async ({ page }) => {
    await visit(page)
    const far = await point(page, 0.9, 0.5)
    const close = await point(page, 0.3, 0.5)
    await page.mouse.move(far.x, far.y)
    await expect.poll(() => share(page)).toBeCloseTo(0.9, 2)
    await page.mouse.move(close.x, close.y)
    await expect.poll(() => share(page)).toBeCloseTo(0.3, 2)
    await page.mouse.move(5, 5)
    await expect.poll(() => share(page)).toBe(0.5)
    await page.mouse.click(close.x, close.y)
    await page.mouse.move(5, 5)
    await expect(slider(page)).toHaveValue('30')
    // Without the click it would be back in the middle by now.
    await page.waitForTimeout(500)
    await expect.poll(() => share(page)).toBeCloseTo(0.3, 2)
  })

  test('the words of the text show the whole portrait as a photo or as code', async ({ page }) => {
    await visit(page)
    await word(page, 'code').hover()
    await expect.poll(() => share(page)).toBe(0)
    expect(await drawn(page)).toEqual(['code', 'code'])
    await word(page, 'design').hover()
    await expect.poll(() => share(page)).toBe(1)
    expect(await drawn(page)).toEqual(['photo', 'photo'])
    await page.mouse.move(5, 5)
    await expect.poll(() => share(page)).toBe(0.5)

    await word(page, 'code').click()
    await page.mouse.move(5, 5)
    await expect(slider(page)).toHaveValue('0')
    await word(page, 'code').click()
    await expect(slider(page)).toHaveValue('50')
  })

  test('the edge moves with the keyboard, and at once with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await visit(page)
    await expect.poll(() => share(page)).toBe(0.5)
    await expect.poll(() => drawn(page)).toEqual(['photo', 'code'])
    const still = await page.locator('.portrait-view').screenshot()
    await page.waitForTimeout(400)
    expect(still.equals(await page.locator('.portrait-view').screenshot())).toBe(true)

    await slider(page).press('ArrowRight')
    await expect(slider(page)).toHaveAttribute('aria-valuetext', '55% design, 45% code')
    expect(await page.evaluate(() => new Promise(requestAnimationFrame)).then(() => share(page))).toBe(0.55)
    await slider(page).press('Home')
    await expect(slider(page)).toHaveAttribute('aria-valuetext', '0% design, 100% code')
    await expect.poll(() => drawn(page)).toEqual(['code', 'code'])
  })

  test('the letters rest while the ambient effects are paused', async ({ page }) => {
    await visit(page)
    await slider(page).press('ArrowLeft')
    await expect.poll(() => share(page)).toBe(0.45)
    const moves = async () => {
      const before = await page.locator('.portrait-view').screenshot()
      await page.waitForTimeout(400)
      return !before.equals(await page.locator('.portrait-view').screenshot())
    }
    expect(await moves()).toBe(true)
    await page.keyboard.press('Control+k')
    await page.getByRole('combobox').fill('pause ambient')
    await page.getByRole('option').click()
    await expect(page.getByRole('dialog')).toBeHidden()
    await expect.poll(moves).toBe(false)
  })

  test('the portrait stays a photo without WebGL', async ({ page }) => {
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        type: string,
        ...args: unknown[]
      ) {
        if (type !== 'webgl2') return Reflect.apply(get, this, [type, ...args])
        this.dataset.refused = 'true'
        return null
      } as typeof get
    })
    await visit(page, 'false')
    await expect(page.locator('.portrait-view canvas')).toHaveAttribute('data-refused', 'true')
    await word(page, 'code').hover()
    await expect(slider(page)).toHaveCount(0)
    expect(await drawn(page)).toEqual(['photo', 'photo'])
  })
})

test.describe('on a phone', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })

  test('a finger moves the edge and still scrolls the page', async ({ page }) => {
    await visit(page)
    const client = await page.context().newCDPSession(page)
    const swipe = async (from: { x: number; y: number }, to: { x: number; y: number }) => {
      const at = (part: number) => [
        { x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part },
      ]
      await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(0) })
      for (let i = 1; i <= 10; i++) {
        await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(i / 10) })
      }
      await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    }
    const top = () => page.evaluate(() => Math.round(scrollY))
    const start = await top()
    await swipe(await point(page, 0.5, 0.5), await point(page, 0.2, 0.52))
    await expect(slider(page)).toHaveValue('20')
    await expect.poll(() => share(page)).toBeCloseTo(0.2, 2)
    expect(await top()).toBe(start)
    await swipe(await point(page, 0.7, 0.8), await point(page, 0.7, 0.4))
    await expect.poll(top).toBeGreaterThan(start + 80)
    await expect.poll(() => share(page)).toBeCloseTo(0.2, 2)
    await word(page, 'design').tap()
    await expect(slider(page)).toHaveValue('100')
  })
})
