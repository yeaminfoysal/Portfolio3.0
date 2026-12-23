import { test, expect } from '@playwright/test'
import { profile, recommendations, statistics, experience, education } from '../content/portfolio'

test('stats count up and the tech stack can be paused and resumed', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveClass(/lenis/)
  const numbers = page.locator('#stats [data-count]')
  await page.locator('#stats').evaluate((node) => node.scrollIntoView())
  const totals = [statistics.clients, statistics.projects, statistics.hours].map((n) =>
    n.toLocaleString('en-US'),
  )
  await expect(numbers.last()).not.toHaveText(totals[2])
  await expect(numbers).toHaveText(totals)
  await expect(numbers.first()).toBeInViewport()
  await page.getByRole('link', { name: 'Tech stack' }).click()
  const track = page.locator('.stack-row ul').first()
  await expect(page.locator('.stack-rails')).toBeInViewport({ ratio: 1 })
  await expect(page.locator('html')).not.toHaveClass(/lenis-scrolling/)
  await expect(track).toHaveCSS('animation-play-state', 'running')
  await page.getByLabel('Pause tech stack').click()
  await expect(track).toHaveCSS('animation-play-state', 'paused')
  await page.getByLabel('Play tech stack').click()
  await expect(track).toHaveCSS('animation-play-state', 'running')
  await expect(page.locator('#stack').getByRole('listitem')).toHaveText(profile.tools)
})

test('the palette and the assistant point to the new content', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  for (const [query, id] of [
    ['statistics', 'stats'],
    ['tech stack', 'stack'],
    ['experience', 'experience'],
    ['education', 'education'],
    ['feedback', 'feedback'],
  ]) {
    await page.getByLabel('Open command palette').click()
    const box = page.getByRole('combobox')
    await box.fill(query)
    await box.press('Enter')
    await expect(page.locator('#' + id)).toBeInViewport()
    await expect(page).toHaveURL(new RegExp('#' + id + '$'))
  }
  for (const job of experience) await expect(page.locator('.timeline')).toContainText(job.place)
  await expect(page.locator('#education')).toContainText(education.title)
  const next = page.getByRole('button', { name: 'Next recommendation' })
  const review = page.locator('figure[aria-hidden="false"]')
  await expect(review).toContainText(recommendations[0].name)
  await next.click()
  await expect(review).toContainText(recommendations[1].name)
  await next.press('ArrowLeft')
  await expect(review).toContainText(recommendations[0].name)
  await page.getByRole('button', { name: 'Previous recommendation' }).click()
  await expect(review).toContainText(recommendations[recommendations.length - 1].name)
  await page.locator('.review-steps button').first().click()
  await expect(review).toContainText(recommendations[0].name)
  const input = page.getByLabel('Ask a question')
  await input.fill('Where did you study?')
  await input.press('Enter')
  await expect(page.getByRole('log').getByRole('link', { name: 'Go to Education' })).toHaveAttribute(
    'href',
    '#education',
  )
  expect(errors).toEqual([])
})

test('reduced motion shows every technology and mobile headings fit', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#stack')
  await expect(page.getByLabel('Pause tech stack')).toBeHidden()
  await expect(page.locator('.stack-row ul').first()).toHaveCSS('animation-name', 'none')
  for (const width of [320, 390, 768, 920, 1280]) {
    await page.setViewportSize({ width, height: 844 })
    const invalid = await page
      .locator('#stack li:visible, #feedback h2, .metric, .degree, .reviews, .bar nav a:visible')
      .evaluateAll((els) =>
        els
          .filter((el) => {
            const rect = el.getBoundingClientRect()
            return rect.left < -1 || rect.right > innerWidth + 1 || el.scrollWidth > el.clientWidth + 1
          })
          .map((el) => el.textContent),
      )
    expect(invalid).toEqual([])
  }
})
