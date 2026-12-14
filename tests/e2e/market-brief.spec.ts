import { test, expect } from './fixtures'
import { openApp } from './helpers'

const hiddenSources = /Sandhills|fyiAero|PlaneSnipe|Controller|Trade-A-Plane|Barnstormers/i

test('homepage announces that market data is published', async ({ page }) => {
  await openApp(page)
  const announce = page.getByRole('complementary', { name: 'Market data announcement' })
  await expect(announce).toBeVisible()
  await expect(announce).toContainText('The market data is now published.')
  await expect(announce).toContainText(
    'Read it in Market Intelligence, starting with the December 14 Cirrus brief.',
  )
  await expect(announce).toContainText('This is the start, and we will only make it better.')
  await expect(announce).toContainText('Real market data. Not hangar talk.')
  await expect(announce.getByRole('link', { name: 'Market Intelligence' })).toHaveAttribute(
    'href',
    '/market-intelligence',
  )
  await expect(announce.getByRole('link', { name: 'December 14 Cirrus brief' })).toHaveAttribute(
    'href',
    '/market-intelligence/2026-12-14-cirrus',
  )
  await expect(announce).not.toContainText(hiddenSources)

  await announce.getByRole('link', { name: 'Market Intelligence' }).click()
  await expect(page).toHaveURL(/\/market-intelligence\/?$/)
  const lead = page.locator('.market-published')
  await expect(lead).toHaveText(
    'The market data is now published. Start with the December 14 Cirrus brief. This is the start, and we will only make it better.',
  )
  await expect(lead.getByRole('link', { name: 'December 14 Cirrus brief' })).toHaveAttribute(
    'href',
    '/market-intelligence/2026-12-14-cirrus',
  )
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

  await page.getByRole('link', { name: /Cirrus Aircraft: Is the Market Becoming More Buyer-Friendly/ }).click()
  await expect(page).toHaveURL(/\/market-intelligence\/2026-12-14-cirrus$/)

  const article = page.locator('article')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Cirrus Aircraft: Is the Market Becoming More Buyer-Friendly?',
  )
  await expect(page.getByRole('heading', { name: 'Market Intelligence. Not Just Asking Prices.' })).toBeVisible()
  await expect(page.locator('main')).toContainText(
    "An aircraft's advertised price tells you what the seller wants. It doesn't necessarily tell you what the aircraft is worth.",
  )
  await expect(page.locator('main')).toContainText(
    'SmallPlaneValue.com combines aircraft market research with aircraft-specific valuation analysis to help buyers, sellers and aviation professionals make more informed decisions.',
  )
  await expect(article).toContainText('An asking price is not a selling price.')
  await expect(article).toContainText('A removed listing is not a sale.')
  await expect(article).toContainText('the datasets disagree, so there is no single depreciation rate.')
  await expect(article.getByRole('heading', { name: 'Market Data & Sources' })).toBeVisible()
  await expect(article).toContainText(
    'SmallPlaneValue.com draws upon current aircraft listings, historical asking-price trends and published industry research from leading general aviation marketplaces and aviation industry sources.',
  )
  await expect(article).toContainText(
    'Our independent analysis examines market availability, pricing trends, aircraft configuration and other factors influencing aircraft values.',
  )
  await expect(article).toContainText(
    'Advertised prices are not necessarily representative of final transaction prices. All market observations are based on information available at the time of publication.',
  )
  await expect(article).toContainText('SmallPlaneValue.com is an independent aircraft valuation resource.')
  await expect(article).toContainText('3.13%')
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
  const hiddenSources = /sandhills|fyiaero|planesnipe|controller|trade-a-plane|barnstormers|theirs/i
  expect(await article.innerText()).not.toMatch(hiddenSources)
  expect(raw).not.toMatch(hiddenSources)
  expect(raw).toContain('Market Intelligence. Not Just Asking Prices.')
  expect(raw).toContain('what the seller wants')
  expect(raw).toContain('aircraft-specific valuation analysis')
  expect(raw).toContain('Real market data. Not hangar talk.')
  expect(raw).toContain('Market Data & Sources')
  expect(raw).toContain('SmallPlaneValue.com draws upon current aircraft listings')
  expect(raw).toContain('independent aircraft valuation resource')
  expect(raw).toContain('depreciation rate')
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
