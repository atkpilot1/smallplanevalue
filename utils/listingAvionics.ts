/** True when the listing text itself names TAWS or terrain awareness/avoidance. */
export function listingMentionsTaws(text: string): boolean {
  return /\bTAWS\b|terrain awareness|terrain avoidance/i.test(text)
}

function tokenIsTaws(token: string): boolean {
  return listingMentionsTaws(token)
}

/**
 * Drop a parsed TAWS token unless the listing text actually mentions it.
 * Screenshot-only parses have no text to check, so those tokens stay.
 */
export function sanitizeParsedAvionics(
  avionics: string[] | null | undefined,
  listingText: string,
): string[] | null {
  if (!avionics) return avionics ?? null
  if (!listingText.trim() || listingMentionsTaws(listingText)) return avionics
  return avionics.filter((token) => !tokenIsTaws(token))
}
