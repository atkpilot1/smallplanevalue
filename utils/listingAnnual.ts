const MONTHS: Record<string, string> = {
  january: '01',
  jan: '01',
  february: '02',
  feb: '02',
  march: '03',
  mar: '03',
  april: '04',
  apr: '04',
  may: '05',
  june: '06',
  jun: '06',
  july: '07',
  jul: '07',
  august: '08',
  aug: '08',
  september: '09',
  sept: '09',
  sep: '09',
  october: '10',
  oct: '10',
  november: '11',
  nov: '11',
  december: '12',
  dec: '12',
}

const MONTH_NAME =
  'January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept|Sep|Oct|Nov|Dec'

export type ListingAnnual = {
  annualMonth: string
  annualYear: string
}

export function normalizeAnnualMonth(value: unknown): string | null {
  if (value == null || value === '') return null
  if (typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 12) {
    return String(value).padStart(2, '0')
  }
  const raw = String(value).trim().toLowerCase()
  if (!raw) return null
  if (/^\d{1,2}$/.test(raw)) {
    const n = Number(raw)
    if (n >= 1 && n <= 12) return String(n).padStart(2, '0')
  }
  return MONTHS[raw] || MONTHS[raw.slice(0, 3)] || null
}

export function normalizeAnnualYear(value: unknown): string | null {
  if (value == null || value === '') return null
  const n = typeof value === 'number' ? value : Number.parseInt(String(value).replace(/[^\d]/g, ''), 10)
  if (!Number.isInteger(n) || n < 1990 || n > 2100) return null
  return String(n)
}

function monthYearFromWindow(window: string): ListingAnnual | null {
  const named = window.match(new RegExp(`\\b(${MONTH_NAME})\\b[\\s,./-]+(?:of\\s+)?((?:19|20)\\d{2})\\b`, 'i'))
  if (named) {
    const annualMonth = normalizeAnnualMonth(named[1])
    const annualYear = normalizeAnnualYear(named[2])
    if (annualMonth && annualYear) return { annualMonth, annualYear }
  }

  const numeric = window.match(/\b(\d{1,2})[/-](?:\d{1,2}[/-])?((?:19|20)\d{2})\b/)
  if (numeric) {
    const annualMonth = normalizeAnnualMonth(numeric[1])
    const annualYear = normalizeAnnualYear(numeric[2])
    if (annualMonth && annualYear) return { annualMonth, annualYear }
  }

  return null
}

/** Pull LAST ANNUAL month/year from listing phrases such as "Annual: June 2026". */
export function parseAnnualFromListingText(text: string): ListingAnnual | null {
  const source = text || ''
  if (!source.trim()) return null

  const annualRe = /annual/gi
  let match: RegExpExecArray | null
  while ((match = annualRe.exec(source))) {
    const window = source.slice(match.index, match.index + 90)
    const parsed = monthYearFromWindow(window)
    if (parsed) return parsed
  }
  return null
}

export function resolveListingAnnual(
  text: string,
  parsedMonth: unknown,
  parsedYear: unknown,
): ListingAnnual | { annualMonth: null; annualYear: null } {
  const fromText = parseAnnualFromListingText(text)
  if (fromText) return fromText
  const annualMonth = normalizeAnnualMonth(parsedMonth)
  const annualYear = normalizeAnnualYear(parsedYear)
  if (annualMonth && annualYear) return { annualMonth, annualYear }
  return { annualMonth: null, annualYear: null }
}
