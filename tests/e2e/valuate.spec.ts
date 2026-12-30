import { test, expect } from './fixtures'
import { delayAnthropicValuate, failAnthropic, getAnthropicValuateHits } from './anthropic'
import {
  accountDialog,
  fetchOtp,
  signInWithAdminSession,
  loginDialog,
  manageAccountButton,
  paywallDialog,
  requestOtp,
  seedAdminSession,
  uniqueTestEmail,
} from './auth'
import {
  AI_BASELINE,
  appToast,
  checkAvionics,
  openAvionics,
  expectAlert,
  expectValuationDollars,
  fetchProfile,
  fetchUsageEvents,
  fillMidtimeValuation,
  field,
  fillValuation,
  lookupN,
  lookupResult,
  openApp,
  openTab,
  pane,
  setProfile,
  submitValuation,
  usd,
  valuationResult,
} from './helpers'

test.describe('login required', () => {
  test.beforeEach(async ({ page }) => {
    await openApp(page)
  })

  test('anonymous POST /api/valuate is 401', async ({ request }) => {
    const res = await request.post('/api/valuate', {
      data: { make: 'Cessna', model: '172S', year: '2004' },
    })
    expect(res.status()).toBe(401)
    const body = (await res.json()) as { statusMessage?: string; message?: string }
    expect(`${body.statusMessage || ''} ${body.message || ''}`).toMatch(/sign in/i)
  })

  test('invalid bearer token is 401', async ({ request }) => {
    const res = await request.post('/api/valuate', {
      headers: { Authorization: 'Bearer not-a-real-token' },
      data: { make: 'Cessna', model: '172S', year: '2004' },
    })
    expect(res.status()).toBe(401)
  })

  test('logged-out submit opens sign-in and does not POST /api/valuate', async ({ page }) => {
    await fillMidtimeValuation(page)
    const valuatePosts: string[] = []
    page.on('request', (req) => {
      if (req.method() === 'POST' && req.url().includes('/api/valuate')) {
        valuatePosts.push(req.url())
      }
    })
    await pane(page, 'val').getByRole('button', { name: 'Get honest valuation' }).click()
    await expect(loginDialog(page)).toBeVisible()
    await expect(valuationResult(page)).not.toContainText('AIRCRAFT VALUATION')
    expect(valuatePosts).toEqual([])
  })

  test('OTP from the valuation dialog then a second submit values', async ({ page }) => {
    await fillMidtimeValuation(page)
    await pane(page, 'val').getByRole('button', { name: 'Get honest valuation' }).click()
    await expect(loginDialog(page)).toBeVisible()

    const email = uniqueTestEmail()
    await requestOtp(page, email)
    const code = await fetchOtp(email)
    const dialog = loginDialog(page)
    await dialog.getByLabel(/verification code/i).fill(code)
    await dialog.getByRole('button', { name: /^verify$/i }).click()
    await expect(manageAccountButton(page)).toBeVisible({ timeout: 15_000 })
    await expect(dialog).toBeHidden()

    await expect(field(pane(page, 'val'), 'Make')).toHaveValue('Cessna')
    await expect(field(pane(page, 'val'), 'Model')).toHaveValue('172S')
    await expect(valuationResult(page)).not.toContainText('AIRCRAFT VALUATION')

    const session = await page.evaluate(() => JSON.parse(localStorage.getItem('spv-auth') || 'null'))
    const userId = session?.user?.id as string | undefined
    if (!userId) throw new Error('OTP session had no user id')
    await setProfile(userId, { credit_balance: 5 })

    await submitValuation(page)
  })
})

test.describe('signed in', () => {
  let account: { email: string; userId: string }

  test.beforeEach(async ({ page }) => {
    account = await seedAdminSession(page)
    await openApp(page)
    await expect(manageAccountButton(page)).toBeVisible({ timeout: 15_000 })
  })

test('valuation wait screen shows a large AirLogbooks name and airlogbooks.com link', async ({ page }) => {
  delayAnthropicValuate(8_000)
  await fillMidtimeValuation(page)
  await pane(page, 'val').getByRole('button', { name: 'Get honest valuation' }).click()

  const tip = page.locator('#v-partner-tip')
  await expect(tip).toBeVisible()
  await expect(tip).toContainText('Did you know? Digitized logbooks often make aircraft easier to sell')
  const nameLink = tip.getByRole('link', { name: 'AirLogbooks', exact: true })
  const siteLink = tip.getByRole('link', { name: 'airlogbooks.com', exact: true })
  await expect(nameLink).toBeVisible()
  await expect(siteLink).toBeVisible()
  await expect(nameLink).toHaveAttribute('href', /https:\/\/airlogbooks\.com\/?\?/)
  await expect(siteLink).toHaveAttribute('href', /https:\/\/airlogbooks\.com\/?\?/)

  const desktopName = await nameLink.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))
  const desktopUrl = await siteLink.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))
  expect(desktopName).toBeGreaterThanOrEqual(32)
  expect(desktopUrl).toBeGreaterThanOrEqual(18)

  await page.setViewportSize({ width: 390, height: 844 })
  await expect(nameLink).toBeVisible()
  await expect(siteLink).toBeVisible()
  const mobileName = await nameLink.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))
  const mobileUrl = await siteLink.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))
  expect(mobileName).toBeGreaterThanOrEqual(28)
  expect(mobileUrl).toBeGreaterThanOrEqual(18)

  await expect(valuationResult(page)).toContainText('AIRCRAFT VALUATION', { timeout: 20_000 })
})

