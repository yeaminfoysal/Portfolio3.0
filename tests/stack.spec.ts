import { expect, test, type Page } from '@playwright/test'
import { profile, projects, thisSite } from '../content/portfolio'

const entries = [...projects, thisSite]
const technologies = [...new Set([...profile.tools, ...entries.flatMap(({ tags }) => tags)])]

const stage = (page: Page) => page.getByRole('group', { name: 'Technologies and the projects that use them' })
const projectButton = (page: Page, name: string) =>
  page.getByRole('list', { name: 'Projects' }).getByRole('button', { name })
const toolButton = (page: Page, name: string) =>
  page.locator('.stack-tools button').filter({
    hasText: new RegExp('^' + name.replace(/[^\w\s]/g, '\\$&') + '(,|$)'),
  })
const litProjects = (page: Page) => page.locator('.stack-projects [data-lit="true"] .stack-name')
const litLines = (page: Page) => page.locator('.stack-lines [data-lit]')
const usersOf = (tool: string) =>
  entries.filter(({ tags }) => tags.includes(tool)).map(({ name, category }) => `${name} ${category}`)

// Scroll to the graph and wait for its lines, which take longer to draw than the entrance.
async function visit(page: Page) {
  const line = page.locator('.stack-line').last()
  await page.goto('/')
  await expect(line).toHaveCSS('stroke-dashoffset', '101px')
  await stage(page).evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }))
  await expect(line).toHaveCSS('stroke-dashoffset', '0px')
}

test('every technology lights up exactly the projects that use it', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#stack')
  await expect(stage(page).getByRole('button')).toHaveCount(technologies.length + entries.length)
  await expect(litProjects(page)).toHaveCount(0)
  for (const name of technologies) {
    await toolButton(page, name).hover()
    await expect(toolButton(page, name)).toHaveAttribute('data-lit', 'true')
    const users = usersOf(name)
    await expect(litLines(page)).toHaveCount(users.length)
    expect((await litProjects(page).allTextContents()).sort()).toEqual(users.sort())
  }
})

test('a chosen technology stays lit until it is released', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await visit(page)
  const tool = toolButton(page, 'React')
  const held = stage(page).and(page.locator('[data-held="true"]'))
  const users = usersOf('React').length
  await tool.hover()
  await expect(litProjects(page)).toHaveCount(users)
  // Crossing the lines plucks them and leaves the choice alone.
  const lines = page.locator('.stack-lines').last()
  const shape = () => lines.locator('.stack-line').evaluateAll((els) => els.map((el) => el.getAttribute('d')).join())
  let rest = ''
  await expect.poll(async () => rest === (rest = await shape())).toBe(true)
  const box = (await lines.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.3)
  await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.7, { steps: 6 })
  await expect.poll(shape, { intervals: [16] }).not.toBe(rest)
  await expect(litProjects(page)).toHaveCount(users)
  await expect.poll(shape).toBe(rest)
  await page.mouse.move(2, 2)
  await expect(held).toHaveCount(0)

  await tool.click()
  await page.mouse.move(2, 2)
  await expect(tool).toHaveAttribute('aria-pressed', 'true')
  // Longer than one step of the tour, which waits for the choice to end.
  await page.waitForTimeout(3200)
  await expect(held).toHaveCount(1)
  await expect(litLines(page)).toHaveCount(users)
  await tool.click()
  await page.mouse.move(2, 2)
  await expect(tool).toHaveAttribute('aria-pressed', 'false')
  await expect(held).toHaveCount(0)
  expect(errors).toEqual([])
})

test('the graph can be explored and opened from the keyboard', async ({ page }) => {
  await visit(page)
  await page.getByLabel('Pause tech stack').press('Tab')
  const first = stage(page).getByRole('button').first()
  await expect(first).toBeFocused()
  await expect(first).toHaveAttribute('data-chosen', 'true')
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await expect(first).toHaveAttribute('aria-pressed', 'true')
  await expect(first).toHaveAttribute('data-chosen', 'false')

  const project = projects[2]
  const button = projectButton(page, project.name)
  await button.press('Enter')
  const dialog = page.getByRole('dialog', { name: project.name })
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(button).toBeFocused()
  await expect(button).toHaveAttribute('data-chosen', 'true')
  await expect(litLines(page)).toHaveCount(project.tags.length)
})

test('the lines draw themselves once and meet the cards at every width', async ({ page }) => {
  await visit(page)
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  await expect(stage(page)).not.toBeInViewport()
  await page.waitForTimeout(300)
  await expect(stage(page)).toHaveAttribute('data-drawn', 'true')

  for (const width of [320, 390, 760, 761, 1000, 1001, 1024, 1280, 1920]) {
    // Lines that still swing have to follow the new size too.
    await toolButton(page, 'React').hover()
    await toolButton(page, 'Next.js').hover()
    await expect(toolButton(page, 'Next.js')).toHaveAttribute('data-chosen', 'true')
    await page.setViewportSize({ width, height: 900 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    const gaps = () =>
      stage(page).evaluate((el) => {
        const sides = [...el.querySelectorAll('.stack-lines')]
        const [left, right] = sides.map((side) => side.getBoundingClientRect())
        const wrong = [...el.querySelectorAll('.stack-projects button')].filter((card) => {
          const box = card.getBoundingClientRect()
          return Math.abs(box.left - left.right) > 1 || Math.abs(box.right - right.left) > 1
        })
        const cut = [...el.querySelectorAll('.stack-name, .stack-tools button')].filter(
          (text) => text.scrollWidth > text.clientWidth + 1 || text.scrollHeight > text.clientHeight + 1,
        )
        const short = [...el.querySelectorAll<SVGPathElement>('.stack-line')].filter(
          (path) => Math.abs(path.getPointAtLength(1e5).x - sides[0].clientWidth) > 1,
        )
        return [...wrong, ...cut].map((node) => node.textContent).concat(short.map(() => 'line of another size'))
      })
    await expect.poll(gaps).toEqual([])
  }
})

test.describe('on a phone', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })

  test('tapping a technology lights its projects and tapping a project opens it', async ({ page }) => {
    await visit(page)
    const tool = toolButton(page, 'Next.js')
    await tool.tap()
    await expect(tool).toHaveAttribute('aria-pressed', 'true')
    await expect(litProjects(page)).toHaveCount(usersOf('Next.js').length)
    await tool.tap()
    await expect(tool).toHaveAttribute('aria-pressed', 'false')
    await projectButton(page, projects[0].name).tap()
    await expect(page.getByRole('dialog', { name: projects[0].name })).toBeVisible()
  })
})
