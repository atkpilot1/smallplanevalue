import { marketSectionIntro, valuationFormPath, type MarketBrief } from '../../data/marketBriefs'

/** WinAnsi widths for Helvetica, 1000 units per em. */
const HELVETICA: Record<string, number> = {
  ' ': 278, '!': 278, '"': 355, '#': 556, $: 556, '%': 889, '&': 667, "'": 191,
  '(': 333, ')': 333, '*': 389, '+': 584, ',': 278, '-': 333, '.': 278, '/': 278,
  '0': 556, '1': 556, '2': 556, '3': 556, '4': 556, '5': 556, '6': 556, '7': 556, '8': 556, '9': 556,
  ':': 278, ';': 278, '<': 584, '=': 584, '>': 584, '?': 556, '@': 1015,
  A: 667, B: 667, C: 722, D: 722, E: 667, F: 611, G: 778, H: 722, I: 278, J: 500,
  K: 667, L: 556, M: 833, N: 722, O: 778, P: 667, Q: 778, R: 722, S: 667, T: 611,
  U: 722, V: 667, W: 944, X: 667, Y: 667, Z: 611,
  '[': 278, '\\': 278, ']': 278, '^': 469, _: 556, '`': 333,
  a: 556, b: 556, c: 500, d: 556, e: 556, f: 278, g: 556, h: 556, i: 222, j: 222,
  k: 500, l: 222, m: 833, n: 556, o: 556, p: 556, q: 556, r: 333, s: 500, t: 278,
  u: 556, v: 500, w: 722, x: 500, y: 500, z: 500,
  '{': 334, '|': 260, '}': 334, '~': 584,
  '\u2013': 556,
  '\u2014': 1000,
}

const PAGE_W = 612
const PAGE_H = 792
const MARGIN = 54
const CONTENT_W = PAGE_W - MARGIN * 2
const CONTENT_BOTTOM = 68

const SKY = [11 / 255, 37 / 255, 69 / 255] as const
const GOLD = [232 / 255, 160 / 255, 32 / 255] as const
const WHITE = [1, 1, 1] as const
const INK = SKY
const MUTED = [122 / 255, 138 / 255, 154 / 255] as const
const RULE_BG = [252 / 255, 243 / 255, 224 / 255] as const
const ROW_ALT = [238 / 255, 233 / 255, 224 / 255] as const
const HAIR = [0.82, 0.84, 0.86] as const

type Rgb = readonly [number, number, number]

type Page = { cmds: string[]; annots: string[] }

function pdfString(text: string) {
  let out = ''
  for (const ch of text) {
    const mapped = ch === '\u2212' ? '-' : ch
    let byte: number
    if (mapped === '\u2014') byte = 0x97
    else if (mapped === '\u2013') byte = 0x96
    else if (mapped === '\u2018') byte = 0x91
    else if (mapped === '\u2019') byte = 0x92
    else if (mapped === '\u201c') byte = 0x93
    else if (mapped === '\u201d') byte = 0x94
    else {
      const code = mapped.codePointAt(0) ?? 63
      byte = code >= 32 && code <= 126 ? code : code >= 160 && code <= 255 ? code : 63
    }
    if (byte === 0x5c || byte === 0x28 || byte === 0x29) out += `\\${String.fromCharCode(byte)}`
    else if (byte < 32 || byte > 126) out += `\\${byte.toString(8).padStart(3, '0')}`
    else out += String.fromCharCode(byte)
  }
  return out
}

function textWidth(text: string, size: number, bold: boolean) {
  let units = 0
  for (const ch of text) {
    const key = ch === '\u2212' ? '-' : ch
    units += HELVETICA[key] ?? 500
  }
  return (units * size * (bold ? 1.12 : 1)) / 1000
}

function wrap(text: string, size: number, maxWidth: number, bold: boolean) {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word
    if (textWidth(trial, size, bold) <= maxWidth) line = trial
    else {
      if (line) lines.push(line)
      line = word
    }
  }
  if (line) lines.push(line)
  return lines.length ? lines : ['']
}