test('valuation form explains how to paste a listing from an ad', async ({ page }) => {
  await openTab(page, 'val')
  const help = pane(page, 'val').getByTestId('listing-paste-help')
  await expect(help).toContainText('Open the ad.')
  await expect(help).toContainText('Use Print.')
  await expect(help).toContainText('Select All, then copy.')
  await expect(help).toContainText('Paste into this form.')
  await expect(help).toContainText('Controller.com: Open the ad. Use Print. Then Select All, copy, and paste into this form.')
  await expect(help).toContainText('Mac: Print is Command-P. Select All is Command-A. Copy is Command-C. Paste is Command-V.')
  await expect(help).toContainText('Windows: Print is Ctrl-P. Select All is Ctrl-A. Copy is Ctrl-C. Paste is Ctrl-V.')
})

test('parse listing auto-fills identity, times, and G1000', async ({ page }) => {
  await openTab(page, 'val')
  const form = pane(page, 'val')
  await field(form, 'Paste a listing').fill('2004 Cessna 172S, 3200 TTAF, G1000, no damage history')
  await form.getByRole('button', { name: 'Auto-fill from listing' }).click()
  await expect(field(form, 'Make')).toHaveValue('Cessna')
  await expect(field(form, 'Model')).toHaveValue('172S')
  await expect(field(form, 'Year')).toHaveValue('2004')
  await expect(field(form, /total time/i)).toHaveValue('3200')
  await expect(field(form, 'Engine SMOH (hrs)')).toHaveValue('850')
  await openAvionics(page)
  await expect(form.getByRole('checkbox', { name: 'G1000', exact: true })).toBeChecked()
})

test('pasted listing fills last annual month and year', async ({ page }) => {
  await openTab(page, 'val')
  const form = pane(page, 'val')
  await field(form, 'Paste a listing').fill(
    [
      '2007 CIRRUS SR22-G3 TURBO',
      'Registration: N423SR',
      'Total Airframe Time: 2,656.9 hours',
      'Approximately 300 flight hours SMOH',
      'Annual inspection completed June 2026',
      'Inspection Status Annual: June 2026',
    ].join('\n'),
  )
  await form.getByRole('button', { name: 'Auto-fill from listing' }).click()
  await expect(field(form, 'Make')).toHaveValue('CIRRUS')
  await expect(field(form, 'Model')).toHaveValue('SR22-G3 TURBO')
  await expect(field(form, 'Year')).toHaveValue('2007')
  await expect(field(form, /total time/i)).toHaveValue('2656.9')
  await expect(field(form, 'Engine SMOH (hrs)')).toHaveValue('300')
  await expect(form.locator('#v-annual-month')).toHaveValue('06')
  await expect(form.locator('#v-annual-year')).toHaveValue('2026')
  await expect(form.locator('#av-taws')).not.toBeChecked()
})

test('pasted listing checks TAWS only when the listing names it', async ({ page }) => {
  await openTab(page, 'val')
  const form = pane(page, 'val')
  await field(form, 'Paste a listing').fill('2004 Cessna 172S, G1000, TAWS-B, no damage history')
  await form.getByRole('button', { name: 'Auto-fill from listing' }).click()
  await expect(field(form, 'Make')).toHaveValue('Cessna')
  await expect(form.locator('#av-taws')).toBeChecked()
})

