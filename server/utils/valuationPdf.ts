import {
  CONTENT_W,
  GOLD,
  INK,
  MARGIN,
  MUTED,
  PdfDoc,
  SKY,
  assemblePdf,
} from './pdfDoc'

export type ValuationPdfEngineLife = {
  label: string
  smoh: number
  tbo: number
  pctRemaining: number
  hrsRemaining: number
}

export type ValuationPdfInput = {
  year: string
  make: string
  model: string
  fmv: number
  buyer: number
  seller: number
  marketAsk: number
  listingAsk: number
  listingGapLabel: string
  listingNarrative: string
  confidence: string
  condVerdict: string
  condImpact: string
  avVerdict: string
  avImpact: string
  engineVerdict: string
  engineImpact: string
  engineLife: ValuationPdfEngineLife[]
  keyFinding: string
  analysis: string
  negotiatingTips: string[]
}

function money(n: number) {
  return '$' + Math.round(n).toLocaleString('en-US')
}

function aircraftLabel(input: ValuationPdfInput) {
  return [input.year, input.make, input.model].filter(Boolean).join(' ')
}

export function valuationPdfFilename(input: Pick<ValuationPdfInput, 'year' | 'make' | 'model'>) {
  const slug = aircraftLabel(input as ValuationPdfInput)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'aircraft'
  return `smallplanevalue-${slug}-valuation.pdf`
}

export function renderValuationPdf(input: ValuationPdfInput) {
  const doc = new PdfDoc(
    'Aircraft Valuation  ·  Research report',
    'AI-generated for research purposes only. Not a certified appraisal.',
  )
  doc.start()

  const aircraft = aircraftLabel(input) || 'Aircraft'
  const confidence = input.confidence === 'high' ? 'High confidence' : 'Moderate confidence'

  doc.draw('AIRCRAFT VALUATION', MARGIN, doc.y, 10, true, GOLD)
  doc.y -= 22
  doc.draw(money(input.fmv), MARGIN, doc.y, 28, true, SKY)
  doc.y -= 18
  doc.draw(`${aircraft}  ·  fair market value`, MARGIN, doc.y, 11, false, MUTED)
  doc.y -= 16
  doc.draw(confidence, MARGIN, doc.y, 11, true, INK)
  doc.y -= 20

  if (input.listingAsk > 0 && input.listingGapLabel) {
    const gapLine = `Listing ask: ${money(input.listingAsk)} — ${input.listingGapLabel} our fair market value`
    const extra = input.marketAsk > 0 ? `  ·  Typical market list for comps: ${money(input.marketAsk)}` : ''
    doc.rules([gapLine + extra])
  }

  if (input.listingNarrative) {
    doc.heading('Listing vs market')
    doc.paragraph(input.listingNarrative, 11, 15, false)
  }

  doc.heading('Valuation range')
  doc.table(
    'Buyer target is a strong negotiating position. Typical market ask is from comps, not your listing.',
    ['Buyer target', 'Fair market value', 'Typical market ask'],
    [[money(input.buyer), money(input.fmv), money(input.seller)]],
    [CONTENT_W / 3, CONTENT_W / 3, CONTENT_W / 3],
  )
  doc.paragraph(
    `${money(input.buyer)}  ·  valuation range  ·  ${money(input.seller)}`,
    10,
    14,
    false,
    MUTED,
  )
  doc.paragraph(
    'How this works: Fair Market Value is what the aircraft is realistically worth today. Buyer Target is a strong negotiating position. Typical Market Ask is what similar listings ask — if you entered a listing price, it is shown separately above.',
    11,
    15,
    false,
  )

  doc.heading('Condition, avionics, and engine')
  doc.paragraph(
    `Condition: ${input.condVerdict || '—'} (${input.condImpact || '—'} vs avg)`,
    11,
    15,
    false,
    INK,
    4,
  )
  doc.paragraph(
    `Avionics: ${input.avVerdict || '—'} (${input.avImpact || '—'} vs avg)`,
    11,
    15,
    false,
    INK,
    4,
  )
  doc.paragraph(
    `Engine: ${input.engineVerdict || '—'} (${input.engineImpact || '—'} vs avg)`,
    11,
    15,
    false,
  )

  if (input.engineLife.length) {
    doc.heading('Engine life — SMOH vs TBO')
    for (const engine of input.engineLife) {
      doc.paragraph(
        `${engine.label}: ${Math.round(engine.smoh).toLocaleString('en-US')} / ${Math.round(engine.tbo).toLocaleString('en-US')} SMOH  ·  ${engine.pctRemaining}% life remaining (${Math.round(engine.hrsRemaining).toLocaleString('en-US')} hrs)`,
        11,
        15,
        false,
      )
    }
  }

  if (input.keyFinding) {
    doc.heading('Key finding')
    doc.paragraph(input.keyFinding, 11, 15, true)
  }

  if (input.analysis) {
    doc.heading('Analysis')
    doc.paragraph(input.analysis, 11, 15, false)
  }

  if (input.negotiatingTips.length) {
    doc.heading('Negotiating guidance')
    for (const tip of input.negotiatingTips) {
      doc.paragraph(`• ${tip}`, 11, 15, false, INK, 4)
    }
    doc.y -= 6
  }

  doc.paragraph(
    'AI-generated for research purposes only. Not a certified appraisal. Engage an ASA-certified appraiser for financing or insurance.',
    10,
    14,
    false,
    MUTED,
  )

  return assemblePdf(
    doc.pages,
    `${aircraft} valuation`,
    'SmallPlaneValue aircraft valuation research report',
  )
}
