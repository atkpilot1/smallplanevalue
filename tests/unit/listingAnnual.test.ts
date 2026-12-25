import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  parseAnnualFromListingText,
  resolveListingAnnual,
} from '../../utils/listingAnnual.ts'

const N423SR = `
2007 CIRRUS SR22-G3 TURBO
Registration: N423SR
Total Airframe Time: 2,656.9 hours
Approximately 300 flight hours SMOH
Annual inspection completed June 2026
Inspection Status Annual: June 2026
`

describe('parseAnnualFromListingText', () => {
  it('reads Annual: June 2026', () => {
    assert.deepEqual(parseAnnualFromListingText('Annual: June 2026'), {
      annualMonth: '06',
      annualYear: '2026',
    })
  })

  it('reads Annual inspection completed June 2026', () => {
    assert.deepEqual(parseAnnualFromListingText('Annual inspection completed June 2026'), {
      annualMonth: '06',
      annualYear: '2026',
    })
  })

  it('reads Inspection Status Annual: June 2026 from the N423SR listing', () => {
    assert.deepEqual(parseAnnualFromListingText(N423SR), {
      annualMonth: '06',
      annualYear: '2026',
    })
  })

  it('reads a numeric annual date', () => {
    assert.deepEqual(parseAnnualFromListingText('Last annual 6/2026'), {
      annualMonth: '06',
      annualYear: '2026',
    })
  })

  it('ignores dates that are not tied to the annual', () => {
    assert.equal(parseAnnualFromListingText('Chute Due April 2027. Offered June 2026.'), null)
  })

  it('returns null when the annual has no month and year', () => {
    assert.equal(parseAnnualFromListingText('Fresh annual inspection. Complete logs.'), null)
  })
})

describe('resolveListingAnnual', () => {
  it('prefers the listing text over a missing model annual', () => {
    assert.deepEqual(resolveListingAnnual('Annual: June 2026', null, null), {
      annualMonth: '06',
      annualYear: '2026',
    })
  })

  it('normalizes a model month name when the listing text has no annual date', () => {
    assert.deepEqual(resolveListingAnnual('screenshot only', 'June', 2026), {
      annualMonth: '06',
      annualYear: '2026',
    })
  })
})
