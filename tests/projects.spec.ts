import { expect, test, type Page } from '@playwright/test'

test.use({ viewport: { width: 1440, height: 900 } })

const cards = (page: Page) => page.locator('#projects').getByRole('article')
const card = (page: Page, name: string) => cards(page).filter({ hasText: name })
const filter = (page: Page, name: string) =>
  page.getByRole('group', { name: 'Filter projects' }).getByRole('button', { name })

async function visit(page: Page) {
  await page.goto('/')
  // The covers turn into drawings once the scripts run, except for those that are in view by then.
  await expect(page.locator('.screen').last()).toHaveAttribute('data-state', 'waiting')
  await page.locator('.project-grid').evaluate((el) =>
    scrollTo({ top: el.getBoundingClientRect().top + scrollY - 130, behavior: 'instant' }),
  )
}
// The width from which the browser starts to move an element between two states of the page.
const startWidth = (page: Page, name: string) =>
  page
    .waitForFunction((name) => {
      const group = document.getAnimations().find((animation) => {
        const effect = animation.effect as KeyframeEffect
        return effect.pseudoElement === `::view-transition-group(${name})`
      })
      return (group?.effect as KeyframeEffect | undefined)?.getKeyframes()[0].width
    }, name)
    .then(async (width) => parseFloat(String(await width.jsonValue())))
const widthOf = (page: Page, name: string) =>
  card(page, name).locator('.screen').evaluate((el) => el.getBoundingClientRect().width)
const settled = (page: Page) => expect(page.locator('html')).not.toHaveAttribute('data-morph')

test('covers light up in view and a lens shows their lines', async ({ page }) => {
  await visit(page)
  const screen = card(page, 'Echo Audio').locator('.screen')
  await expect(screen).toHaveAttribute('data-state', 'lighting')
  await expect(screen).toHaveAttribute('data-state', 'on')
  // The covers further down still wait for their turn.
  await expect(card(page, 'Zest').locator('.screen')).toHaveAttribute('data-state', 'waiting')
  const drawn = await screen.locator('.screen-lines').evaluate((canvas: HTMLCanvasElement) => {
    const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height)
    return data.filter((value, i) => i % 4 === 3 && value > 100).length / (data.length / 4)
  })
  expect(drawn).toBeGreaterThan(0.01)
  expect(drawn).toBeLessThan(0.3)

  const lines = screen.locator('.screen-lines')
  await expect(lines).toBeHidden()
  const { x, y, width, height } = (await screen.boundingBox())!
  await page.mouse.move(x + width / 2, y + height / 2)
  await expect(lines).toBeVisible()
  await page.mouse.move(x + width / 2, y + height + 30)
  await expect(lines).toBeHidden()
})

test('cards glide to new places when the filter changes', async ({ page }) => {
  await visit(page)
  await expect(cards(page).first().locator('.screen')).toHaveAttribute('data-state', 'on')
  const before = await widthOf(page, 'Orbit')
  const start = startWidth(page, 'screen-0')
  await filter(page, 'Web apps').click()
  expect(await start).toBeCloseTo(before, 0)
  await settled(page)
  await expect(cards(page)).toHaveCount(2)
  await expect(filter(page, 'Web apps')).toBeFocused()
  expect(await widthOf(page, 'Orbit')).toBeLessThan(before)
  expect(await widthOf(page, 'Relay')).toBeCloseTo(await widthOf(page, 'Orbit'), 0)

  // A new choice does not wait for the last one.
  for (const name of ['E-commerce', 'Websites', 'All']) await filter(page, name).click()
  await settled(page)
  await expect(cards(page)).toHaveCount(6)
  expect(await widthOf(page, 'Orbit')).toBeCloseTo(before, 0)
})

test('a cover grows into its case study and returns', async ({ page }) => {
  await visit(page)
  const button = card(page, 'Ridgeline').getByRole('button')
  const dialog = page.getByRole('dialog')
  const small = await widthOf(page, 'Ridgeline')
  const opening = startWidth(page, 'cover')
  await button.click()
  expect(await opening).toBeCloseTo(small, 0)
  await expect(dialog).toHaveAccessibleName('Ridgeline')
  await settled(page)
  const large = await dialog.locator('.project-art').evaluate((el) => el.getBoundingClientRect().width)
  expect(large).toBeGreaterThan(small)

  const closing = startWidth(page, 'cover')
  await page.keyboard.press('Escape')
  expect(await closing).toBeCloseTo(large, 0)
  await expect(dialog).toHaveCount(0)
  await expect(button).toBeFocused()
  await settled(page)

  // Closing in the middle of the opening leaves nothing behind.
  await page.keyboard.press('Enter')
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await settled(page)
  await expect(button).toBeFocused()
  await expect(page.locator('html')).not.toHaveClass(/locked/)
})

test('a project opens from the command palette without its card in view', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Control+k')
  await page.getByRole('combobox').fill('Zest')
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toHaveAccessibleName('Zest')
  await expect(dialog.getByRole('img')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
})

test('reduced motion shows finished covers and changes without animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('.project-grid')).toBeVisible()
  for (const state of await page.locator('.screen').evaluateAll((all) => all.map((el) => el.getAttribute('data-state'))))
    expect(state).toBe('on')
  await page.evaluate(() => {
    document.startViewTransition = () => {
      throw new Error('No transition expected')
    }
  })
  await filter(page, 'E-commerce').click()
  await expect(cards(page)).toHaveCount(2)
  await card(page, 'Zest').getByRole('button').click()
  await expect(page.getByRole('dialog')).toHaveAccessibleName('Zest')
})

test('a cover that cannot load shows its description instead', async ({ page }) => {
  await page.route('**/projects/echo*', (route) => route.abort())
  await visit(page)
  const screen = card(page, 'Echo Audio').locator('.screen')
  await expect(screen).toHaveAttribute('data-state', 'on')
  await expect(screen.locator('.screen-lines')).toBeHidden()
  await expect(card(page, 'Echo Audio').getByRole('img')).toHaveAccessibleName(/headphones/i)
})

test('one project leads and the others follow at every width', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#projects')
  const rows = () =>
    cards(page).evaluateAll((all) => {
      const count = new Map<number, number>()
      for (const el of all) {
        const top = Math.round(el.getBoundingClientRect().top / 4)
        count.set(top, (count.get(top) ?? 0) + 1)
      }
      return [...count.values()].join(' ')
    })
  for (const [width, expected] of [
    [320, '1 2 1 2'],
    [768, '1 2 3'],
    [1024, '2 1 3'],
    [1440, '2 1 3'],
  ] as const) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(rows).toBe(expected)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    if (width > 900) expect(await widthOf(page, 'Orbit')).toBeGreaterThan(2 * (await widthOf(page, 'Echo Audio')))
  }
})
