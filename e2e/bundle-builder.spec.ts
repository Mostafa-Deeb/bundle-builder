import { expect, test, type Page } from '@playwright/test'

const panel = (page: Page) => page.getByRole('complementary', { name: 'Your security system' })
const card = (page: Page, title: string) => page.getByRole('article', { name: title })
const stepButton = (page: Page, title: string) => page.getByRole('button', { name: new RegExp(`^${title}`) })
const total = (page: Page) => panel(page).locator('[class*="_total_"]')

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await expect(panel(page)).toBeVisible()
})

test('loads the seeded system from the API', async ({ page }) => {
  await expect(page.getByRole('article')).toHaveCount(5)
  await expect(stepButton(page, 'Choose your cameras')).toHaveAttribute('aria-expanded', 'true')
  await expect(stepButton(page, 'Choose your cameras')).toContainText('2 selected')
  await expect(total(page)).toContainText('$209.87')
  // The design font loaded (self-hosted, no CDN).
  expect(await page.evaluate(() => document.fonts.check('16px Gantari'))).toBe(true)
})

test('tracks each color separately and keeps both colors in the panel', async ({ page }) => {
  const floodlight = card(page, 'Wyze Cam Floodlight v2')
  const plus = floodlight.getByRole('button', { name: /increase/i })
  await plus.click()
  await plus.click()
  await expect(floodlight.getByRole('status')).toHaveText('2')

  await floodlight.getByRole('button', { name: 'Black' }).click()
  await expect(floodlight.getByRole('status')).toHaveText('0')

  await plus.click()
  await expect(panel(page).getByText('Wyze Cam Floodlight v2 (White)')).toBeVisible()
  await expect(panel(page).getByText('Wyze Cam Floodlight v2 (Black)')).toBeVisible()
  await expect(stepButton(page, 'Choose your cameras')).toContainText('3 selected')
})

test('keeps card and panel steppers in sync', async ({ page }) => {
  await panel(page).getByRole('button', { name: 'Increase quantity of Wyze Cam Pan v3, White' }).click()
  await expect(card(page, 'Wyze Cam Pan v3').getByRole('status')).toHaveText('3')
  await expect(total(page)).toContainText('$244.85')

  await card(page, 'Wyze Cam Pan v3')
    .getByRole('button', { name: /decrease/i })
    .click()
  await expect(total(page)).toContainText('$209.87')
})

test('opens the next step and hides the closed one from interaction', async ({ page }) => {
  await page.getByRole('button', { name: 'Next: Choose your plan' }).click()
  await expect(stepButton(page, 'Choose your plan')).toHaveAttribute('aria-expanded', 'true')
  await expect(stepButton(page, 'Choose your cameras')).toHaveAttribute('aria-expanded', 'false')
  await expect(card(page, 'Cam Unlimited')).toBeVisible()
  // After the animation the camera cards are hidden and can't be reached.
  await expect(page.locator('article[aria-label="Wyze Cam v4"]')).toBeHidden()

  await stepButton(page, 'Choose your cameras').click()
  await expect(card(page, 'Wyze Cam v4')).toBeVisible()
})

test('restores a saved system after a reload', async ({ page }) => {
  await card(page, 'Wyze Duo Cam Doorbell')
    .getByRole('button', { name: /increase/i })
    .click()
  await panel(page).getByRole('button', { name: 'Save my system for later' }).click()
  await expect(panel(page).getByText(/Saved!/)).toBeVisible()

  await page.reload()
  await expect(panel(page).getByText('Welcome back! We restored your saved system.')).toBeVisible()
  await expect(card(page, 'Wyze Duo Cam Doorbell').getByRole('status')).toHaveText('1')
  await expect(total(page)).toContainText('$279.85')
})

test('recovers when the catalog request fails', async ({ page }) => {
  let failed = false
  await page.route('**/api/catalog', (route) => {
    if (!failed) {
      failed = true
      return route.abort()
    }
    return route.continue()
  })
  await page.reload()
  await expect(page.getByRole('alert')).toContainText('We couldn’t load the products')
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(panel(page)).toBeVisible()
})

for (const { name, width, height } of [
  { name: 'desktop', width: 1440, height: 1000 },
  { name: 'tablet', width: 900, height: 1000 },
  { name: 'phone', width: 390, height: 844 },
  { name: 'small phone', width: 320, height: 640 },
]) {
  test(`${name} layout (${width}px) has no sideways scroll`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await expect(page.getByRole('article').first()).toBeVisible()
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(scrollWidth).toBeLessThanOrEqual(width)

    const builder = await page.locator('main > div').first().boundingBox()
    const aside = await panel(page).boundingBox()
    if (width >= 1180)
      expect(aside!.x).toBeGreaterThan(builder!.x + builder!.width) // side by side
    else expect(aside!.y).toBeGreaterThan(builder!.y + builder!.height - 1) // stacked
  })
}