test('avionics panel is prominent and required before valuation', async ({ page }) => {
  await openTab(page, 'val')
  const form = pane(page, 'val')
  const panel = form.getByTestId('avionics-panel')
  await expect(panel).toBeVisible()
  await expect(panel.locator('label[for="v-avionics-package"]')).toHaveCSS('font-weight', '800')
  await expect(panel.locator('label[for="v-avionics-package"]')).toHaveCSS('font-size', '22px')
  await expect(panel).toContainText('Show the panel you are proud of')
  await expect(panel).toContainText('The dropdown is the general panel')
  await expect(panel).toContainText('itemized choices are for a more precise valuation')
  await expect(panel).toContainText("What's in your panel?")
  await expect(panel).toContainText('Choose the panel that most closely resembles your aircraft')
  await expect(panel).toContainText('select your individual avionics below for a more precise valuation')
  await expect(panel.getByTestId('avionics-panel-thumbs').locator('.avionics-panel-thumb')).toHaveCount(8)
  await expect(panel.getByText(/itemize for precision/i)).toBeVisible()
  await expect(field(form, 'Install year')).toBeVisible()
  await expect(field(form, 'Install quality')).toBeVisible()
  await expect(field(form, 'Avionics panel')).toHaveValue('')
  await panel.getByRole('button', { name: 'Steam / round-gauge', exact: true }).click()
  await expect(field(form, 'Avionics panel')).toHaveValue('Steam / round-gauge (basic)')
  await panel.getByRole('button', { name: 'Enlarge Steam / round-gauge photo' }).click()
  const modal = page.getByTestId('avionics-photo-modal')
  await expect(modal).toBeVisible()
  await expect(modal.getByRole('heading', { name: 'Steam / round-gauge cockpit' })).toBeVisible()
  await expect(modal.getByRole('link', { name: 'Wikimedia Commons source' })).toBeVisible()
  await modal.getByRole('button', { name: 'Close photo' }).click()
  await expect(modal).toHaveCount(0)
  await field(form, 'Avionics panel').selectOption('')

  await openAvionics(page)
  await expect(form.getByRole('button', { name: 'Enlarge photo of G5 (single or dual)' })).toBeVisible()
  await expect(form.getByRole('button', { name: 'Enlarge photo of GI 275', exact: true })).toBeVisible()
  await expect(form.getByRole('button', { name: 'Enlarge photo of GNS 430W (WAAS)' })).toBeVisible()
  await expect(form.getByRole('button', { name: 'Enlarge photo of GNS 530W (WAAS)' })).toBeVisible()
  await expect(form.getByRole('button', { name: 'Enlarge photo of GFC 500 autopilot' })).toBeVisible()
  await expect(form.getByRole('button', { name: 'Enlarge photo of GTN 750Xi' })).toHaveCount(0)
  await expect(form.getByRole('button', { name: 'Enlarge photo of GTN 650Xi' })).toHaveCount(0)
  const g5 = form.locator('#av-g5')
  await expect(g5).not.toBeChecked()
  await form.getByRole('button', { name: 'Enlarge photo of G5 (single or dual)' }).click()
  await expect(modal).toBeVisible()
  await expect(modal.getByRole('heading', { name: 'Garmin G5' })).toBeVisible()
  await expect(g5).not.toBeChecked()
  await page.keyboard.press('Escape')
  await expect(modal).toHaveCount(0)

  const panelBox = await panel.boundingBox()
  const comfortBox = await form.locator('.equip-prominent').boundingBox()
  expect(panelBox && comfortBox && panelBox.y < comfortBox.y).toBeTruthy()

  await field(form, 'Make').fill('Cessna')
  await field(form, 'Model').fill('172S')
  await expectAlert(
    page,
    () => form.getByRole('button', { name: 'Get honest valuation' }).click(),
    'Select an avionics panel.',
  )
})

test('parse listing failure alerts the user', async ({ page, consoleGuard }) => {
  consoleGuard.allow(400, 500, /Parse failed/)
  failAnthropic('listing')
  await openTab(page, 'val')
  const form = pane(page, 'val')
  await field(form, 'Paste a listing').fill('not a real listing')
  await expectAlert(
    page,
    () => form.getByRole('button', { name: 'Auto-fill from listing' }).click(),
    'Could not parse listing',
  )
})

test('missing SMOH applies a fresh-engine premium of $23k', async ({ page }) => {
  await fillValuation(page, { make: 'Cessna', model: '172S', year: '2004' })
  await submitValuation(page)
  await expectValuationDollars(page, 318_000, 343_000, 303_000)
  await expect(valuationResult(page)).toContainText('Engine time premium')
})

test('mid-time SMOH leaves the AI baseline unchanged', async ({ page }) => {
  await fillMidtimeValuation(page)
  await submitValuation(page)
  await expectValuationDollars(
    page,
    AI_BASELINE.fairMarketValue,
    AI_BASELINE.sellerAsk,
    AI_BASELINE.buyerTarget,
  )
})

test('out of annual deducts a flat $50k', async ({ page }) => {
  await fillMidtimeValuation(page, { outOfAnnual: true })
  await submitValuation(page)
  await expectValuationDollars(page, 245_000, 270_000, 230_000)
})

test('avionics panel package adds package dollars when no boxes are checked', async ({ page }) => {
  await fillMidtimeValuation(page, {
    avionicsPackage: 'Modern Garmin suite (GTN + glass + GFC autopilot)',
  })
  await submitValuation(page)
  await expectValuationDollars(page, 340_000, 365_000, 325_000)
  await expect(valuationResult(page)).toContainText('+$45,000')
  await expect(valuationResult(page)).toContainText('Modern Garmin suite')
})

test('itemized avionics skip the panel-package dollar add', async ({ page }) => {
  await fillMidtimeValuation(page, {
    avionicsPackage: 'Modern Garmin suite (GTN + glass + GFC autopilot)',
  })
  await checkAvionics(page, 'G1000')
  await submitValuation(page)
  await expectValuationDollars(
    page,
    AI_BASELINE.fairMarketValue,
    AI_BASELINE.sellerAsk,
    AI_BASELINE.buyerTarget,
  )
  await expect(valuationResult(page)).not.toContainText('+$45,000')
})

test('install year and install quality fields sit under the avionics panel', async ({ page }) => {
  await openTab(page, 'val')
  const form = pane(page, 'val')
  const panel = form.getByTestId('avionics-panel')
  await expect(field(form, 'Avionics panel')).toBeVisible()
  await expect(panel.getByLabel('Install year')).toBeVisible()
  await expect(panel.getByLabel('Install quality')).toBeVisible()
  await expect(field(form, 'Install year')).toBeVisible()
  await expect(field(form, 'Install quality')).toBeVisible()
  await field(form, 'Install year').fill('2018')
  await field(form, 'Install quality').selectOption('Poor — questionable install')
  await expect(field(form, 'Install year')).toHaveValue('2018')
  await expect(field(form, 'Install quality')).toHaveValue('Poor — questionable install')
})

