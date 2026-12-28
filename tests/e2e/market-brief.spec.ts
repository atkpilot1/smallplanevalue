import { test, expect } from './fixtures'
import { openApp } from './helpers'

const hiddenSources = /Sandhills|fyiAero|PlaneSnipe|Controller|Trade-A-Plane|Barnstormers/i

test('homepage announces that market data is published', async ({ page }) => {
  await openApp(page)
  const announce = page.getByRole('complementary', { name: 'Market data announcement' })
  await expect(announce).toBeVisible()
  await expect(announce).toContainText('The market data is now published.')
  await expect(announce).toContainText(
    'Read it in Market Intelligence, starting with the December 27 Cirrus and Cessna 172 brief.',
  )
  await expect(announce).toContainText('This is the start, and we will only make it better.')
  await expect(announce).toContainText('Real market data. Not hangar talk.')
  await expect(announce.getByRole('link', { name: 'Market Intelligence' })).toHaveAttribute(
    'href',
    '/market-intelligence',
  )
  await expect(
    announce.getByRole('link', { name: 'December 27 Cirrus and Cessna 172 brief' }),
  ).toHaveAttribute('href', '/market-intelligence/2026-12-27-cirrus-cessna-172')
  await expect(announce).not.toContainText(hiddenSources)

  await announce.getByRole('link', { name: 'Market Intelligence' }).click()
  await expect(page).toHaveURL(/\/market-intelligence\/?$/)
  const lead = page.locator('.market-published')
  await expect(lead).toHaveText(
    'The market data is now published. Start with the December 27 Cirrus and Cessna 172 brief. This is the start, and we will only make it better.',
  )
  await expect(
    lead.getByRole('link', { name: 'December 27 Cirrus and Cessna 172 brief' }),
  ).toHaveAttribute('href', '/market-intelligence/2026-12-27-cirrus-cessna-172')
  await expect(lead).not.toContainText(hiddenSources)
  await expect(page.locator('main')).not.toContainText(hiddenSources)
})

test('public Monday Market Brief needs no login', async ({ page }) => {
  await openApp(page)
  await page.getByRole('navigation').getByRole('link', { name: 'Market Intelligence' }).click()
  await expect(page).toHaveURL(/\/market-intelligence\/?$/)
  await expect(page.getByRole('heading', { level: 1, name: 'The Monday Market Brief' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Market Intelligence. Not Just Asking Prices.' })).toBeVisible()
  await expect(page.locator('main')).toContainText(
    "An aircraft's advertised price tells you what the seller wants. It doesn't necessarily tell you what the aircraft is worth.",
  )
  await expect(page.locator('main')).toContainText(
    'SmallPlaneValue.com combines aircraft market research with aircraft-specific valuation analysis to help buyers, sellers and aviation professionals make more informed decisions.',
  )
  await expect(page.getByText('Real market data. Not hangar talk.')).toBeVisible()
  await expect(page.getByText('Free to read. No login.')).toBeVisible()
  await expect(page.locator('main')).not.toContainText(/Sandhills|fyiAero|PlaneSnipe|Controller|Trade-A-Plane|Barnstormers/i)

  await page.getByRole('link', { name: /Cirrus and Cessna 172: Listed Counts and Asking Prices/ }).click()
  await expect(page).toHaveURL(/\/market-intelligence\/2026-12-27-cirrus-cessna-172$/)

  const article = page.locator('article')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Cirrus and Cessna 172: Listed Counts and Asking Prices',
  )
  await expect(article).toContainText('An asking price is not a selling price.')
  await expect(article).toContainText('A removed listing is not a sale.')
  await expect(article.getByRole('heading', { name: 'Cirrus' })).toBeVisible()
  await expect(article.getByRole('heading', { name: 'Cessna 172' })).toBeVisible()
  await expect(article.getByRole('heading', { name: 'Change since the December 14 brief' })).toBeVisible()
  await expect(article).toContainText('569 Cirrus SR20 and SR22 airplanes are listed.')
  await expect(article).toContainText('$139,393 to $1,499,900')
  await expect(article).toContainText('The average ask is $549,314.')
  await expect(article).toContainText('302 Cessna 172s are listed.')
  await expect(article).toContainText('$49,999 to $680,000')
  await expect(article).toContainText('The average ask is $159,819.')
  await expect(article).toContainText('Cirrus listed went from 221 to 242.')
  await expect(article).toContainText('Cessna 172 listed went from 181 to 238.')
  await expect(article).toContainText('like-for-like')
  await expect(article).toContainText('Data updated weekly.')
  await expect(article).not.toContainText('June 8')
  await expect(article).not.toContainText(/sold price/i)
  await expect(article).not.toContainText(/came off the market/i)
  await expect(article.getByRole('heading', { name: 'Market Data & Sources' })).toBeVisible()
  await expect(article).not.toContainText(/aggressive/i)
  await expect(article).not.toContainText(/coefficient/i)

  const download = page.getByRole('link', { name: 'Download PDF' }).first()
  await expect(download).toHaveAttribute(
    'href',
    '/briefs/monday-market-brief-2026-12-27-cirrus-cessna-172.pdf',
  )

  const pdf = await page.request.get('/briefs/monday-market-brief-2026-12-27-cirrus-cessna-172.pdf')
  expect(pdf.status()).toBe(200)
  expect(pdf.headers()['content-type']).toContain('application/pdf')
  expect(pdf.headers()['content-disposition']).toContain(
    'monday-market-brief-2026-12-27-cirrus-cessna-172.pdf',
  )
  const body = await pdf.body()
  expect(body.subarray(0, 5).toString()).toBe('%PDF-')
  const raw = body.toString('latin1')
  const hidden = /sandhills|fyiaero|planesnipe|controller|trade-a-plane|barnstormers|theirs/i
  expect(await article.innerText()).not.toMatch(hidden)
  expect(raw).not.toMatch(hidden)
  expect(raw).toContain('569 Cirrus')
  expect(raw).toContain('302 Cessna 172s')
  expect(raw).toContain('Data updated weekly.')
  expect(raw).toContain('An asking price is not a selling price.')
  expect(raw).not.toMatch(/aggressive/i)
  expect(raw).not.toMatch(/coefficient/i)

  await page.getByRole('link', { name: "What's your airplane worth?" }).click()
  await expect(page).toHaveURL(/tab=val/)
  await expect(page.getByRole('tab', { name: 'Get valuation' })).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('#v-make')).toBeVisible()
})

test('December 14 Cirrus brief remains available', async ({ page }) => {
  await page.goto('/market-intelligence/2026-12-14-cirrus')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Cirrus Aircraft: Is the Market Becoming More Buyer-Friendly?',
  )
  const article = page.locator('article')
  await expect(article).toContainText('N38LZ')
  await expect(article).toContainText('$319,900')
  const pdf = await page.request.get('/briefs/monday-market-brief-2026-12-14-cirrus.pdf')
  expect(pdf.status()).toBe(200)
  expect(pdf.headers()['content-disposition']).toContain('monday-market-brief-2026-12-14-cirrus.pdf')
})
