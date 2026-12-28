import { test, expect } from './fixtures'
import { openApp, tab, TABS } from './helpers'

test.beforeEach(async ({ page }) => {
  await openApp(page)
})

test('page renders with the expected title and hero', async ({ page }) => {
  await expect(page).toHaveTitle(/SmallPlaneValue/)
  await expect(page.getByRole('heading', { name: /Know What Your/ })).toBeVisible()
  await expect(tab(page, 'lookup')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Get a valuation' }).first()).toBeVisible()
  await expect(page.locator('#pricing')).toContainText('$29.95')
  await expect(page.locator('#pricing')).toContainText('$119.95')
  await expect(page.locator('#pricing')).toContainText('$149/month')
  await expect(page.locator('#pricing')).toContainText('$99/month')
  await expect(page.locator('#pricing')).toContainText('$199')
  await expect(page.locator('#pricing')).toContainText('Free')
  await expect(page.locator('#pricing')).not.toContainText('$59.95')
})

test('tab switching activates each pane', async ({ page }) => {
  for (const id of Object.keys(TABS) as Array<keyof typeof TABS>) {
    await tab(page, id).click()
    await expect(tab(page, id)).toHaveAttribute('aria-selected', 'true')
  }
})