test('poor install quality lowers the modern Garmin package add', async ({ page }) => {
  await fillMidtimeValuation(page, {
    avionicsPackage: 'Modern Garmin suite (GTN + glass + GFC autopilot)',
  })
  await field(pane(page, 'val'), 'Install quality').selectOption('Poor — questionable install')
  await submitValuation(page)
  await expectValuationDollars(page, 327_000, 352_000, 312_000)
  await expect(valuationResult(page)).toContainText('+$31,500')
})

test('avionics panel dropdown lists factory Entegra and factory plus ADS-B', async ({ page }) => {
  await openTab(page, 'val')
  const panel = field(pane(page, 'val'), 'Avionics panel')
  await expect(
    panel.locator('option', { hasText: 'Avidyne Entegra — 2003–2007 factory; 2008 if still Entegra' }),
  ).toHaveCount(1)
  await expect(
    panel.locator('option', { hasText: 'Factory avionics plus ADS-B — 2007 Entegra, dual GNS 430W, S-TEC 55X' }),
  ).toHaveCount(1)
  await expect(
    panel.locator('option', { hasText: 'Factory Cirrus Perspective plus ADS-B — 2008 option, 2009–2016 standard' }),
  ).toHaveCount(1)
})

test('factory avionics plus ADS-B stays on the factory baseline', async ({ page }) => {
  await fillMidtimeValuation(page, {
    make: 'Cirrus',
    model: 'SR22',
    year: '2007',
    avionicsPackage: 'Factory avionics plus ADS-B',
    asking: '400000',
  })
  await submitValuation(page)
  await expectValuationDollars(
    page,
    AI_BASELINE.fairMarketValue,
    AI_BASELINE.sellerAsk,
    AI_BASELINE.buyerTarget,
  )
  const result = valuationResult(page)
  await expect(result).toContainText('Factory avionics plus ADS-B')
  await expect(result.locator('.metric').filter({ hasText: 'Avionics' })).toContainText('0%')
  await expect(result).not.toContainText('+$45,000')
  await expect(result).not.toContainText('+$60,000')
  await expect(result).not.toContainText('Modern glass premium')
  await expect(result).not.toContainText('+5%')
  await expect(result).not.toContainText('above-average avionics')
})

test('factory Cirrus Perspective plus ADS-B stays on the factory baseline', async ({ page }) => {
  await fillMidtimeValuation(page, {
    make: 'Cirrus',
    model: 'SR22',
    year: '2010',
    avionicsPackage: 'Factory Cirrus Perspective plus ADS-B',
  })
  await submitValuation(page)
  await expectValuationDollars(
    page,
    AI_BASELINE.fairMarketValue,
    AI_BASELINE.sellerAsk,
    AI_BASELINE.buyerTarget,
  )
  const result = valuationResult(page)
  await expect(result).toContainText('Factory Cirrus Perspective plus ADS-B')
  await expect(result.locator('.metric').filter({ hasText: 'Avionics' })).toContainText('0%')
  await expect(result).not.toContainText('+$45,000')
  await expect(result).not.toContainText('+$60,000')
  await expect(result).not.toContainText('Modern glass premium')
  await expect(result).not.toContainText('+5%')
})

test('factory package plus itemized factory boxes stays on the factory baseline', async ({ page }) => {
  await fillMidtimeValuation(page, {
    make: 'Cirrus',
    model: 'SR22',
    year: '2007',
    avionicsPackage: 'Factory avionics plus ADS-B',
  })
  await checkAvionics(page, 'Entegra PFD/MFD (R9)')
  await submitValuation(page)
  await expectValuationDollars(
    page,
    AI_BASELINE.fairMarketValue,
    AI_BASELINE.sellerAsk,
    AI_BASELINE.buyerTarget,
  )
  const result = valuationResult(page)
  await expect(result.locator('.metric').filter({ hasText: 'Avionics' })).toContainText('0%')
  await expect(result).not.toContainText('+$45,000')
  await expect(result).not.toContainText('+$60,000')
})

test('Avidyne Entegra stays on the factory baseline', async ({ page }) => {
  await fillMidtimeValuation(page, {
    make: 'Cirrus',
    model: 'SR22',
    year: '2007',
    avionicsPackage: 'Avidyne Entegra',
  })
  await submitValuation(page)
  await expectValuationDollars(
    page,
    AI_BASELINE.fairMarketValue,
    AI_BASELINE.sellerAsk,
    AI_BASELINE.buyerTarget,
  )
  const result = valuationResult(page)
  await expect(result).toContainText('Avidyne Entegra')
  await expect(result.locator('.metric').filter({ hasText: 'Avionics' })).toContainText('0%')
  await expect(result).not.toContainText('Modern glass premium')
  await expect(result).not.toContainText('+5%')
})

test('missing logbooks apply a −18% records adjustment', async ({ page }) => {
  await fillMidtimeValuation(page, { logbooks: 'Missing / incomplete' })
  await submitValuation(page)
  await expectValuationDollars(page, 242_000, 262_000, 230_000)
  await expect(valuationResult(page)).toContainText('Records deduction')
  await expect(valuationResult(page)).toContainText('incomplete/missing logbooks')
  await expect(valuationResult(page)).toContainText('-18% records')
})

