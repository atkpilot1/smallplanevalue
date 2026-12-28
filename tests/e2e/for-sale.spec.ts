import { test, expect } from './fixtures'
import { expectAlert, field, openApp, openTab, pane, tab } from './helpers'

const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
)

test.beforeEach(async ({ page }) => {
  await openApp(page)
})

test('catalog count is the Trade-A-Plane series, not an invented number', async ({ request }) => {
  const cessna = await request.post('/api/for-sale-count', {
    data: { make: 'Cessna', model: '172S', year: '2004' },
  })
  expect(cessna.status()).toBe(200)
  const body = await cessna.json()
  expect(body.count).toBe(265)
  expect(body.pricedCount).toBe(181)
  expect(body.sameYearCount).toBe(1)
  expect(body.sameYearAvgAsk).toBeGreaterThan(0)
  expect(body.series).toEqual(['CESSNA 172 SERIES'])
  expect(body.label).toBe('Cessna 172')

  const turbo = await request.post('/api/for-sale-count', {
    data: { make: 'Cessna', model: 'T182' },
  })
  expect((await turbo.json()).series).toEqual(['CESSNA 182 TURBO SERIES'])

  const baron = await request.post('/api/for-sale-count', {
    data: { make: 'Beech', model: 'Baron 58' },
  })
  expect((await baron.json()).series).toEqual(['BEECHCRAFT 58 BARON SERIES'])

  const rv = await request.post('/api/for-sale-count', {
    data: { make: "Van's", model: 'RV-10' },
  })
  const rvBody = await rv.json()
  expect(rvBody.count).toBe(12)
  expect(rvBody.series).toEqual([])

  const missing = await request.post('/api/for-sale-count', {
    data: { make: 'Cessna', model: 'Notaplane' },
  })
  expect((await missing.json()).count).toBe(0)
})

test('valuation form shows how many similar aircraft are for sale', async ({ page }) => {
  await openTab(page, 'val')
  const form = pane(page, 'val')
  await field(form, 'Make').fill('Cessna')
  await field(form, 'Model').fill('172S')
  const note = form.getByTestId('for-sale-count')
  await expect(note).toContainText('Market listings are free', { timeout: 10_000 })
  await expect(note).toContainText('265', { timeout: 10_000 })
  await expect(note).toContainText('Cessna 172 are for sale')
  await expect(note).not.toContainText(/Trade-A-Plane|Controller|Barnstormers/i)
  await expect(note).toContainText('181 list an asking price')
  await expect(note).toContainText('Data updated weekly')
  await expect(note).not.toContainText(/Catalog as of|June 8, 2026/i)
  await field(form, 'Year').fill('2004')
  await expect(note).toContainText('1 listed as 2004')
  await expect(note).toContainText(/average asking \$[\d,]+/)
})

test('for-sale note still says data is updated weekly when none match', async ({ page }) => {
  await openTab(page, 'val')
  const form = pane(page, 'val')
  await field(form, 'Make').fill('Cessna')
  await field(form, 'Model').fill('Notaplane')
  const note = form.getByTestId('for-sale-count')
  await expect(note).toContainText('Market listings are free', { timeout: 10_000 })
  await expect(note).toContainText('None like this', { timeout: 10_000 })
  await expect(note).toContainText('are for sale')
  await expect(note).toContainText('Data updated weekly')
  await expect(note).not.toContainText(/Catalog as of|June 8, 2026/i)
  await expect(note).not.toContainText(/Trade-A-Plane|Controller|Barnstormers/i)
})

test('valuation for-sale note keeps the count and says data is updated weekly', async ({ page }) => {
  await openTab(page, 'val')
  const form = pane(page, 'val')
  await field(form, 'Make').fill('Cirrus')
  await field(form, 'Model').fill('SR22-G3 TURBO')
  await field(form, 'Year').fill('2007')
  const note = form.getByTestId('for-sale-count')
  await expect(note).toContainText('Market listings are free', { timeout: 10_000 })
  await expect(note).toContainText('86', { timeout: 10_000 })
  await expect(note).toContainText('are for sale')
  await expect(note).toContainText('19 listed as 2007')
  await expect(note).toContainText(/average asking \$[\d,]+/)
  await expect(note).toContainText('Data updated weekly')
  await expect(note).not.toContainText(/Catalog as of|June 8, 2026/i)
  await expect(note).not.toContainText(/Trade-A-Plane|Controller|Barnstormers/i)
})

