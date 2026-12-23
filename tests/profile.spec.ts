import { test, expect } from '@playwright/test'
import { profile, testimonials, statistics, experience, education } from '../content/portfolio'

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
    ['testimonials', 'feedback'],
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
  const next = page.getByRole('button', { name: 'Next testimonial' })
  const review = page.locator('figure[aria-hidden="false"]')
  await expect(page.getByRole('heading', { name: 'Testimonials.' })).toBeVisible()
  await expect(page.locator('.review-play')).toBeHidden()
  await expect(review).toContainText(testimonials[0].name)
  await next.click()
  await expect(review).toContainText(testimonials[1].name)
  await next.press('ArrowLeft')
  await expect(review).toContainText(testimonials[0].name)
  await page.getByRole('button', { name: 'Previous testimonial' }).click()
  await expect(review).toContainText(testimonials[testimonials.length - 1].name)
  await page.locator('.review-steps button').first().click()
  await expect(review).toContainText(testimonials[0].name)
  const input = page.getByLabel('Ask a question')
  await input.fill('Where did you study?')
  await input.press('Enter')
  await expect(page.getByRole('log').getByRole('link', { name: 'Go to Education' })).toHaveAttribute(
    'href',
    '#education',
  )
  expect(errors).toEqual([])
})

test('testimonial photos and text advance together and manual selection pauses autoplay', async ({ page }) => {
  await page.goto('/#feedback')
  const carousel = page.locator('#feedback')
  const timer = carousel.locator('.review-progress i')
  const photo = carousel.locator('[data-side="front"] img')
  await expect(carousel).toBeInViewport()
  await expect(timer).toHaveCSS('animation-play-state', 'running')
  await carousel.getByRole('button', { name: 'Pause testimonials' }).click()
  await expect(timer).toHaveCSS('animation-play-state', 'paused')
  await carousel.getByRole('button', { name: 'Play testimonials' }).click()
  await expect(timer).toHaveCSS('animation-play-state', 'running')
  await timer.evaluate((el) => el.getAnimations()[0].finish())
  await expect(photo).toHaveAttribute('src', testimonials[1].portrait)
  await expect(carousel.locator('figure[aria-hidden="false"]')).toContainText(testimonials[1].highlight)
  await carousel.getByRole('button', { name: 'Show testimonial from ' + testimonials[2].name }).click()
  await expect(photo).toHaveAttribute('src', testimonials[2].portrait)
  await expect(timer).toHaveCSS('animation-play-state', 'paused')
})

test('reduced motion shows every technology and mobile headings fit', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#stack')
  await expect(page.getByLabel('Pause tech stack')).toBeHidden()
  await expect(page.locator('.stack-row ul').first()).toHaveCSS('animation-name', 'none')
  for (const width of [320, 390, 761, 768, 920, 1280]) {
    await page.setViewportSize({ width, height: 844 })
    const invalid = await page
      .locator('#stack li:visible, #feedback h2, .metric, .degree, .reviews, .review-nav, .bar nav a:visible')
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
