import { expect, test, type Page } from '@playwright/test'
import { easings, toCss } from '../components/easing'

test.use({ viewport: { width: 1440, height: 1000 } })

const bench = (page: Page) => page.locator('.services')
const cursor = (page: Page) => page.locator('.services-cursor')
const handle = (page: Page, name: string) => page.getByRole('slider', { name })
const place = (page: Page) =>
  page.locator('.move-card').evaluate((card: HTMLElement) => +card.style.getPropertyValue('--p'))

async function visit(page: Page) {
  await page.goto('/')
  await bench(page).evaluate((el) =>
    scrollTo({ top: el.getBoundingClientRect().top + scrollY - 100, behavior: 'instant' }),
  )
  // The entrance moves the handles. It starts a moment after the page has loaded, and only in view.
  const opacity = () =>
    page.locator('.service').evaluateAll((cards) => {
      const inView = cards.filter((card) => card.getBoundingClientRect().top < innerHeight / 2)
      return Math.min(...inView.map((card) => +getComputedStyle(card).opacity))
    })
  const still = await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  if (!still) await expect.poll(opacity, { intervals: [50] }).toBeLessThan(1)
  await expect.poll(opacity, { intervals: [50] }).toBe(1)
}
async function drag(page: Page, name: string, dx: number, dy: number) {
  const box = (await handle(page, name).boundingBox())!
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + dx, y + dy, { steps: 8 })
  await page.mouse.up()
}
// The corner of every copy of the card, in pixels of the original, and the colors they have.
const copies = (page: Page) =>
  page.locator('.services .show').evaluateAll((cards) => {
    const styles = cards.map((card) => getComputedStyle(card))
    const corner = (css: CSSStyleDeclaration) =>
      Math.round((parseFloat(css.borderTopLeftRadius) / parseFloat(css.fontSize)) * 16)
    return { corners: styles.map(corner), colors: new Set(styles.map((css) => css.backgroundColor)).size }
  })

test('a new corner and color reach every copy of the card', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await visit(page)
  await expect(cursor(page)).toHaveCount(0)
  expect(await copies(page)).toEqual({ corners: [22, 22, 22, 22, 22], colors: 1 })
  const corner = handle(page, 'Corner radius')
  await corner.press('ArrowRight')
  await corner.press('Shift+ArrowUp')
  await expect(corner).toHaveAttribute('aria-valuetext', '28 pixels')
  await expect.poll(() => copies(page)).toEqual({ corners: [28, 28, 28, 28, 28], colors: 1 })
  await corner.press('Home')
  await expect(corner).toHaveAttribute('aria-valuenow', '0')
  await corner.press('End')
  await expect(corner).toHaveAttribute('aria-valuenow', '48')

  await handle(page, 'Color').fill('40')
  await expect(page.locator('.mini')).toHaveCSS('background-color', 'oklch(0.925 0.035 40)')
  await expect.poll(async () => (await copies(page)).colors).toBe(1)
})

test('the small page lays itself out for every width', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await visit(page)
  const edge = handle(page, 'Page width')
  await edge.press('Home')
  const seen: string[] = []
  for (let i = 0; i < 10; i++) {
    seen.push((await edge.getAttribute('aria-valuetext'))!)
    const wrong = await page.locator('.mini').evaluate((mini) => {
      const parts = [...mini.children].map((el) => ({ el, box: el.getBoundingClientRect() }))
      const name = (el: Element) => el.className + ' ' + (el.textContent ?? '').slice(0, 12)
      const meet = parts.flatMap(({ el, box: a }, n) =>
        parts
          .slice(n + 1)
          .filter(({ box: b }) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom)
          .map((other) => name(el) + ' meets ' + name(other.el)),
      )
      const cut = [...mini.querySelectorAll('.mini-nav, .mini-copy, .show-text')]
        .filter((el) => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
        .map((el) => name(el) + ' is cut')
      return [...meet, ...cut]
    })
    expect(wrong, seen[i]).toEqual([])
    await edge.press('Shift+ArrowRight')
  }
  expect(seen.map((text) => text.split(', ')[1])).toEqual([
    ...Array(3).fill('phone'),
    ...Array(3).fill('tablet'),
    ...Array(4).fill('desktop'),
  ])
})

