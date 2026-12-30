import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { countForSale, listForSale } from '../../server/data/aircraftDb.ts'

describe('listForSale', () => {
  it('returns the same-year Cessna 172S listing and asking price', () => {
    const count = countForSale({ make: 'Cessna', model: '172S', year: 2004 })
    const listed = listForSale({ make: 'Cessna', model: '172S', year: 2004 })
    assert.equal(listed.year, 2004)
    assert.equal(listed.count, count.sameYearCount)
    assert.equal(listed.listings.length, 1)
    assert.equal(listed.listings[0].year, 2004)
    assert.ok((listed.listings[0].askingPrice || 0) > 0)
  })

  it('returns every matching listing when year is omitted', () => {
    const count = countForSale({ make: 'Cirrus', model: 'SR22-G3 TURBO' })
    const listed = listForSale({ make: 'Cirrus', model: 'SR22-G3 TURBO' })
    assert.equal(listed.year, null)
    assert.equal(listed.count, count.count)
    assert.equal(listed.listings.length, count.count)
  })
})
