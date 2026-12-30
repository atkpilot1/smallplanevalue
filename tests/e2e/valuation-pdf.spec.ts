import { test, expect } from './fixtures'
import { manageAccountButton, seedAdminSession } from './auth'
import {
  AI_BASELINE,
  fetchProfile,
  fillMidtimeValuation,
  openApp,
  pane,
  submitValuation,
  usd,
  valuationResult,
} from './helpers'

test.describe('valuation PDF download', () => {
  test('anonymous POST /api/valuation-pdf is 401', async ({ request }) => {
    const res = await request.post('/api/valuation-pdf', {
      data: {
        make: 'Cessna',
        model: '172S',
        year: '2004',
        fmv: 295000,
        buyer: 280000,
        seller: 320000,
      },
    })
    expect(res.status()).toBe(401)
  })

  test('finished valuation card downloads a PDF of the result just shown', async ({ page }) => {
    const { userId } = await seedAdminSession(page)
    await openApp(page)
    await expect(manageAccountButton(page)).toBeVisible({ timeout: 15_000 })
    await fillMidtimeValuation(page, { asking: '340000' })
    await submitValuation(page)

    const result = valuationResult(page)
    await expect(result.getByRole('button', { name: 'Download PDF' })).toBeVisible()
    await expect(result).toContainText(usd(AI_BASELINE.fairMarketValue))
    await expect(result).toContainText('This aircraft is well equipped and fairly priced for the market.')

    const countBefore = (await fetchProfile(userId))?.valuation_count ?? 0

    const downloadP = page.waitForEvent('download')
    await result.getByRole('button', { name: 'Download PDF' }).click()
    const download = await downloadP
    expect(download.suggestedFilename()).toBe('smallplanevalue-2004-cessna-172s-valuation.pdf')

    const filePath = await download.path()
    expect(filePath).toBeTruthy()
    const { readFileSync } = await import('node:fs')
    const body = readFileSync(filePath as string)
    expect(body.subarray(0, 5).toString()).toBe('%PDF-')
    const raw = body.toString('latin1')
    expect(raw).toContain('AIRCRAFT VALUATION')
    expect(raw).toContain(usd(AI_BASELINE.fairMarketValue))
    expect(raw).toContain(usd(AI_BASELINE.buyerTarget))
    expect(raw).toContain(usd(AI_BASELINE.sellerAsk))
    expect(raw).toContain('2004 Cessna 172S')
    expect(raw).toContain('This aircraft is well equipped and fairly priced for the market.')
    expect(raw).toContain('Priced slightly above market')
    expect(raw).toContain('Ask for recent annual')
    expect(raw).toContain('Not a certified appraisal')
    expect(raw).toContain('Listing ask:')

    expect((await fetchProfile(userId))?.valuation_count ?? 0).toBe(countBefore)
    await expect(pane(page, 'val').getByRole('button', { name: 'Get honest valuation' })).toBeEnabled()
  })
})
