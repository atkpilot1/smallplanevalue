import { test, expect } from './fixtures'
import { openApp } from './helpers'

const hiddenSources = /Sandhills|fyiAero|PlaneSnipe/i

test('Before You Buy page is public and states the $99 review', async ({ page }) => {
  await openApp(page, '/before-you-buy')
  await expect(page.getByRole('heading', { level: 1, name: 'Independent aircraft purchase review' })).toBeVisible()
  await expect(page.locator('main')).toContainText('Before You Buy')
  await expect(page.locator('main')).toContainText('$99')
  await expect(page.locator('main')).toContainText(
    'retired UPS airline captain with over 13,000 flight hours',
  )
  await expect(page.locator('main')).toContainText('Currently owns a Beechcraft Baron')
  await expect(page.locator('main')).toContainText('Previously owned a Beechcraft Bonanza')
  await expect(page.locator('main')).toContainText('Comparable aircraft currently on the market')
  await expect(page.locator('main')).toContainText('Assessment of the asking price')
  await expect(page.locator('main')).toContainText('Engine time and overhaul considerations')
  await expect(page.locator('main')).toContainText('Avionics and equipment')
  await expect(page.locator('main')).toContainText('Potential red flags in the listing')
  await expect(page.locator('main')).toContainText('Questions to ask the seller')
  await expect(page.locator('main')).toContainText('A suggested opening offer with supporting rationale')
  await expect(page.locator('main')).toContainText('A 20-minute personal consultation')
  await expect(page.locator('main')).toContainText('Delivered within 48 hours')
  await expect(page.locator('main')).toContainText('Not a certified appraisal')
  await expect(page.locator('main')).toContainText('Not a pre-buy inspection')
  await expect(page.locator('main')).toContainText('Not a statement of mechanical condition')
  await expect(page.locator('main')).toContainText('GA sale prices are not publicly recorded')
  await expect(page.locator('main')).toContainText('An asking price is not a selling price.')
  await expect(page.locator('main')).toContainText('A removed listing is not a sale.')
  await expect(page.locator('main')).toContainText('observed market figures')
  await expect(page.locator('main')).toContainText('Payment is arranged after you send the request')
  await expect(page.locator('main')).toContainText('This page does not collect payment')
  await expect(page.locator('main')).not.toContainText(hiddenSources)
  await expect(page.getByRole('button', { name: /checkout|pay now|buy now/i })).toHaveCount(0)
  await expect(page.getByRole('navigation').getByRole('link', { name: 'Before You Buy' })).toHaveCount(0)
})

test('footer links to Before You Buy and the homepage hero does not', async ({ page }) => {
  await openApp(page)
  await expect(page.locator('.hero')).not.toContainText('Before You Buy')
  await page.locator('footer').getByRole('link', { name: 'Before You Buy' }).click()
  await expect(page).toHaveURL(/\/before-you-buy\/?$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Independent aircraft purchase review')
})

test('request form needs a listing and email, then stores the request', async ({ page }) => {
  await openApp(page, '/before-you-buy')
  const form = page.getByTestId('purchase-review-form')
  await form.getByRole('button', { name: 'Request the $99 review' }).click()
  await expect(form.getByRole('alert')).toContainText('Enter a contact email.')

  await form.getByLabel('CONTACT EMAIL').fill('buyer@example.com')
  await form.getByRole('button', { name: 'Request the $99 review' }).click()
  await expect(form.getByRole('alert')).toContainText('Send a listing link or paste the listing.')

  await form.getByLabel('LISTING LINK').fill('https://example.com/aircraft/n12345')
  await form.getByLabel('OR PASTE THE LISTING').fill('1978 Beechcraft Baron, asking price advertised.')
  const responseP = page.waitForResponse(
    (r) => r.url().includes('/api/purchase-review') && r.request().method() === 'POST',
  )
  await form.getByRole('button', { name: 'Request the $99 review' }).click()
  const response = await responseP
  expect(response.ok()).toBeTruthy()
  await expect(page.getByTestId('purchase-review-thanks')).toContainText('Request received')
  await expect(page.getByTestId('purchase-review-thanks')).toContainText('$99')
})

test('purchase review API rejects a missing listing', async ({ request }) => {
  const response = await request.post('/api/purchase-review', {
    data: { email: 'buyer@example.com' },
  })
  expect(response.status()).toBe(400)
})