test('the frames follow the curve that the code describes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await visit(page)
  for (const { name, curve } of easings) {
    const preset = page.getByRole('button', { name, exact: true })
    await preset.click()
    await expect(preset).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('.plot-code')).toHaveText(toCss(curve))
    // Compare every frame with what the browser makes of the same line of CSS.
    const errors = await page.evaluate((easing) => {
      const ghosts = [...document.querySelectorAll<HTMLElement>('.move-ghost')]
      const run = document.body.animate(null, { duration: 1200, easing, fill: 'both' })
      run.pause()
      const gaps = ghosts.map((ghost, i) => {
        run.currentTime = (i / (ghosts.length - 1)) * 1200
        return Math.abs(run.effect!.getComputedTiming().progress! - +ghost.style.getPropertyValue('--p'))
      })
      run.cancel()
      return gaps.filter((gap) => gap > 0.002)
    }, toCss(curve))
    expect(errors, name).toEqual([])
  }
  expect(await place(page)).toBe(1)
})

test('the YF cursor demonstrates the controls until a visitor takes over', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await visit(page)
  const corner = handle(page, 'Corner radius')
  await expect(bench(page)).toHaveAttribute('data-holding', 'draw')
  await expect(corner).not.toHaveAttribute('aria-valuenow', '22')

  // It waits while the mouse is over a control, and goes on when the mouse leaves.
  await handle(page, 'Color').hover()
  await expect(cursor(page)).toHaveText('Your turn')
  await expect(bench(page)).not.toHaveAttribute('data-holding')
  const color = await handle(page, 'Color').inputValue()
  await page.mouse.move(5, 500)
  await expect(cursor(page)).toHaveText('YF')
  await expect(handle(page, 'Color')).not.toHaveValue(color, { timeout: 9000 })

  await drag(page, 'Corner radius', 300, -300)
  await expect(corner).toHaveAttribute('aria-valuetext', '0 pixels')
  await expect(cursor(page)).toHaveAttribute('data-on', 'false')
  await expect.poll(async () => (await copies(page)).corners).toEqual([0, 0, 0, 0, 0])
  await drag(page, 'Page width', -2000, 0)
  await expect(handle(page, 'Page width')).toHaveAttribute('aria-valuetext', '390 pixels, phone')

  await page.getByRole('button', { name: 'Play the YF cursor' }).click()
  await page.mouse.move(5, 500)
  await expect(bench(page)).toHaveAttribute('data-holding', /\w/)
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  await expect(cursor(page)).toHaveAttribute('data-on', 'false')
  expect(errors).toEqual([])
})

test('a bent curve is shown in action and then rests', async ({ page }) => {
  await visit(page)
  await drag(page, 'How the card leaves', -40, -70)
  await expect(page.locator('.plot-code')).toHaveText(/^cubic-bezier\(0\.\d+, 0\.\d+, 0\.24, 1\)$/)
  await expect(page.locator('.plot-presets [aria-pressed="true"]')).toHaveCount(0)
  await expect.poll(() => place(page), { intervals: [50] }).toBeLessThan(0.5)
  await expect.poll(() => place(page), { intervals: [50] }).toBe(1)
  await handle(page, 'How the card arrives').press('ArrowDown')
  await expect(page.locator('.plot-code')).toHaveText(/, 0\.98\)$/)
})

test.describe('on a phone', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })

  test('a finger moves the handles and still scrolls the page', async ({ page }) => {
    await visit(page)
    const client = await page.context().newCDPSession(page)
    const swipe = async (selector: string, dx: number, dy: number) => {
      const box = (await page.locator(selector).boundingBox())!
      const at = (part: number) => [
        { x: box.x + box.width / 2 + dx * part, y: box.y + box.height / 2 + dy * part },
      ]
      await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(0) })
      for (let i = 1; i <= 10; i++) {
        await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(i / 10) })
      }
      await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    }
    const top = () => page.evaluate(() => Math.round(scrollY))
    const start = await top()
    await swipe('.draw-corner', -40, 40)
    await expect(handle(page, 'Corner radius')).toHaveAttribute('aria-valuetext', '48 pixels')
    await expect(page.getByRole('button', { name: 'Play the YF cursor' })).toBeVisible()
    expect(await top()).toBe(start)
    await swipe('.draw-card .show-art', 0, -200)
    await expect.poll(top).toBeGreaterThan(start + 100)
    await page.locator('.build').evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }))
    await swipe('.build-edge', -300, 0)
    await expect(handle(page, 'Page width')).toHaveAttribute('aria-valuetext', '390 pixels, phone')
  })
})
