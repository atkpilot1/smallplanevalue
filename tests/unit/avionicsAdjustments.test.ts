import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  AVIONICS_ROWS,
  adjustedPackageValue,
  capPositiveAvionicsValue,
  computeAvionicsAdjustment,
  correctNoGlassCopy,
  findAvionicsRow,
  hybridGlassVerdict,
  itemValueAdd,
  selectedHasGlassPfd,
} from '../../server/utils/avionicsAdjustments.ts'
import { collectAvionics } from '../../data/avionicsCatalog.ts'

const CIRRUS_FACTORY_PANEL = [
  'Avidyne Entegra R9',
  'GNS 430W WAAS',
  'GNS 430W WAAS',
  'S-TEC 55X',
]

describe('itemValueAdd', () => {
  it('returns depreciated resale value below installed cost', () => {
    for (const row of AVIONICS_ROWS) {
      const resale = itemValueAdd(row)
      assert.ok(resale < row.installedCost, `${row.item} resale should be below installed cost`)
      assert.ok(resale > 0, `${row.item} resale should stay positive`)
    }
  })

  it('depreciates older navigators more than current Xi units', () => {
    const legacy = AVIONICS_ROWS.find((r) => r.item === 'Garmin GNS 430W')!
    const current = AVIONICS_ROWS.find((r) => r.item === 'Garmin GTN 650Xi')!
    const legacyRetained = itemValueAdd(legacy) / legacy.installedCost
    const currentRetained = itemValueAdd(current) / current.installedCost
    assert.ok(legacyRetained < currentRetained)
    assert.equal(itemValueAdd(legacy), Math.round(legacy.installedCost * legacy.floorPct))
  })
})

describe('computeAvionicsAdjustment factory baseline', () => {
  it('does not add factory Cirrus panel equipment when the factory package is selected', () => {
    const stock = computeAvionicsAdjustment(CIRRUS_FACTORY_PANEL, {
      make: 'Cirrus',
      model: 'SR22',
      year: '2007',
      avionicsPackage: 'Factory avionics plus ADS-B',
    })
    assert.equal(stock.sumAdds, 0)
    assert.equal(stock.ifrBundleBonus, 0)
    assert.equal(stock.adsbPenalty, 0)
    assert.equal(stock.appliedValue, 0)
    assert.ok(stock.lineItems.every((li) => li.factoryBaseline && li.valueAdd === 0))
  })

  it('still prices a retrofit navigator on top of a factory Cirrus panel', () => {
    const upgraded = computeAvionicsAdjustment(
      [...CIRRUS_FACTORY_PANEL, 'GTN 750Xi', 'GTX 345 ADS-B'],
      {
        make: 'Cirrus',
        model: 'SR22',
        year: '2007',
        avionicsPackage: 'Avidyne Entegra',
      },
    )
    const gtn = AVIONICS_ROWS.find((r) => r.item === 'Garmin GTN 750Xi')!
    const adsb = AVIONICS_ROWS.find((r) => r.item === 'Garmin GTX 345 (1090ES In/Out)')!
    assert.equal(upgraded.sumAdds, itemValueAdd(gtn) + itemValueAdd(adsb))
    assert.ok(upgraded.lineItems.some((li) => li.item === 'Avidyne Entegra R9' && li.valueAdd === 0))
  })

  it('treats inferred 2007 Cirrus Entegra glass as factory baseline', () => {
    const inferred = computeAvionicsAdjustment(['Avidyne Entegra R9', 'GNS 430W WAAS'], {
      make: 'Cirrus',
      model: 'SR22 G3 Turbo',
      year: '2007',
    })
    assert.equal(inferred.sumAdds, 0)
    assert.equal(inferred.lineItems.find((li) => li.item === 'Avidyne Entegra R9')?.valueAdd, 0)
  })

  it('still prices Entegra as a retrofit on a steam-gauge airplane', () => {
    const retrofit = computeAvionicsAdjustment(['Avidyne Entegra R9'], {
      make: 'Beechcraft',
      model: 'A36',
      year: '1978',
    })
    const entegra = AVIONICS_ROWS.find((r) => r.item === 'Avidyne Entegra R9')!
    assert.equal(retrofit.lineItems[0]?.valueAdd, Math.round(itemValueAdd(entegra) * 0.9))
  })
})

describe('computeAvionicsAdjustment integration and aircraft cap', () => {
  it('reduces unintegrated glass resale versus a coupled glass suite', () => {
    const glassOnly = computeAvionicsAdjustment(['Garmin G500 TXi'])
    const coupled = computeAvionicsAdjustment(['Garmin G500 TXi', 'GTN 750Xi', 'Garmin GFC 500', 'GTX 345 ADS-B'])
    const txi = AVIONICS_ROWS.find((r) => r.item === 'Garmin G500 TXi 10.6"')!
    assert.equal(glassOnly.lineItems[0]?.valueAdd, Math.round(itemValueAdd(txi) * 0.9))
    assert.equal(
      coupled.lineItems.find((li) => li.item === 'Garmin G500 TXi 10.6"')?.valueAdd,
      itemValueAdd(txi),
    )
  })

  it('caps a $60,000 panel add on a low-value airframe and leaves it intact on a Bonanza-class value', () => {
    assert.deepEqual(capPositiveAvionicsValue(60_000, 32_000), { cap: 12_800, capped: 12_800 })
    assert.deepEqual(capPositiveAvionicsValue(60_000, 280_000), { cap: 112_000, capped: 60_000 })
  })

  it('applies the airframe cap to itemized resale adds', () => {
    const uncapped = computeAvionicsAdjustment(['GTN 750Xi', 'Garmin GFC 500', 'GTX 345 ADS-B'])
    const capped = computeAvionicsAdjustment(
      ['GTN 750Xi', 'Garmin GFC 500', 'GTX 345 ADS-B'],
      32_000,
    )
    assert.ok(uncapped.appliedValue > 12_800)
    assert.equal(capped.cap, 12_800)
    assert.equal(capped.appliedValue, 12_800)
  })
})

