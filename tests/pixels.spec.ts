import { expect, test, type Page } from '@playwright/test'

const layers = [0, 1, 2, 3]
const sizes = (page: Page) => page.locator('.layer-2 [data-node] span').allTextContents()
// The numbers of the layers that say they ran again.
const ranAgain = (page: Page) =>
  page.locator('#pixels .layer-name').filter({ hasText: 'ran again' }).locator('b').allTextContents()

test('the finished card opens into four layers and every edit reruns the right ones', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  const section = page.locator('#pixels')
  const status = section.getByRole('status')
  const views = page.getByRole('group', { name: 'Layer view' })
  const frames = section.locator('.ferry-frame')
  const property = (name: string) => section.getByRole('group', { name, exact: true })
  await expect(views.getByRole('button', { name: 'Pixels' })).toHaveAttribute('aria-pressed', 'true')
  await section.locator('.pixels-stage').scrollIntoViewIfNeeded()
  await expect(views.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true')
  const row = await sizes(page)
  expect(row).toHaveLength(6)

  await property('flex-direction').getByRole('button', { name: 'column' }).click()
  await expect(status).toHaveText('Layout and paint ran again.')
  expect(await ranAgain(page)).toEqual(['3', '4'])
  await expect(frames).toHaveCount(2)
  await expect(frames).toHaveCount(1)
  const column = await sizes(page)
  expect(column).not.toEqual(row)

  await property('background').getByRole('button', { name: 'Green' }).click()
  await expect(status).toContainText('Only paint ran again.')
  expect(await ranAgain(page)).toEqual(['4'])
  await expect(frames).toHaveCount(1)
  await expect(section.locator('.ferry')).toHaveAttribute('data-color', '2')
  expect(await sizes(page)).toEqual(column)

  await property('transform').getByRole('button', { name: 'rotate(-7deg)' }).click()
  await expect(status).toContainText('No layout and no paint.')
  expect(await ranAgain(page)).toEqual([])
  expect(await sizes(page)).toEqual(column)

  // An edit that the open layer would not show brings the whole stack back.
  await views.getByRole('button', { name: 'Source' }).click()
  await property('flex-direction').getByRole('button', { name: 'row' }).click()
  await expect(views.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true')
  await property('flex-direction').getByRole('button', { name: 'column' }).click()
  await property('flex-direction').getByRole('button', { name: 'row' }).click()
  await expect(frames).toHaveCount(1)
  await expect.poll(() => sizes(page)).toEqual(row)
  expect(errors).toEqual([])
})

test('the tour of the layers pauses and resumes', async ({ page }) => {
  await page.goto('/#pixels')
  const section = page.locator('#pixels')
  const views = page.getByRole('group', { name: 'Layer view' })
  await expect(views.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true')
  const pose = () =>
    section.evaluate((el) => [
      el.querySelector<HTMLElement>('.pixels-space')!.style.transform,
      el.querySelector<HTMLElement>('.tree button[data-on="true"]')!.dataset.node,
    ])
  const first = await pose()
  await expect.poll(async () => (await pose())[1], { timeout: 6000 }).not.toBe(first[1])
  await section.getByRole('button', { name: 'Pause layer animation' }).click()
  // The stack still leans towards the pointer. Move it away and let the spring settle.
  await page.mouse.move(2, 400)
  await page.waitForTimeout(2500)
  const still = await pose()
  await page.waitForTimeout(3000)
  expect(await pose()).toEqual(still)
  await expect(section.locator('.harbor-boat')).toHaveCSS('animation-play-state', 'paused')
  await section.getByRole('button', { name: 'Play layer animation' }).click()
  await expect.poll(async () => (await pose())[1], { timeout: 6000 }).not.toBe(still[1])
  expect((await pose())[0]).not.toBe(still[0])
})

test('an element can be traced from the keyboard with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByLabel('Open command palette').click()
  await page.getByRole('combobox').fill('dom tree')
  await page.getByRole('option').click()
  await expect(page).toHaveURL(/#pixels$/)
  const section = page.locator('#pixels')
  const views = page.getByRole('group', { name: 'Layer view' })
  const traced = section.locator('[data-node][data-on="true"]')
  await expect(views.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true')
  await expect(section.getByRole('button', { name: /layer animation/ })).toHaveCount(0)
  await expect(traced).toHaveCount(0)

  await section.getByRole('button', { name: 'rotate(-7deg)' }).press('Tab')
  for (const id of ['article', 'img', 'div', 'h3', 'p', 'button']) {
    await expect(section.getByRole('button', { name: 'Trace ' + id, exact: true })).toBeFocused()
    for (const layer of layers) {
      await expect(section.locator(`.layer-${layer} [data-node='${id}']`).first()).toHaveAttribute('data-on', 'true')
    }
    expect(new Set(await traced.evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.node)))).toEqual(
      new Set([id]),
    )
    await expect(section.locator('.beam[data-on="true"]')).toHaveCount(3)
    await page.keyboard.press('Tab')
  }
  await expect(views.getByRole('button', { name: 'All' })).toBeFocused()

  // With no animation to wait for, the new card replaces the old one at once.
  const row = await sizes(page)
  await section.getByRole('button', { name: 'column' }).click()
  await expect(section.locator('.ferry-frame')).toHaveCount(1)
  await expect(section.locator('.paint-edge')).toHaveCount(0)
  expect(await sizes(page)).not.toEqual(row)

  // The nodes of a tree that is not on screen cannot take focus.
  await views.getByRole('button', { name: 'Source' }).click()
  await section.getByRole('button', { name: 'rotate(-7deg)' }).press('Tab')
  await expect(views.getByRole('button', { name: 'All' })).toBeFocused()
})

test('the layers line up with their beams and stay on screen at every width', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#pixels')
  await expect(page.locator('#pixels .beam')).toHaveCount(18)
  for (const width of [320, 390, 760, 768, 1024, 1120, 1121, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    const misses = () =>
      page.locator('.pixels-scene').evaluate((scene) => {
        const problems: string[] = []
        for (const layer of scene.querySelectorAll('.layer')) {
          const box = layer.getBoundingClientRect()
          if (box.left < 0 || box.right > innerWidth) problems.push(layer.className)
        }
        // The beam between a tree node and its layout box starts at the middle of the node.
        const beams = [...scene.querySelectorAll('.beam')]
        const nodes = [...scene.querySelectorAll('.tree button')]
        nodes.forEach((node, i) => {
          const from = document.createElement('i')
          from.style.cssText = 'position:absolute;left:0;top:50%;width:0;height:0'
          beams[i * 3 + 1].append(from)
          const start = from.getBoundingClientRect()
          const box = node.getBoundingClientRect()
          from.remove()
          const gap = Math.hypot(start.x - box.x - box.width / 2, start.y - box.y - box.height / 2)
          // The buttons float a little above their layer.
          if (gap > box.height / 2) problems.push(`${node.textContent} is ${Math.round(gap)}px away`)
        })
        return problems
      })
    await expect.poll(misses).toEqual([])
  }
})

test.describe('on a phone', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })

  test('tapping opens one layer and swiping still scrolls the page', async ({ page }) => {
    await page.goto('/#pixels')
    const section = page.locator('#pixels')
    const stage = section.locator('.pixels-stage')
    const views = page.getByRole('group', { name: 'Layer view' })
    await stage.scrollIntoViewIfNeeded()
    await expect(views.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true')
    await section.getByRole('button', { name: 'Pause layer animation' }).tap()
    await stage.evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }))
    const tap = async (selector: string) => {
      const box = (await section.locator(selector).boundingBox())!
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2)
    }
    await page.waitForTimeout(1500)
    await tap('.tree [data-node="button"]')
    await expect(section.getByRole('button', { name: 'Trace button' })).toHaveAttribute('aria-pressed', 'true')
    await tap('.layer-3')
    await expect(stage).toHaveAttribute('data-view', '3')
    await page.waitForTimeout(1500)
    await tap('.layer-3')
    await expect(stage).not.toHaveAttribute('data-view')

    const box = (await stage.boundingBox())!
    const x = box.x + box.width / 2
    const y = Math.min(box.y + box.height / 2, 600)
    const before = await page.evaluate(() => scrollY)
    const client = await page.context().newCDPSession(page)
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
    await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - 120 }] })
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before + 40)
    await expect(stage).not.toHaveAttribute('data-view')
  })
})
