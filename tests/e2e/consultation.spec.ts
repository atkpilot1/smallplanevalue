import { test, expect } from './fixtures'
import { seedAdminSession } from './auth'
import { fetchProfile, openApp } from './helpers'
import { checkoutCompletedPayload, mockStripe, signStripeWebhook } from './stripe'

test.beforeEach(async ({ backendMocks }) => {
  await mockStripe(backendMocks)
})

test('consultation page states the $99.00 personal consultation and 20-minute review', async ({ page }) => {
  await openApp(page, '/consultation')
  await expect(page.getByRole('heading', { level: 1, name: 'Personal consultation with John Wallace' })).toBeVisible()
  await expect(page.locator('main')).toContainText('$99.00')
  await expect(page.locator('main')).toContainText('20-minute review')
  await expect(page.locator('main')).toContainText('retired UPS airline captain with over 13,000 flight hours')
  await expect(page.locator('main')).toContainText('Not a certified appraisal')
  await expect(page.getByRole('button', { name: 'Buy the $99.00 consultation' }).first()).toBeVisible()
})

test('homepage consultation link opens the consultation page', async ({ page }) => {
  await openApp(page)
  await page.locator('.home-consult').getByRole('link', { name: 'Book the consultation' }).click()
  await expect(page).toHaveURL(/\/consultation\/?$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Personal consultation with John Wallace')
})

test('signed-in consultation checkout goes toward Stripe and does not grant valuation credits', async ({
  page,
  request,
}) => {
  const { userId, session } = await seedAdminSession(page)
  await openApp(page, '/consultation')
  await Promise.all([
    page.waitForURL(/checkout\.stripe\.com/, { timeout: 15_000 }),
    page.getByRole('button', { name: 'Buy the $99.00 consultation' }).first().click(),
  ])

  const created = await request.post('/api/checkout', {
    headers: { Authorization: `Bearer ${session.access_token}` },
    data: { sku: 'consultation' },
  })
  expect(created.ok()).toBeTruthy()
  const body = (await created.json()) as { id?: string }
  expect(body.id).toBeTruthy()

  const payload = checkoutCompletedPayload({
    eventId: `evt_${crypto.randomUUID()}`,
    sessionId: body.id!,
    userId,
    credits: 0,
    sku: 'consultation',
  })
  const webhook = await request.post('/api/stripe/webhook', {
    headers: {
      'content-type': 'application/json',
      'stripe-signature': signStripeWebhook(payload),
    },
    data: payload,
  })
  expect(webhook.ok()).toBeTruthy()
  expect((await fetchProfile(userId))?.credit_balance ?? 0).toBe(0)

  const confirm = await request.post('/api/stripe/confirm', {
    headers: { Authorization: `Bearer ${session.access_token}` },
    data: { session_id: body.id },
  })
  expect(confirm.ok()).toBeTruthy()
  expect(await confirm.json()).toMatchObject({ paid: true, consultation: true })
  expect((await fetchProfile(userId))?.credit_balance ?? 0).toBe(0)
})
