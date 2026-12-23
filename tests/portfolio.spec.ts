import { expect, test } from '@playwright/test'

test('portfolio, command palette and project details', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  await page.goto('/')
  await expect(page.locator('h1')).toBeVisible()
  await expect(page.locator('html')).toHaveClass(/lenis/)
  await page.keyboard.press('Control+k')
  const search = page.getByRole('combobox')
  await expect(search).toBeFocused()
  await search.fill('unknown command')
  await expect(page.getByText('No matching commands.')).toBeVisible()
  await search.fill('forma')
  await search.press('Enter')
  await expect(page.getByRole('dialog')).toHaveAccessibleName('Forma Studio')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.getByRole('link', { name: 'View my work' }).click()
  await expect(page.locator('a[aria-current="location"]')).toHaveText('Projects')
  await page.getByRole('button', { name: 'View Echo Audio' }).click()
  await expect(page.getByRole('dialog')).toContainText('headphones')
  await page.getByRole('button', { name: 'Close dialog' }).click()
  await page.locator('.ask-float').click()
  const input = page.getByLabel('Ask a question')
  await input.fill('What tools do you use?')
  await input.press('Enter')
  await expect(page.getByRole('log')).toContainText('TypeScript')
  await input.fill('What projects do you have?')
  await input.press('Enter')
  await expect(page.getByRole('log')).toContainText('Forma Studio')
  await input.fill('Tell me about Orbit')
  await input.press('Enter')
  await page.getByRole('log').getByText('View Orbit').click()
  await expect(page.getByRole('dialog')).toHaveAccessibleName('Orbit')
  await page.keyboard.press('Escape')
  expect(errors).toEqual([])
})

test('responsive layout and reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: width >= 1024 ? 900 : 844 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    const buttons = page.locator('.buttons a')
    await expect(buttons.first()).toBeVisible()
    await expect(page.locator('.poster')).toHaveCSS('opacity', '1')
    await expect(page.locator('.webgl')).toHaveCount(0)
    await expect(page.locator('#projects h2')).toHaveCSS('opacity', '1')
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByLabel('Open navigation').click()
  await page.getByRole('button', { name: 'Experience' }).click()
  await expect(page).toHaveURL(/#experience$/)
  await expect(page.locator('#experience h2')).toBeInViewport()
  await page.getByLabel('Open command palette').click()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#projects$/)
})

test('WebGL loss fallback', async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...args: unknown[]
    ) {
      if (type === 'webgl2') return null
      return Reflect.apply(get, this, [type, ...args])
    } as typeof get
  })
  await page.goto('/')
  await expect(page.locator('html')).toHaveClass(/lenis/)
  await expect(page.locator('.poster')).toHaveCSS('opacity', '1')
  await expect(page.locator('.webgl')).toHaveCount(0)
  await expect(page.locator('.poster')).toHaveJSProperty('complete', true)
})

test('live sculpture renders and pauses', async ({ page }) => {
  await page.goto('/')
  const pause = page.getByLabel('Pause rotation')
  await expect(pause).toBeVisible({ timeout: 15000 })
  await pause.click()
  await expect(page.getByLabel('Resume rotation')).toBeVisible()
  const art = page.locator('.webgl canvas')
  const bounds = await art.boundingBox()
  if (!bounds) throw new Error('No WebGL canvas')
  const x = bounds.x + bounds.width / 2,
    y = bounds.y + bounds.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x - 95, y, { steps: 5 })
  await page.mouse.up()
  await page.getByLabel('Resume rotation').click()
  await expect(pause).toBeVisible()
})

test('web project filters, previews and case studies', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/#projects')
  const section = page.locator('#projects')
  const filters = section.getByRole('group', { name: 'Filter projects' })
  const cards = section.getByRole('article')
  await expect(cards).toHaveCount(6)

  for (const [group, names] of [
    ['Web apps', ['Orbit', 'Relay']],
    ['E-commerce', ['Echo Audio', 'Zest']],
    ['Websites', ['Ridgeline', 'Forma Studio']],
  ] as const) {
    const filter = filters.getByRole('button', { name: group })
    await filter.click()
    await expect(filter).toHaveAttribute('aria-pressed', 'true')
    await expect(cards).toHaveCount(names.length)
    await expect(section.getByRole('status')).toHaveText('02 projects')
    for (const [i, name] of names.entries()) {
      const card = cards.nth(i)
      await expect(card.getByRole('button')).toHaveAccessibleName('View ' + name)
      await card.scrollIntoViewIfNeeded()
      await expect
        .poll(() => card.locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBeGreaterThan(0)
    }
    await cards.last().getByRole('button').press('Enter')
    const dialog = page.getByRole('dialog')
    await expect(dialog).toHaveAccessibleName(names[1])
    await expect(dialog).toContainText('Concept project')
    await expect(dialog.getByRole('link')).toHaveCount(0)
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(cards.last().getByRole('button')).toBeFocused()
    await expect(filter).toHaveAttribute('aria-pressed', 'true')
  }
  await filters.getByRole('button', { name: 'All' }).click()
  await expect(cards).toHaveCount(6)
})
