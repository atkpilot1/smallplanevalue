import { test, expect } from './fixtures'
import { openApp, tab, TABS } from './helpers'

test.beforeEach(async ({ page }) => {
  await openApp(page)
})

test('page renders with the expected title and hero', async ({ page }) => {
  await expect(page).toHaveTitle(/SmallPlaneValue/)
  await expect(page.getByRole('heading', { name: /Know What Your/ })).toBeVisible()
  await expect(tab(page, 'lookup')).toBeVisible()
})

test('homepage states the consultation and valuation prices before a visitor starts', async ({ page }) => {
  await expect(page.locator('.home-consult')).toContainText('Personal consultation with John Wallace')
  await expect(page.locator('.home-consult')).toContainText('$99.00')
  await expect(page.locator('.home-consult')).toContainText('20-minute review')
  await expect(page.locator('.home-consult')).toContainText('The 20-minute review is before you buy.')
  await expect(page.locator('.home-consult')).not.toContainText('after you buy')
  await expect(page.getByRole('link', { name: /Get a free valuation/i })).toHaveCount(0)
  await expect(page.locator('.hero-stats')).not.toContainText('100%')
  await expect(page.locator('.hero-stats')).not.toContainText('Free to use')
  await expect(page.locator('.hero').getByRole('link', { name: /Get a valuation/i })).toBeVisible()
  await expect(page.locator('.hero-offer')).toHaveText(
    '3 free valuations per account, then $54.99 for one valuation or $129.99 for 3 valuations.',
  )
  await expect(page.locator('.hero-captain')).toContainText('retired UPS airline captain')
  await tab(page, 'val').click()
  await expect(page.locator('#v-free-note')).toHaveText(
    '3 free valuations per account, then $54.99 for one valuation or $129.99 for 3 valuations.',
  )
  await tab(page, 'feedback').click()
  await expect(page.getByText(/free beta/i)).toHaveCount(0)
  const shareHref = await page.getByRole('link', { name: 'Share on X' }).getAttribute('href')
  expect(shareHref).toBeTruthy()
  const shareText = decodeURIComponent(shareHref || '')
  expect(shareText).toContain('3 free valuations per account, then $54.99 for one valuation or $129.99 for 3 valuations.')
  expect(shareText).toContain('Personal consultation with John Wallace: $99.00')
  expect(shareText).not.toMatch(/Free GA aircraft valuations/i)
  expect(shareText).not.toMatch(/\$24|\$75 for five/)
})

test('tab switching activates each pane', async ({ page }) => {
  for (const id of Object.keys(TABS) as Array<keyof typeof TABS>) {
    await tab(page, id).click()
    await expect(tab(page, id)).toHaveAttribute('aria-selected', 'true')
  }
})
