export const PRAYER_FOR_PEACE_TITLE = 'A Prayer for Peace'
export const PRAYER_FOR_PEACE_HREF = 'https://www.youtube.com/shorts/BYCzbqjypqg'

/** First instant the homepage link is hidden: February 1, 2027, 12:00 AM CT. */
export const PRAYER_FOR_PEACE_HIDE_AT_MS = Date.parse('2027-02-01T06:00:00.000Z')

export function showPrayerForPeace(now = Date.now()) {
  return now < PRAYER_FOR_PEACE_HIDE_AT_MS
}
