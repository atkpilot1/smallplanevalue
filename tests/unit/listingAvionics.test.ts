import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { listingMentionsTaws, sanitizeParsedAvionics } from '../../utils/listingAvionics.ts'

const N423SR = `
2007 CIRRUS SR22-G3 TURBO
Registration: N423SR
Total Airframe Time: 2,656.9 hours
Approximately 300 flight hours SMOH
Annual inspection completed June 2026
Inspection Status Annual: June 2026
`

describe('listingMentionsTaws', () => {
  it('is false when the listing has no avionics block', () => {
    assert.equal(listingMentionsTaws(N423SR), false)
  })

  it('is true when the listing names TAWS', () => {
    assert.equal(listingMentionsTaws('IFR panel with TAWS-B'), true)
  })
})

describe('sanitizeParsedAvionics', () => {
  it('drops TAWS when the listing never mentions it', () => {
    assert.deepEqual(sanitizeParsedAvionics(['IFR', 'TAWS'], N423SR), ['IFR'])
  })

  it('keeps TAWS when the listing names it', () => {
    assert.deepEqual(sanitizeParsedAvionics(['TAWS', 'GNS430'], 'Avidyne with TAWS'), ['TAWS', 'GNS430'])
  })

  it('leaves screenshot-only parses unchanged', () => {
    assert.deepEqual(sanitizeParsedAvionics(['TAWS'], ''), ['TAWS'])
  })
})
