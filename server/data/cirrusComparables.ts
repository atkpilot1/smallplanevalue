/**
 * Cirrus factory-panel matching for catalog comparables.
 *
 * G3 SR20/SR22 airplanes left the factory with either Avidyne Entegra or
 * Garmin Perspective. Those panels are different baselines, so a 2007
 * Avidyne G3 must not be priced from Perspective listings when Avidyne
 * comps exist.
 *
 * Factory timeline used when the subject panel is not named in the form:
 *   2003–2007: Avidyne Entegra
 *   2008–2009: either panel — only split when the form names one
 *   2010+: Garmin Perspective
 */
import type { Comparable } from './aircraftDb'

export type CirrusPanel = 'avidyne' | 'perspective'

const MIN_COMPS = 3
const YEAR_WINDOWS = [2, 4, 8]

export interface CirrusComparableSubject {
  make: string
  model: string
  year?: string | number | null
  avionics?: string[] | null
  notes?: string | null
  avionicsPackage?: string | null
}

export function isCirrusAircraft(make: string, model: string): boolean {
  const text = `${make} ${model}`.toLowerCase()
  return /\bcirrus\b/.test(text) || /\bsr20\b|\bsr22t?\b|\bsf50\b|vision\s*jet/.test(text)
}

export function parseSubjectYear(year: string | number | null | undefined): number | null {
  if (typeof year === 'number' && Number.isFinite(year)) {
    const n = Math.round(year)
    return n >= 1930 && n <= 2100 ? n : null
  }
  const digits = String(year || '').replace(/[^0-9]/g, '')
  if (digits.length < 4) return null
  const n = parseInt(digits.slice(0, 4), 10)
  return n >= 1930 && n <= 2100 ? n : null
}

function listingIdentity(comp: Comparable): string {
  return [comp.makeModel, comp.modelGroup, comp.title].filter(Boolean).join(' ')
}

export function listingSearchText(comp: Comparable): string {
  return [
    listingIdentity(comp),
    comp.description,
    comp.searchText,
    ...Object.values(comp.details || {}),
  ]
    .filter(Boolean)
    .join(' ')
}

/**
 * Read the factory glass panel from listing or form text.
 * Perspective / G1000 win over a stray Avidyne traffic box.
 * Entegra is required to call a mixed Avidyne+Perspective listing Avidyne.
 * Garmin radios alone (GNS 430, G500 TXi) are not a panel match.
 */
export function classifyCirrusPanel(text: string): CirrusPanel | null {
  const t = (text || '').toLowerCase()
  if (!t.trim()) return null

  const perspective = /\bperspective\b|\bg1000\b/.test(t)
  const entegra = /\bentegra\b/.test(t)
  const avidyneDeck = entegra || /\bavidyne\b/.test(t)

  if (perspective && entegra) return null
  if (perspective) return 'perspective'
  if (avidyneDeck) return 'avidyne'
  return null
}

export function inferSubjectCirrusPanel(subject: CirrusComparableSubject): CirrusPanel | null {
  if (!isCirrusAircraft(subject.make, subject.model)) return null

  const named = classifyCirrusPanel(
    [...(subject.avionics || []), subject.notes || '', subject.avionicsPackage || ''].join(' '),
  )
  if (named) return named

  const year = parseSubjectYear(subject.year)
  if (year == null) return null
  if (year <= 2007) return 'avidyne'
  if (year >= 2010) return 'perspective'
  return null
}

function wantsTurbo(model: string): boolean {
  return /\bturbo\b|\bsr22t\b|\btn\b/i.test(model)
}

function wantsG3(model: string, year: number | null): boolean {
  if (/\bg3\b/i.test(model)) return true
  return year != null && year >= 2007 && year <= 2012
}

function isTurboListing(comp: Comparable): boolean {
  return /\bturbo\b|\bsr22t\b|\btn\b/i.test(listingIdentity(comp) + ' ' + (comp.description || ''))
}

function isSr22Listing(comp: Comparable): boolean {
  return /\bsr22/i.test(listingIdentity(comp))
}

function isG3Listing(comp: Comparable): boolean {
  if (/\bg3\b/i.test(listingIdentity(comp))) return true
  return comp.year != null && comp.year >= 2007 && comp.year <= 2012
}

function keepIfEnough(pool: Comparable[], next: Comparable[]): Comparable[] {
  return next.length >= MIN_COMPS ? next : pool
}

function panelRank(panel: CirrusPanel | null, subject: CirrusPanel): number {
  if (panel === subject) return 0
  if (panel == null) return 1
  return 2
}

/**
 * Re-rank and filter a make/model candidate pool for a Cirrus subject.
 * Opposite-panel listings stay out unless fewer than three same-panel or
 * unlabeled listings remain. Unlabeled listings are never treated as a
 * confirmed match for the other panel.
 */
export function selectCirrusComparables(
  candidates: Comparable[],
  subject: CirrusComparableSubject,
  limit: number,
): Comparable[] {
  if (!candidates.length) return []

  const year = parseSubjectYear(subject.year)
  const panel = inferSubjectCirrusPanel(subject)
  let pool = candidates.slice()

  if (/\bsr22/i.test(subject.model) && !/\bsr20/i.test(subject.model)) {
    pool = keepIfEnough(pool, pool.filter(isSr22Listing))
  }

  if (wantsTurbo(subject.model)) {
    pool = keepIfEnough(pool, pool.filter(isTurboListing))
  }

  if (wantsG3(subject.model, year)) {
    pool = keepIfEnough(pool, pool.filter(isG3Listing))
  }

  if (panel) {
    const sameOrUnknown = pool.filter((c) => classifyCirrusPanel(listingSearchText(c)) !== opposite(panel))
    // Keep opposite-panel airplanes out unless too few same-panel or unlabeled
    // listings remain to form a usable baseline.
    if (sameOrUnknown.length >= MIN_COMPS) {
      pool = sameOrUnknown
    } else if (sameOrUnknown.length > 0) {
      const oppositeOnes = pool.filter((c) => classifyCirrusPanel(listingSearchText(c)) === opposite(panel))
      pool = [...sameOrUnknown, ...oppositeOnes]
    }
  }

  if (year != null) {
    for (const window of YEAR_WINDOWS) {
      const near = pool.filter((c) => c.year != null && Math.abs(c.year - year) <= window)
      if (near.length >= MIN_COMPS) {
        pool = near
        break
      }
    }
  }

  const ranked = pool
    .map((comp, index) => ({ comp, index }))
    .sort((a, b) => {
      if (panel) {
        const rank =
          panelRank(classifyCirrusPanel(listingSearchText(a.comp)), panel) -
          panelRank(classifyCirrusPanel(listingSearchText(b.comp)), panel)
        if (rank) return rank
      }
      if (year != null) {
        const da = a.comp.year == null ? 99 : Math.abs(a.comp.year - year)
        const db = b.comp.year == null ? 99 : Math.abs(b.comp.year - year)
        if (da !== db) return da - db
      }
      return a.index - b.index
    })
    .map((row) => row.comp)

  return ranked.slice(0, limit)
}

function opposite(panel: CirrusPanel): CirrusPanel {
  return panel === 'avidyne' ? 'perspective' : 'avidyne'
}