class Doc {
  pages: Page[] = []
  page!: Page
  y = 0

  start() {
    this.page = { cmds: [], annots: [] }
    this.pages.push(this.page)
    this.rect(0, PAGE_H - 72, PAGE_W, 72, SKY)
    this.rect(0, PAGE_H - 76, PAGE_W, 4, GOLD)
    this.draw('SmallPlaneValue', MARGIN, PAGE_H - 34, 15, true, WHITE)
    this.draw('Market Intelligence  ·  Public edition', MARGIN, PAGE_H - 54, 10, false, GOLD)
    this.rect(MARGIN, 52, CONTENT_W, 0.6, HAIR)
    this.draw(
      'An asking price is not a selling price. A removed listing is not a sale.',
      MARGIN,
      34,
      8,
      false,
      MUTED,
    )
    this.y = PAGE_H - 102
  }

  need(height: number) {
    if (this.y - height < CONTENT_BOTTOM) this.start()
  }

  room() {
    return this.y - CONTENT_BOTTOM
  }

  rect(x: number, y: number, w: number, h: number, color: Rgb) {
    this.page.cmds.push(
      `${color.map((n) => n.toFixed(3)).join(' ')} rg`,
      `${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`,
    )
  }

  draw(text: string, x: number, y: number, size: number, bold: boolean, color: Rgb, oblique = false) {
    const font = oblique ? 'F3' : bold ? 'F2' : 'F1'
    this.page.cmds.push(
      'BT',
      `${color.map((n) => n.toFixed(3)).join(' ')} rg`,
      `/${font} ${size} Tf`,
      `1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm`,
      `(${pdfString(text)}) Tj`,
      'ET',
    )
  }

  paragraph(text: string, size: number, leading: number, bold: boolean, color: Rgb = INK, gap = 8) {
    const lines = wrap(text, size, CONTENT_W, bold)
    this.need(lines.length * leading)
    for (const line of lines) {
      this.draw(line, MARGIN, this.y, size, bold, color)
      this.y -= leading
    }
    this.y -= gap
  }

  heading(text: string) {
    this.y -= 8
    const lines = wrap(text, 14, CONTENT_W, true)
    this.need(lines.length * 18 + 12)
    for (const line of lines) {
      this.draw(line, MARGIN, this.y, 14, true, SKY)
      this.y -= 18
    }
    this.rect(MARGIN, this.y + 8, 32, 2.2, GOLD)
    this.y -= 12
  }

  rules(lines: string[]) {
    const wrapped = lines.flatMap((line) => wrap(line, 11, CONTENT_W - 28, true))
    const boxH = wrapped.length * 16 + 18
    this.need(boxH + 8)
    const top = this.y + 11
    const bottom = top - boxH
    this.rect(MARGIN, bottom, CONTENT_W, boxH, RULE_BG)
    this.rect(MARGIN, bottom, 4, boxH, GOLD)
    let baseline = top - 16
    for (const line of wrapped) {
      this.draw(line, MARGIN + 16, baseline, 11, true, INK)
      baseline -= 16
    }
    this.y = bottom - 18
  }

