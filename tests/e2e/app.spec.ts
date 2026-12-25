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

test('homepage states the valuation allowance before a visitor starts', async ({ page }) => {
  await expect(page.getByRole('link', { name: /Get a free valuation/i })).toHaveCount(0)
  await expect(page.locator('.hero-stats')).not.toContainText('100%')
  await expect(page.locator('.hero-stats')).not.toContainText('Free to use')
  await expect(page.locator('.hero').getByRole('link', { name: /Get a valuation/i })).toBeVisible()
  await expect(page.locator('.hero-offer')).toHaveText('3 free valuations per account, then $24 each or $75 for five.')
  await expect(page.locator('.hero-captain')).toContainText('retired UPS airline captain')
  await expect(page.locator('.hero-captain')).toContainText('over 13,000 flight hours')
  await expect(page.locator('.hero-captain')).toContainText('Beechcraft Baron')
  await expect(page.locator('.hero-captain')).toContainText('Beechcraft Bonanza')
  await tab(page, 'val').click()
  await expect(page.locator('#v-offer-lead')).toHaveText('3 free valuations per account, then $24 each or $75 for five.')
  await tab(page, 'feedback').click()
  await expect(page.getByText(/free beta/i)).toHaveCount(0)
  await expect(page.getByText(/want your honest take/i)).toBeVisible()
  const shareHref = await page.getByRole('link', { name: 'Share on X' }).getAttribute('href')
  expect(shareHref).toBeTruthy()
  const shareText = decodeURIComponent(shareHref || '')
  expect(shareText).toContain('3 free valuations per account, then $24 each or $75 for five.')
  expect(shareText).not.toMatch(/Free GA aircraft valuations/i)
})

test('tab switching activates each pane', async ({ page }) => {
  for (const id of Object.keys(TABS) as Array<keyof typeof TABS>) {
    await tab(page, id).click()
    await expect(tab(page, id)).toHaveAttribute('aria-selected', 'true')
  }
})