test('complete logs and clean damage apply a +7% records premium', async ({ page }) => {
  await fillMidtimeValuation(page, {
    logbooks: 'Complete since new',
    damage: 'None (clean, verified)',
  })
  await submitValuation(page)
  await expectValuationDollars(page, 316_000, 342_000, 300_000)
  await expect(valuationResult(page)).toContainText('Records premium')
  await expect(valuationResult(page)).toContainText('+7% records')
})

test('major documented damage applies a −12% records adjustment', async ({ page }) => {
  await fillMidtimeValuation(page, { damage: 'Repaired, major (documented)' })
  await submitValuation(page)
  await expectValuationDollars(page, 260_000, 282_000, 246_000)
  await expect(valuationResult(page)).toContainText('Records deduction')
  await expect(valuationResult(page)).toContainText('damage history')
  await expect(valuationResult(page)).toContainText('-12% records')
})

test('twin mid-time engines leave the AI baseline unchanged', async ({ page }) => {
  await fillValuation(page, {
    make: 'Beech',
    model: '58P',
    year: '1981',
    engines: '2',
    smohL: '1000',
    smohR: '1000',
  })
  await expect(field(pane(page, 'val'), 'Left engine SMOH (hrs)')).toBeVisible()
  await submitValuation(page)
  await expectValuationDollars(
    page,
    AI_BASELINE.fairMarketValue,
    AI_BASELINE.sellerAsk,
    AI_BASELINE.buyerTarget,
  )
})

test('IO-550 conversion on a pre-1996 Bonanza adds the STC premium', async ({ page }) => {
  await fillValuation(page, {
    make: 'Beech',
    model: 'A36',
    year: '1990',
    smoh: '1000',
    conversion: 'IO-550 conversion',
  })
  await expect(page.getByTestId('engine-tbo-note')).toContainText(/IO-550|TBO/i, { timeout: 10_000 })
  await submitValuation(page)
  // Mid-time engine adj is $0. STC premium at 50% life: $26,500 → $27,000.
  await expectValuationDollars(page, 322_000, 347_000, 307_000)
  await expect(valuationResult(page)).toContainText('IO-550 conversion')
  await expect(valuationResult(page)).toContainText('+$27,000')
})

test('factory Cirrus SR22 IO-550-N is standard equipment, not a conversion', async ({ page }) => {
  await lookupN(page, '22G3')
  await expect(lookupResult(page)).toContainText('SR22')
  await lookupResult(page).getByRole('button', { name: 'Get valuation' }).click()
  await expect(field(pane(page, 'val'), 'Engine')).toHaveValue(/IO-550-N/)
  await expect(page.getByTestId('engine-tbo-note')).toContainText(/IO-550|TBO/i, { timeout: 10_000 })
  await field(pane(page, 'val'), 'Engine SMOH (hrs)').fill('1100')
  await field(pane(page, 'val'), 'Avionics panel').selectOption('Steam / round-gauge (basic)')
  await submitValuation(page)
  await expectValuationDollars(
    page,
    AI_BASELINE.fairMarketValue,
    AI_BASELINE.sellerAsk,
    AI_BASELINE.buyerTarget,
  )
  await expect(valuationResult(page)).not.toContainText('IO-550 conversion')
})

test('factory Cirrus SR22T TSIO-550-K is standard equipment, not a conversion', async ({ page }) => {
  await lookupN(page, '22T')
  await expect(lookupResult(page)).toContainText('SR22T')
  await lookupResult(page).getByRole('button', { name: 'Get valuation' }).click()
  await expect(field(pane(page, 'val'), 'Engine')).toHaveValue(/TSIO-550-K/)
  await expect(page.getByTestId('engine-tbo-note')).toContainText(/TSIO-550|TBO/i, { timeout: 10_000 })
  await field(pane(page, 'val'), 'Engine SMOH (hrs)').fill('900')
  await field(pane(page, 'val'), 'Avionics panel').selectOption('Steam / round-gauge (basic)')
  await submitValuation(page)
  await expectValuationDollars(
    page,
    AI_BASELINE.fairMarketValue,
    AI_BASELINE.sellerAsk,
    AI_BASELINE.buyerTarget,
  )
  await expect(valuationResult(page)).not.toContainText('IO-550 conversion')
})

test('factory SR22TN Tornado Alley does not add a turbo-normalized premium', async ({ page }) => {
  await fillValuation(page, {
    make: 'Cirrus',
    model: 'SR22TN',
    year: '2007',
    smoh: '1000',
    notes: 'Continental IO-550-N Tornado Alley Turbo-Normalized',
  })
  await submitValuation(page)
  await expectValuationDollars(
    page,
    AI_BASELINE.fairMarketValue,
    AI_BASELINE.sellerAsk,
    AI_BASELINE.buyerTarget,
  )
  await expect(valuationResult(page)).not.toContainText('Turbonormalized IO-550')
  await expect(valuationResult(page)).not.toContainText('IO-550 conversion')
})

test('factory 1998 Bonanza IO-550 without conversion evidence stays on the baseline', async ({ page }) => {
  await fillValuation(page, {
    make: 'Beech',
    model: 'A36',
    year: '1998',
    smoh: '1000',
    notes: 'Continental IO-550-B',
  })
  await submitValuation(page)
  await expectValuationDollars(
    page,
    AI_BASELINE.fairMarketValue,
    AI_BASELINE.sellerAsk,
    AI_BASELINE.buyerTarget,
  )
  await expect(valuationResult(page)).not.toContainText('IO-550 conversion')
})