  table(caption: string, columns: string[], rows: string[][]) {
    const captionLines = wrap(caption, 9, CONTENT_W, false)
    const rowH = 20
    const tableH = captionLines.length * 13 + 8 + rowH * (rows.length + 1)
    this.need(tableH + 8)
    for (const line of captionLines) {
      this.draw(line, MARGIN, this.y, 9, false, MUTED)
      this.y -= 13
    }
    this.y -= 4
    const widths = [118, 64, 88, CONTENT_W - 270]
    const drawRow = (cells: string[], header: boolean, alt: boolean) => {
      const bottom = this.y - rowH + 6
      if (header) this.rect(MARGIN, bottom, CONTENT_W, rowH, [0.93, 0.94, 0.96])
      else if (alt) this.rect(MARGIN, bottom, CONTENT_W, rowH, ROW_ALT)
      let x = MARGIN
      cells.forEach((cell, index) => {
        const size = header ? 8 : 10
        const bold = header
        const width = textWidth(cell, size, bold)
        const alignRight = index > 0
        const tx = alignRight ? x + widths[index] - width - 8 : x + 8
        this.draw(cell, tx, this.y - 8, size, bold, header ? MUTED : INK)
        x += widths[index]
      })
      this.rect(MARGIN, bottom, CONTENT_W, 0.4, HAIR)
      this.y -= rowH
    }
    drawRow(columns, true, false)
    rows.forEach((row, index) => drawRow(row, false, index % 2 === 1))
    this.y -= 10
  }

  link(label: string, url: string) {
    this.need(36)
    const size = 13
    const width = textWidth(label, size, true)
    this.draw(label, MARGIN, this.y, size, true, SKY)
    this.rect(MARGIN, this.y - 3, width, 1.1, GOLD)
    this.page.annots.push(
      `<< /Type /Annot /Subtype /Link /Rect [${MARGIN.toFixed(2)} ${(this.y - 4).toFixed(2)} ${(MARGIN + width).toFixed(2)} ${(this.y + 14).toFixed(2)}] /Border [0 0 0] /A << /S /URI /URI (${pdfString(url)}) >> >>`,
    )
    this.y -= 16
    this.draw(url, MARGIN, this.y, 9, false, MUTED)
    this.y -= 14
  }
}

function assemble(pages: Page[], title: string, subject: string) {
  type Obj = { id: number; body: string }
  const objects: Obj[] = [
    { id: 1, body: '<< /Type /Catalog /Pages 2 0 R >>' },
    { id: 2, body: '' },
    {
      id: 3,
      body: '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    },
    {
      id: 4,
      body: '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
    },
    {
      id: 5,
      body: '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>',
    },
    {
      id: 6,
      body: `<< /Title (${pdfString(title)}) /Author (SmallPlaneValue.com) /Subject (${pdfString(subject)}) >>`,
    },
  ]
  let nextId = 7
  const pageIds: number[] = []
  for (const page of pages) {
    const contentId = nextId++
    const stream = page.cmds.join('\n')
    const annotIds: number[] = []
    for (const annot of page.annots) {
      const annotId = nextId++
      annotIds.push(annotId)
      objects.push({ id: annotId, body: annot })
    }
    const pageId = nextId++
    pageIds.push(pageId)
    const annots = annotIds.length ? ` /Annots [${annotIds.map((id) => `${id} 0 R`).join(' ')}]` : ''
    objects.push({
      id: pageId,
      body: `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${contentId} 0 R${annots} >>`,
    })
    objects.push({
      id: contentId,
      body: `<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}\nendstream`,
    })
  }
  objects[1].body = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`

  const byId = new Map(objects.map((obj) => [obj.id, obj.body]))
  let out = '%PDF-1.4\n'
  const offsets = [0]
  for (let id = 1; id < nextId; id++) {
    offsets[id] = Buffer.byteLength(out, 'latin1')
    out += `${id} 0 obj\n${byId.get(id)}\nendobj\n`
  }
  const xref = Buffer.byteLength(out, 'latin1')
  out += `xref\n0 ${nextId}\n`
  out += '0000000000 65535 f \n'
  for (let id = 1; id < nextId; id++) {
    out += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`
  }
  out += `trailer\n<< /Size ${nextId} /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xref}\n%%EOF\n`
  return Buffer.from(out, 'latin1')
}

export function renderBriefPdf(brief: MarketBrief, origin: string) {
  const doc = new Doc()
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
  return assemble(
    doc.pages,
    `${brief.series} — ${brief.edition} edition, ${brief.dateLabel}`,
    brief.subtitle,
  )
}