describe('install year and install quality', () => {
  it('depreciates from the entered install year instead of the table default age', () => {
    const gtn = AVIONICS_ROWS.find((r) => r.item === 'Garmin GTN 750Xi')!
    const now = new Date().getFullYear()
    const recent = computeAvionicsAdjustment(['GTN 750Xi', 'GTX 345 ADS-B'], {
      installYear: String(now - 1),
    })
    const older = computeAvionicsAdjustment(['GTN 750Xi', 'GTX 345 ADS-B'], {
      installYear: String(now - 12),
    })
    assert.equal(recent.lineItems.find((li) => li.item === gtn.item)?.valueAdd, itemValueAdd(gtn, 1))
    assert.ok(
      (older.lineItems.find((li) => li.item === gtn.item)?.valueAdd || 0) <
        (recent.lineItems.find((li) => li.item === gtn.item)?.valueAdd || 0),
    )
    assert.equal(
      computeAvionicsAdjustment(['GTN 750Xi']).lineItems[0]?.valueAdd,
      itemValueAdd(gtn),
    )
  })

  it('lets install quality raise or lower the resale add', () => {
    const base = computeAvionicsAdjustment(['GTN 750Xi', 'Garmin GFC 500', 'GTX 345 ADS-B'])
    const poor = computeAvionicsAdjustment(['GTN 750Xi', 'Garmin GFC 500', 'GTX 345 ADS-B'], {
      installQuality: 'Poor — questionable install',
    })
    const excellent = computeAvionicsAdjustment(['GTN 750Xi', 'Garmin GFC 500', 'GTX 345 ADS-B'], {
      installQuality: 'Excellent — documented shop install',
    })
    assert.ok(poor.sumAdds < base.sumAdds)
    assert.ok(excellent.sumAdds > base.sumAdds)
    assert.equal(poor.lineItems[0]?.valueAdd, Math.round((base.lineItems[0]?.valueAdd || 0) * 0.7))
  })

  it('ages and quality-adjusts a package resale preset', () => {
    const now = new Date().getFullYear()
    assert.equal(adjustedPackageValue(45_000), 45_000)
    assert.ok(adjustedPackageValue(45_000, String(now - 12)) < 45_000)
    assert.equal(
      adjustedPackageValue(45_000, '', 'Poor — questionable install'),
      Math.round(45_000 * 0.7),
    )
  })

  it('still keeps factory panel equipment at $0 when install year and quality are set', () => {
    const stock = computeAvionicsAdjustment(
      ['Avidyne Entegra R9', 'GNS 430W WAAS', 'GNS 430W WAAS', 'S-TEC 55X'],
      {
        make: 'Cirrus',
        model: 'SR22',
        year: '2007',
        avionicsPackage: 'Factory avionics plus ADS-B',
        installYear: '2007',
        installQuality: 'Excellent — documented shop install',
      },
    )
    assert.equal(stock.appliedValue, 0)
  })
})

describe('hybrid panel recognition', () => {
  const hybrid = ['Aspen Pro 1000 MAX', 'Aspen Pro 1000 MAX', 'GTN 750', 'S-TEC 3100']

  it('recognizes Garmin 750, GNS 750, and STEC 3100 aliases without changing GTN 750 dollars', () => {
    const gtn = findAvionicsRow('GTN 750')
    assert.equal(findAvionicsRow('Garmin 750')?.item, gtn?.item)
    assert.equal(findAvionicsRow('GNS 750')?.item, gtn?.item)
    assert.equal(findAvionicsRow('STEC 3100')?.item, 'Genesys S-TEC 3100')
    assert.equal(
      computeAvionicsAdjustment(['GTN 750']).lineItems[0]?.valueAdd,
      computeAvionicsAdjustment(['Garmin 750']).lineItems[0]?.valueAdd,
    )
  })

  it('treats dual Aspen plus Garmin 750 plus STEC 3100 as glass, not steam', () => {
    const result = computeAvionicsAdjustment(hybrid)
    assert.equal(selectedHasGlassPfd(hybrid), true)
    assert.equal(result.hasLpvNav, true)
    assert.equal(result.hasCoupledAp, true)
    assert.ok(result.lineItems.some((li) => li.item === 'Aspen Evolution Pro Max' && li.qty === 2))
    assert.ok(result.lineItems.some((li) => li.item === 'Garmin GTN 750 (legacy)'))
    assert.ok(result.lineItems.some((li) => li.item === 'Genesys S-TEC 3100'))
    assert.equal(
      correctNoGlassCopy('Below average (A/C only, no glass panel)', hybrid),
      hybridGlassVerdict(hybrid),
    )
    assert.match(hybridGlassVerdict(hybrid), /hybrid glass/i)
    assert.doesNotMatch(hybridGlassVerdict(hybrid), /no glass/i)
  })

  it('collects dual Aspen, Garmin 750, and STEC 3100 from the form choices', () => {
    const checked = {
      'av-aspen-pro': true,
      'av-gtn750': true,
      'av-stec3100': true,
    }
    const selected = collectAvionics(checked, { 'av-aspen-pro': '2', 'av-gtn750': '1' }, {})
    assert.deepEqual(selected, [
      'GTN 750',
      'Aspen Pro 1000 MAX',
      'Aspen Pro 1000 MAX',
      'S-TEC 3100',
    ])
    assert.equal(selectedHasGlassPfd(selected), true)
  })
})