test('valuation market listings box opens matching listings and asking prices', async ({ page, request }) => {
  const listed = await request.post('/api/for-sale-listings', {
    data: { make: 'Cessna', model: '172S', year: '2004' },
  })
  expect(listed.status()).toBe(200)
  const body = await listed.json()
  expect(body.year).toBe(2004)
  expect(body.count).toBe(1)
  expect(body.listings).toHaveLength(1)
  expect(body.listings[0].year).toBe(2004)
  expect(body.listings[0].askingPrice).toBeGreaterThan(0)

  await openTab(page, 'val')
  const form = pane(page, 'val')
  await field(form, 'Make').fill('Cessna')
  await field(form, 'Model').fill('172S')
  await field(form, 'Year').fill('2004')
  const note = form.getByTestId('for-sale-count')
  await expect(note).toContainText('1 listed as 2004', { timeout: 10_000 })
  await note.click()

  await expect(tab(page, 'comps')).toHaveAttribute('aria-selected', 'true')
  const comps = pane(page, 'comps')
  await expect(field(comps, 'Make & model')).toHaveValue('Cessna 172S')
  await expect(field(comps, 'Year')).toHaveValue('2004')
  await expect(comps.getByTestId('for-sale-count')).toContainText('1 listed as 2004', { timeout: 10_000 })
  const listings = comps.getByTestId('for-sale-listings')
  await expect(listings).toContainText('Market listings are free', { timeout: 10_000 })
  await expect(listings).toContainText('2004')
  await expect(listings).toContainText(/\$[\d,]+/)
  await expect(listings.locator('tbody tr')).toHaveCount(1)
  await expect(listings).toContainText('Data updated weekly')
  await expect(listings).not.toContainText(/Catalog as of|June 8, 2026/i)
})

test('valuation market listings box keeps every matching year when year is blank', async ({ page }) => {
  await openTab(page, 'val')
  const form = pane(page, 'val')
  await field(form, 'Make').fill('Cirrus')
  await field(form, 'Model').fill('SR22-G3 TURBO')
  const note = form.getByTestId('for-sale-count')
  await expect(note).toContainText('86', { timeout: 10_000 })
  await note.click()

  const listings = pane(page, 'comps').getByTestId('for-sale-listings')
  await expect(listings).toContainText('Market listings are free', { timeout: 10_000 })
  await expect(listings.locator('tbody tr')).toHaveCount(86)
  await expect(listings).toContainText(/\$[\d,]+|Call for price/)
})

test('comps form shows the catalog count for the model being searched', async ({ page }) => {
  await openTab(page, 'comps')
  const form = pane(page, 'comps')
  await field(form, 'Make & model').fill('Cirrus SR22')
  const note = form.getByTestId('for-sale-count')
  await expect(note).toContainText('191', { timeout: 10_000 })
  await expect(note).toContainText('Cirrus SR22 are for sale')
  await expect(note).toContainText('Data updated weekly')
  await expect(note).not.toContainText(/Catalog as of|June 8, 2026/i)
  await expect(note).not.toContainText(/Trade-A-Plane|Controller|Barnstormers/i)
})

test('screenshot auto-fills the same fields as pasted text', async ({ page }) => {
  await openTab(page, 'val')
  const form = pane(page, 'val')
  await form.locator('#v-paste-file').setInputFiles({
    name: 'listing.png',
    mimeType: 'image/png',
    buffer: TINY_PNG,
  })
  await expect(form.getByTestId('listing-screenshot')).toBeVisible()
  await expect(form.getByRole('img', { name: 'Listing screenshot preview' })).toBeVisible()
  await form.getByRole('button', { name: 'Auto-fill from listing' }).click()
  await expect(field(form, 'Make')).toHaveValue('Cessna')
  await expect(field(form, 'Model')).toHaveValue('172S')
  await expect(field(form, 'Year')).toHaveValue('2004')
  await expect(form.getByTestId('for-sale-count')).toContainText('265')
  await expect(form.getByTestId('for-sale-count')).toContainText('for sale')
})

test('auto-fill without text or a screenshot alerts the user', async ({ page }) => {
  await openTab(page, 'val')
  const form = pane(page, 'val')
  await expectAlert(
    page,
    () => form.getByRole('button', { name: 'Auto-fill from listing' }).click(),
    'Paste a listing or add a screenshot first.',
  )
})

test('parse-listing accepts a screenshot and still accepts text', async ({ request }) => {
  const shot = await request.post('/api/parse-listing', {
    data: {
      image: {
        mediaType: 'image/png',
        data: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
      },
    },
  })
  expect(shot.status()).toBe(200)
  const parsed = await shot.json()
  expect(parsed.make).toBe('Cessna')
  expect(parsed.model).toBe('172S')

  const text = await request.post('/api/parse-listing', {
    data: { text: '2004 Cessna 172S' },
  })
  expect(text.status()).toBe(200)

  const annual = await request.post('/api/parse-listing', {
    data: {
      text: '2007 CIRRUS SR22-G3 TURBO N423SR. Annual inspection completed June 2026. Inspection Status Annual: June 2026.',
    },
  })
  expect(annual.status()).toBe(200)
  const annualBody = await annual.json()
  expect(annualBody.annualMonth).toBe('06')
  expect(annualBody.annualYear).toBe('2026')
  expect(annualBody.avionics || []).not.toEqual(expect.arrayContaining(['TAWS']))

  const empty = await request.post('/api/parse-listing', { data: {} })
  expect(empty.status()).toBe(400)
})