test('Cirrus IO-550 conversion still adds the STC premium when conversion evidence is present', async ({ page }) => {
  await fillValuation(page, {
    make: 'Cirrus',
    model: 'SR22',
    year: '2008',
    smoh: '1000',
    conversion: 'IO-550 conversion',
  })
  await expect(page.getByTestId('engine-tbo-note')).toContainText(/IO-550|TBO/i, { timeout: 10_000 })
  await submitValuation(page)
  await expectValuationDollars(page, 322_000, 347_000, 307_000)
  await expect(valuationResult(page)).toContainText('IO-550 conversion')
  await expect(valuationResult(page)).toContainText('+$27,000')
})

test('1962 Beech H-18 N62CJ below the market floor is lifted to about $325,000', async ({ page }) => {
  await fillValuation(page, {
    make: 'Beech',
    model: 'H-18',
    year: '1962',
    engines: '2',
    notes: 'N62CJ',
  })
  await submitValuation(page)
  await expectValuationDollars(page, 325_000, 355_000, 305_000)
  await expect(valuationResult(page)).toContainText('Market calibration applied for Beech 18 N62CJ')
})

test('a Beech G18S stays on the model baseline', async ({ page }) => {
  await fillValuation(page, { make: 'Beech', model: 'G18S', year: '1960', engines: '2' })
  await submitValuation(page)
  // Blank SMOH adds a $23,000 fresh-engine premium on the model baseline.
  await expectValuationDollars(page, 318_000, 343_000, 303_000)
  await expect(valuationResult(page)).not.toContainText('N62CJ')
})

test('equipped F33A below the market floor is lifted to the 2025-2026 band', async ({ page }) => {
  await fillMidtimeValuation(page, {
    make: 'Beech',
    model: 'F33A',
    year: '1985',
    notes: 'GTN 750, G500, GFC 500',
  })
  await submitValuation(page)
  await expectValuationDollars(page, 330_000, 345_000, 310_000)
  await expect(valuationResult(page)).toContainText('Market calibration applied for equipped F33A')
})

test('Cirrus make/model reveals the generation selector', async ({ page }) => {
  await fillValuation(page, { make: 'Cirrus', model: 'SR22T', year: '2018', smoh: '1000' })
  const gen = field(pane(page, 'val'), 'Cirrus generation')
  await expect(gen).toBeVisible()
  await expect(gen).toHaveValue('G6')
  await submitValuation(page)
  await expect(valuationResult(page)).toContainText('AIRCRAFT VALUATION')
})

test('asking price renders the listing-vs-market narrative', async ({ page }) => {
  await fillMidtimeValuation(page, { asking: '400000' })
  await submitValuation(page)
  await expect(valuationResult(page)).toContainText('Listing ask')
  await expect(valuationResult(page)).toContainText(usd(400_000))
  await expect(valuationResult(page)).toContainText('above our fair market value')
})

test('empty make and model alerts the user', async ({ page }) => {
  await openTab(page, 'val')
  await expectAlert(
    page,
    () => pane(page, 'val').getByRole('button', { name: 'Get honest valuation' }).click({ force: true }),
    'Enter make and model.',
  )
})

test('Anthropic 500 surfaces a valuation failure', async ({ page, consoleGuard }) => {
  consoleGuard.allow(502, /Valuation error/)
  failAnthropic('valuate')
  await fillMidtimeValuation(page)
  await pane(page, 'val').getByRole('button', { name: 'Get honest valuation' }).click()
  await expect(valuationResult(page)).toContainText('Failed:', { timeout: 20_000 })
})

test('successful valuation writes clientId and a usage_events row', async ({ page }) => {
  await fillMidtimeValuation(page)
  await submitValuation(page)
  const clientId = await page.evaluate(() => localStorage.getItem('spv_client_id'))
  expect(clientId).toBeTruthy()
  const rows = await fetchUsageEvents(clientId as string)
  expect(rows.length).toBeGreaterThan(0)
  expect(rows[0].feature).toBe('valuate')
  expect(rows[0].user_id).toBe(account.userId)
  expect(rows[0].metadata).toMatchObject({ make: 'Cessna', model: '172S' })
})

test('lookup 172SP then value uses the IO-360 overhaul cost', async ({ page }) => {
  await lookupN(page, '172SP')
  await expect(lookupResult(page)).toContainText('CESSNA')
  await lookupResult(page).getByRole('button', { name: 'Get valuation' }).click()
  await expect(field(pane(page, 'val'), 'Engine')).toHaveValue(/IO-360-L2A/)
  await expect(page.getByTestId('engine-tbo-note')).toContainText('IO-360', { timeout: 10_000 })
  await field(pane(page, 'val'), 'Avionics panel').selectOption('Steam / round-gauge (basic)')
  await submitValuation(page)
  // Empty SMOH → 0 hrs. IO-360 overhaul $36k / 2 = $18k fresh premium.
  await expectValuationDollars(page, 313_000, 338_000, 298_000)
  await expect(valuationResult(page)).toContainText('Engine time premium')
})

