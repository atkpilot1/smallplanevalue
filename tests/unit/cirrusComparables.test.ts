import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { findComparables } from '../../server/data/aircraftDb.ts'
import {
  classifyCirrusPanel,
  inferSubjectCirrusPanel,
  listingSearchText,
} from '../../server/data/cirrusComparables.ts'

const AVIDYNE_G3_TURBO_IDS = ['2430339', '258784469']
const PERSPECTIVE_IDS = ['2451122', '2457564', '2458849', '260864585']
const UNLABELED_G3_TURBO_ID = '2462101'

describe('classifyCirrusPanel', () => {
  it('reads Avidyne Entegra from listing text', () => {
    assert.equal(classifyCirrusPanel('Avidyne Entegra PFD/MFD EX5000'), 'avidyne')
  })

  it('reads Perspective and G1000 as the Garmin panel', () => {
    assert.equal(classifyCirrusPanel('Cirrus Perspective by Garmin Avionics'), 'perspective')
    assert.equal(classifyCirrusPanel('GARMIN G1000 AVIONICS SET'), 'perspective')
  })

  it('does not treat Garmin radios or a G500 retrofit as Perspective', () => {
    assert.equal(classifyCirrusPanel("Dual Garmin 500 TXi's Garmin GTN 750 WAAS"), null)
    assert.equal(classifyCirrusPanel('Dual Garmin GNS430 WAAS'), null)
  })

  it('keeps Perspective when the listing also names an Avidyne traffic box', () => {
    assert.equal(
      classifyCirrusPanel('Garmin Perspective avionics and Avidyne TAS 600 traffic'),
      'perspective',
    )
  })

  it('does not confirm a panel when Entegra and Perspective both appear', () => {
    assert.equal(classifyCirrusPanel('Avidyne Entegra upgraded toward Perspective'), null)
  })
})

describe('inferSubjectCirrusPanel', () => {
  it('treats a 2007 G3 as Avidyne when the form does not name a panel', () => {
    assert.equal(
      inferSubjectCirrusPanel({ make: 'Cirrus', model: 'SR22 G3 Turbo', year: '2007' }),
      'avidyne',
    )
  })

  it('treats a 2011 G3 as Perspective when the form does not name a panel', () => {
    assert.equal(
      inferSubjectCirrusPanel({ make: 'Cirrus', model: 'SR22 G3', year: 2011 }),
      'perspective',
    )
  })

  it('leaves a 2008 G3 unknown unless the form names the panel', () => {
    assert.equal(
      inferSubjectCirrusPanel({ make: 'Cirrus', model: 'SR22 G3 Turbo', year: '2008' }),
      null,
    )
    assert.equal(
      inferSubjectCirrusPanel({
        make: 'Cirrus',
        model: 'SR22 G3 Turbo',
        year: '2008',
        avionics: ['Avidyne Entegra R9'],
      }),
      'avidyne',
    )
  })
})

describe('findComparables Cirrus G3 panel split', () => {
  it('gives a 2007 Avidyne SR22 G3 Turbo the catalog Avidyne G3 Turbo GTS listings', () => {
    const comps = findComparables({
      make: 'Cirrus',
      model: 'SR22 G3 Turbo',
      year: '2007',
      avionics: ['Avidyne Entegra R9'],
      limit: 6,
    })
    const ids = comps.map((c) => c.listingId)

    for (const id of AVIDYNE_G3_TURBO_IDS) {
      assert.ok(ids.includes(id), `expected Avidyne listing ${id} in ${ids.join(',')}`)
    }
    for (const id of PERSPECTIVE_IDS) {
      assert.equal(ids.includes(id), false, `Perspective listing ${id} should not be a 2007 Avidyne baseline`)
    }

    const unlabeled = comps.find((c) => c.listingId === UNLABELED_G3_TURBO_ID)
    if (unlabeled) {
      assert.equal(classifyCirrusPanel(listingSearchText(unlabeled)), null)
    }

    const firstPanels = comps.slice(0, 2).map((c) => classifyCirrusPanel(listingSearchText(c)))
    assert.deepEqual(firstPanels, ['avidyne', 'avidyne'])

    for (const comp of comps) {
      assert.ok(comp.askingPrice > 0)
      assert.equal(comp.askingPrice, Math.round(comp.askingPrice))
    }
  })

  it('prefers Perspective listings for a Perspective subject', () => {
    const comps = findComparables({
      make: 'Cirrus',
      model: 'SR22 G3 Turbo',
      year: '2008',
      notes: 'Garmin Perspective',
      limit: 6,
    })
    assert.ok(comps.length > 0)
    assert.equal(classifyCirrusPanel(listingSearchText(comps[0])), 'perspective')
    for (const id of AVIDYNE_G3_TURBO_IDS) {
      assert.equal(
        comps.some((c) => c.listingId === id),
        false,
        `Avidyne listing ${id} should not lead a Perspective baseline`,
      )
    }
  })

  it('infers Avidyne from a 2007 year even when Entegra is not named', () => {
    const comps = findComparables({
      make: 'Cirrus',
      model: 'SR22 G3 Turbo',
      year: '2007',
      limit: 6,
    })
    for (const id of PERSPECTIVE_IDS) {
      assert.equal(comps.some((c) => c.listingId === id), false)
    }
    assert.ok(comps.some((c) => AVIDYNE_G3_TURBO_IDS.includes(c.listingId)))
  })

  it('does not change asking prices from the catalog rows', () => {
    const comps = findComparables({
      make: 'Cirrus',
      model: 'SR22 G3 Turbo',
      year: '2007',
      limit: 6,
    })
    const byId = Object.fromEntries(comps.map((c) => [c.listingId, c.askingPrice]))
    if (byId['2430339'] != null) assert.equal(byId['2430339'], 295000)
    if (byId['258784469'] != null) assert.equal(byId['258784469'], 319900)
  })

  it('still returns Cessna 172 comps without a Cirrus panel split', () => {
    const comps = findComparables({ make: 'Cessna', model: '172S', year: '2004', limit: 6 })
    assert.ok(comps.length > 0)
    assert.ok(comps.every((c) => /cessna|172/i.test(`${c.makeModel} ${c.modelGroup} ${c.title}`)))
  })
})
