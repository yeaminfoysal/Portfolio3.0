import { expect, type Page } from '@playwright/test'

// Waits until the elements in the upper half of the view have come to their places. The entrance
// starts a moment after the page has loaded, and only in view. It moves everything that a test points at.
export async function entered(page: Page, selector: string) {
  const opacity = () =>
    page.locator(selector).evaluateAll((elements) => {
      const inView = elements.filter((el) => el.getBoundingClientRect().top < innerHeight / 2)
      return Math.min(...inView.map((el) => +getComputedStyle(el).opacity))
    })
  const still = await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  if (!still) await expect.poll(opacity, { intervals: [50] }).toBeLessThan(1)
  await expect.poll(opacity, { intervals: [50] }).toBe(1)
}