test('engine life bar appears after entering SMOH', async ({ page }) => {
  await fillMidtimeValuation(page)
  const life = page.getByTestId('engine-life')
  await expect(life).toContainText('life remaining', { timeout: 10_000 })
  await expect(life).toContainText('50%')
})
})

test.describe('valuation counter', () => {
  test('successful valuations increment profiles.valuation_count', async ({ page }) => {
    const { userId } = await seedAdminSession(page)
    await openApp(page)
    await expect(manageAccountButton(page)).toBeVisible({ timeout: 15_000 })
    expect((await fetchProfile(userId))?.valuation_count ?? 0).toBe(0)

    await fillMidtimeValuation(page)
    await submitValuation(page)
    expect((await fetchProfile(userId))?.valuation_count).toBe(1)

    await submitValuation(page)
    expect((await fetchProfile(userId))?.valuation_count).toBe(2)

    await manageAccountButton(page).click()
    await expect(accountDialog(page).getByLabel('Valuations run')).toHaveText('2')
    await expect(accountDialog(page).getByLabel('Paid credits')).toHaveText('18')
  })

  test('Anthropic 500 does not increment the account counter', async ({ page, consoleGuard }) => {
    consoleGuard.allow(502, /Valuation error/)
    const { userId } = await seedAdminSession(page)
    await openApp(page)
    await expect(manageAccountButton(page)).toBeVisible({ timeout: 15_000 })

    failAnthropic('valuate')
    await fillMidtimeValuation(page)
    await pane(page, 'val').getByRole('button', { name: 'Get honest valuation' }).click()
    await expect(valuationResult(page)).toContainText('Failed:', { timeout: 20_000 })
    expect((await fetchProfile(userId))?.valuation_count ?? 0).toBe(0)
  })

  test('accounts have independent valuation counters', async ({ page }) => {
    const a = await seedAdminSession(page)
    await openApp(page)
    await expect(manageAccountButton(page)).toBeVisible({ timeout: 15_000 })
    await fillMidtimeValuation(page)
    await submitValuation(page)
    await submitValuation(page)
    expect((await fetchProfile(a.userId))?.valuation_count).toBe(2)

    const b = await signInWithAdminSession(page)
    await fillMidtimeValuation(page)
    await submitValuation(page)
    expect((await fetchProfile(a.userId))?.valuation_count).toBe(2)
    expect((await fetchProfile(b.userId))?.valuation_count).toBe(1)
  })
})

test.describe('credit gate', () => {
  test('a signed-in account with no credits is 402 and skips Anthropic', async ({ page, consoleGuard }) => {
    consoleGuard.allow(402)
    const { userId } = await seedAdminSession(page)
    await setProfile(userId, { valuation_count: 0, credit_balance: 0 })
    await openApp(page)
    await expect(manageAccountButton(page)).toBeVisible({ timeout: 15_000 })
    await fillMidtimeValuation(page)

    const before = getAnthropicValuateHits()
    const resP = page.waitForResponse((r) => r.url().includes('/api/valuate') && r.request().method() === 'POST')
    await pane(page, 'val').getByRole('button', { name: 'Get honest valuation' }).click()
    const res = await resP
    expect(res.status()).toBe(402)
    expect(getAnthropicValuateHits()).toBe(before)
    await expect(paywallDialog(page)).toBeVisible()
    await expect(paywallDialog(page)).toContainText(/\$29\.95/)
    await expect(paywallDialog(page).getByRole('button', { name: '1 detailed valuation — $29.95' })).toBeVisible()
    await expect(paywallDialog(page).getByRole('button', { name: '5 detailed valuations — $119.95' })).toBeVisible()
    await expect(valuationResult(page)).not.toContainText('Failed:')
    expect((await fetchProfile(userId))?.valuation_count).toBe(0)
  })

  test('Anthropic 500 does not consume a paid credit', async ({ page, consoleGuard }) => {
    consoleGuard.allow(502, /Valuation error/)
    const { userId } = await seedAdminSession(page)
    await setProfile(userId, { valuation_count: 0, credit_balance: 1 })
    await openApp(page)
    await expect(manageAccountButton(page)).toBeVisible({ timeout: 15_000 })

    failAnthropic('valuate')
    await fillMidtimeValuation(page)
    await pane(page, 'val').getByRole('button', { name: 'Get honest valuation' }).click()
    await expect(valuationResult(page)).toContainText('Failed:', { timeout: 20_000 })
    expect((await fetchProfile(userId))?.valuation_count).toBe(0)
    expect((await fetchProfile(userId))?.credit_balance ?? 0).toBe(1)
  })

  test('paid credit is consumed on a successful valuation', async ({ page }) => {
    const { userId } = await seedAdminSession(page)
    await setProfile(userId, { valuation_count: 0, credit_balance: 1 })
    await openApp(page)
    await expect(manageAccountButton(page)).toBeVisible({ timeout: 15_000 })
    await fillMidtimeValuation(page)
    await submitValuation(page)

    const profile = await fetchProfile(userId)
    expect(profile?.valuation_count).toBe(1)
    expect(profile?.credit_balance).toBe(0)
  })

  test('no paid credits opens the paywall', async ({ page, consoleGuard }) => {
    consoleGuard.allow(402)
    const { userId } = await seedAdminSession(page)
    await setProfile(userId, { valuation_count: 0, credit_balance: 0 })
    await openApp(page)
    await expect(manageAccountButton(page)).toBeVisible({ timeout: 15_000 })
    await fillMidtimeValuation(page)

    const before = getAnthropicValuateHits()
    await pane(page, 'val').getByRole('button', { name: 'Get honest valuation' }).click()
    await expect(paywallDialog(page)).toBeVisible()
    await expect(valuationResult(page)).not.toContainText('AIRCRAFT VALUATION')
    expect(getAnthropicValuateHits()).toBe(before)
    expect((await fetchProfile(userId))?.valuation_count).toBe(0)
  })

  test('accounts have independent paid balances', async ({ page, consoleGuard }) => {
    consoleGuard.allow(402)
    const a = await seedAdminSession(page)
    await setProfile(a.userId, { valuation_count: 0, credit_balance: 1 })
    await openApp(page)
    await expect(manageAccountButton(page)).toBeVisible({ timeout: 15_000 })
    await fillMidtimeValuation(page)
    await submitValuation(page)
    expect(await fetchProfile(a.userId)).toMatchObject({ valuation_count: 1, credit_balance: 0 })

    const b = await signInWithAdminSession(page)
    await setProfile(b.userId, { valuation_count: 0, credit_balance: 0 })
    await fillMidtimeValuation(page)
    await pane(page, 'val').getByRole('button', { name: 'Get honest valuation' }).click()
    await expect(paywallDialog(page)).toBeVisible()
    expect(await fetchProfile(a.userId)).toMatchObject({ valuation_count: 1, credit_balance: 0 })
    expect(await fetchProfile(b.userId)).toMatchObject({ valuation_count: 0, credit_balance: 0 })
  })
})

