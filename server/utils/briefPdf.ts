import { marketSectionIntro, valuationFormPath, type MarketBrief } from '../../data/marketBriefs'
import {
  CONTENT_W,
  GOLD,
  MARGIN,
  MUTED,
  PdfDoc,
  SKY,
  assemblePdf,
  wrap,
} from './pdfDoc'

export function renderBriefPdf(brief: MarketBrief, origin: string) {
  const doc = new PdfDoc(
    'Market Intelligence  ·  Public edition',
    'An asking price is not a selling price. A removed listing is not a sale.',
  )
  doc.start()
  doc.draw(brief.series.toUpperCase(), MARGIN, doc.y, 10, true, GOLD)
  doc.y -= 18
  doc.heading(marketSectionIntro.heading)
  for (const paragraph of marketSectionIntro.paragraphs) {
    doc.paragraph(paragraph, 11, 15, false)
  }
  const titleSize = 20
  const colon = brief.title.indexOf(': ')
  const titleLines = colon > 0
    ? [brief.title.slice(0, colon + 1), ...wrap(brief.title.slice(colon + 2), titleSize, CONTENT_W, true)]
    : wrap(brief.title, titleSize, CONTENT_W, true)
  for (const line of titleLines) {
    doc.need(26)
    doc.draw(line, MARGIN, doc.y, titleSize, true, SKY)
    doc.y -= 24
  }
  doc.y -= 4
  doc.draw(
    `${brief.edition} edition   ·   ${brief.dateLabel}   ·   Free, no login`,
    MARGIN,
    doc.y,
    10,
    false,
    MUTED,
  )
  doc.y -= 22
  doc.rules(brief.rules)
  for (const section of brief.sections) {
    if (section.table && doc.room() < 320) doc.start()
    doc.heading(section.heading)
    for (const paragraph of section.paragraphs) doc.paragraph(paragraph, 11, 15, false)
    if (section.table) doc.table(section.table.caption, section.table.columns, section.table.rows)
    for (const paragraph of section.afterTable ?? []) doc.paragraph(paragraph, 11, 15, false)
  }
  doc.y -= 6
  doc.paragraph(brief.ctaLead, 11, 15, false)
  const ctaUrl = `${origin.replace(/\/$/, '')}${valuationFormPath}`
  doc.link(brief.ctaLabel, ctaUrl)
  return assemblePdf(
    doc.pages,
    `${brief.series} — ${brief.edition} edition, ${brief.dateLabel}`,
    brief.subtitle,
  )
}
