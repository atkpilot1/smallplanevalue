import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  PRAYER_FOR_PEACE_HIDE_AT_MS,
  PRAYER_FOR_PEACE_HREF,
  PRAYER_FOR_PEACE_TITLE,
  showPrayerForPeace,
} from '../../utils/prayerForPeace.ts'

describe('showPrayerForPeace', () => {
  it('uses the requested title and YouTube URL', () => {
    assert.equal(PRAYER_FOR_PEACE_TITLE, 'A Prayer for Peace')
    assert.equal(PRAYER_FOR_PEACE_HREF, 'https://www.youtube.com/shorts/BYCzbqjypqg')
  })

  it('stays visible through January 31, 2027 CT', () => {
    assert.equal(showPrayerForPeace(Date.parse('2027-01-02T03:00:00-06:00')), true)
    assert.equal(showPrayerForPeace(Date.parse('2027-01-31T23:59:59-06:00')), true)
    assert.equal(showPrayerForPeace(PRAYER_FOR_PEACE_HIDE_AT_MS - 1), true)
  })

  it('hides at the start of February 1, 2027 CT', () => {
    assert.equal(showPrayerForPeace(PRAYER_FOR_PEACE_HIDE_AT_MS), false)
    assert.equal(showPrayerForPeace(Date.parse('2027-02-01T00:00:00-06:00')), false)
  })
})