test.describe('valuation form persist', () => {
  test('reload restores filled fields from localStorage', async ({ page }) => {
    await openApp(page)
    await fillValuation(page, {
      make: 'Cessna',
      model: '172S',
      year: '2004',
      smoh: '850',
      asking: '189000',
      notes: 'Hangared, no damage',
      outOfAnnual: true,
      logbooks: 'Complete since new',
    })
    await checkAvionics(page, 'G1000')

    const stored = JSON.parse(
      (await page.evaluate(() => localStorage.getItem('spv_valuation_form'))) || 'null',
    ) as { make?: string; avChecked?: Record<string, boolean> } | null
    expect(stored).toMatchObject({
      make: 'Cessna',
      model: '172S',
      year: '2004',
      smoh: '850',
      asking: '189000',
      notes: 'Hangared, no damage',
      outOfAnnual: true,
      logbooks: 'Complete since new',
    })
    expect(stored?.avChecked?.['av-g1000']).toBe(true)

    await page.reload({ waitUntil: 'domcontentloaded' })
    await openTab(page, 'val')
    const form = pane(page, 'val')
    await expect(field(form, 'Make')).toHaveValue('Cessna')
    await expect(field(form, 'Model')).toHaveValue('172S')
    await expect(field(form, 'Year')).toHaveValue('2004')
    await expect(field(form, 'Engine SMOH (hrs)')).toHaveValue('850')
    await expect(field(form, 'Asking price ($)')).toHaveValue('189000')
    await expect(field(form, /^notes/i)).toHaveValue('Hangared, no damage')
    await expect(form.getByRole('checkbox', { name: 'Out of annual' })).toBeChecked()
    await expect(field(form, 'Logbooks')).toHaveValue('Complete since new')
    await openAvionics(page)
    await expect(form.getByRole('checkbox', { name: 'G1000', exact: true })).toBeChecked()
    await expect(valuationResult(page)).not.toContainText('AIRCRAFT VALUATION')
  })

  test('Checkout-style return keeps the form and does not auto-submit', async ({ page }) => {
    await openApp(page)
    await fillMidtimeValuation(page, { notes: 'Keep me after checkout' })
    await openApp(page, '/?paid=1')
    await openTab(page, 'val')
    await expect(field(pane(page, 'val'), 'Make')).toHaveValue('Cessna')
    await expect(field(pane(page, 'val'), 'Model')).toHaveValue('172S')
    await expect(field(pane(page, 'val'), 'Engine SMOH (hrs)')).toHaveValue('1000')
    await expect(field(pane(page, 'val'), /^notes/i)).toHaveValue('Keep me after checkout')
    await expect(valuationResult(page)).not.toContainText('AIRCRAFT VALUATION')
    await expect(appToast(page)).toContainText(/credits added/i)
  })

  test('lookup prefill survives reload', async ({ page }) => {
    await openApp(page)
    await lookupN(page, '172SP')
    await lookupResult(page).getByRole('button', { name: 'Get valuation' }).click()
    await expect(field(pane(page, 'val'), 'Make')).toHaveValue('CESSNA')
    await expect(field(pane(page, 'val'), 'Engine')).toHaveValue(/LYCOMING\s+IO-360-L2A/)

    await page.reload({ waitUntil: 'domcontentloaded' })
    await openTab(page, 'val')
    await expect(field(pane(page, 'val'), 'Make')).toHaveValue('CESSNA')
    await expect(field(pane(page, 'val'), 'Model')).toHaveValue('172S')
    await expect(field(pane(page, 'val'), 'Year')).toHaveValue('2005')
    await expect(field(pane(page, 'val'), 'Engine')).toHaveValue(/LYCOMING\s+IO-360-L2A/)
  })
})
