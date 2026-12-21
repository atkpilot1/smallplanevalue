import { test, expect } from './fixtures'
import { signInWithAdminSession } from './auth'
import { fillMidtimeValuation, openApp, submitValuation } from './helpers'

test('nav opens the clubs page', async ({ page }) => {
  await openApp(page)
  await page.getByRole('navigation').getByRole('link', { name: 'Clubs' }).click()
  await expect(page).toHaveURL(/\/clubs$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Share the plane. Know the numbers.')
})

test('share calculator splits equity across shares', async ({ page }) => {
  await page.goto('/clubs?low=90000&high=100000')
  await page.waitForLoadState('networkidle')
  const result = page.getByTestId('share-result')
  await expect(result).toContainText('$22,500 to $25,000')
  await page.getByLabel('CASH AND RESERVES').fill('12000')
  await page.getByLabel('LOANS AND UNPAID BILLS').fill('$2,000')
  await page.getByLabel('EQUAL SHARES').fill('5')
  await expect(result).toContainText('$20,000 to $22,000')
  await page.getByLabel('LOANS AND UNPAID BILLS').fill('200000')
  await expect(result).toContainText('no buy-in value')
  await page.getByLabel('EQUAL SHARES').fill('')
  await expect(result).toContainText('Enter a plane value')
})

test('cost comparison recalculates', async ({ page }) => {
  await page.goto('/clubs')
  await page.waitForLoadState('networkidle')
  const row = page.getByTestId('cost-table').getByRole('row', { name: /^50/ })
  await expect(row).toContainText('$395')
  await expect(row).toContainText('$195')
  await expect(page.getByTestId('cost-verdict')).toContainText('above about 204 hours')
  await page.getByLabel('HOURLY RATE, WITH FUEL').fill('90')
  await expect(page.getByTestId('cost-verdict')).toContainText('club costs less than buying alone')
})

test('partner form posts to feedback, and failures say so', async ({ page, consoleGuard }) => {
  consoleGuard.allow(500)
  let fail = true
  let body: Record<string, unknown> = {}
  await page.route('**/api/feedback', async (route) => {
    body = route.request().postDataJSON()
    await route.fulfill(fail ? { status: 500, json: {} } : { json: { ok: true } })
  })
  await page.goto('/clubs')
  await page.waitForLoadState('networkidle')
  const form = page.getByTestId('club-form-partners')
  await form.getByLabel('HOME AIRPORT').fill('KBAZ')
  await form.getByLabel('EMAIL').fill('pilot@example.com')
  await form.getByRole('button').click()
  await expect(form.getByRole('alert')).toBeVisible()
  fail = false
  await form.getByRole('button').click()
  await expect(form.getByRole('status')).toContainText("you're on the list")
  expect(body).toMatchObject({ email: 'pilot@example.com', message: '[club-partners] | Airport: KBAZ | Looking for: A share to buy' })
})

test('a valuation links to the share calculator with its numbers', async ({ page }) => {
  await openApp(page)
  await signInWithAdminSession(page)
  await fillMidtimeValuation(page)
  await submitValuation(page)
  await page.getByRole('link', { name: /Sharing this plane/ }).click()
  await expect(page).toHaveURL(/\/clubs\?low=\d+&high=\d+#share$/)
  await expect(page.getByLabel('PLANE VALUE, HIGH')).toHaveValue(/^\$[\d,]+$/)
  await expect(page.getByTestId('share-result')).toContainText('Group equity')
})
