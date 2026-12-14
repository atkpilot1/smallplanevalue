import { test, expect } from './fixtures'
import { openApp } from './helpers'

test('public Monday Market Brief needs no login', async ({ page }) => {
  await openApp(page)
  await page.getByRole('navigation').getByRole('link', { name: 'Market Intelligence' }).click()
  await expect(page).toHaveURL(/\/market-intelligence\/?$/)
  await expect(page.getByRole('heading', { level: 1, name: 'The Monday Market Brief' })).toBeVisible()
  await expect(page.getByText('Free to read. No login.')).toBeVisible()

  await page.getByRole('link', { name: /Cirrus Aircraft: Is the Market Becoming More Buyer-Friendly/ }).click()
  await expect(page).toHaveURL(/\/market-intelligence\/2026-12-14-cirrus$/)

  const article = page.locator('article')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Cirrus Aircraft: Is the Market Becoming More Buyer-Friendly?',
  )
  await expect(article).toContainText('An asking price is not a selling price.')
  await expect(article).toContainText('A removed listing is not a sale.')
  await expect(article).toContainText('Sandhills Global')
  await expect(article).toContainText('3.13%')
  await expect(article).toContainText('fyiAero')
  await expect(article).toContainText('PlaneSnipe')
  await expect(article).toContainText('9.1%')
  await expect(article).toContainText('81')
  await expect(article).toContainText('N38LZ')
  await expect(article).toContainText('$319,900')
  await expect(article).toContainText('N776PM')
  await expect(article).toContainText('$399,000')
  await expect(article).toContainText('$80,000')
  await expect(article).toContainText('Do not attribute that whole gap to engine time.')
  await expect(article).not.toContainText(/aggressive/i)
  await expect(article).not.toContainText(/coefficient/i)

  const download = page.getByRole('link', { name: 'Download PDF' }).first()
  await expect(download).toHaveAttribute('href', '/briefs/monday-market-brief-2026-12-14-cirrus.pdf')

  const pdf = await page.request.get('/briefs/monday-market-brief-2026-12-14-cirrus.pdf')
  expect(pdf.status()).toBe(200)
  expect(pdf.headers()['content-type']).toContain('application/pdf')
  expect(pdf.headers()['content-disposition']).toContain('monday-market-brief-2026-12-14-cirrus.pdf')
  const body = await pdf.body()
  expect(body.subarray(0, 5).toString()).toBe('%PDF-')
  const raw = body.toString('latin1')
  expect(raw).toContain('Sandhills Global')
  expect(raw).toContain('fyiAero')
  expect(raw).toContain('PlaneSnipe')
  expect(raw).toContain('N38LZ')
  expect(raw).toContain('N776PM')
  expect(raw).toContain('An asking price is not a selling price.')
  expect(raw).toContain('A removed listing is not a sale.')
  expect(raw).not.toMatch(/aggressive/i)
  expect(raw).not.toMatch(/coefficient/i)

  await page.getByRole('link', { name: "What's your airplane worth?" }).click()
  await expect(page).toHaveURL(/tab=val/)
  await expect(page.getByRole('tab', { name: 'Get valuation' })).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('#v-make')).toBeVisible()
})
