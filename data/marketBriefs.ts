/**
 * Public Monday Market Briefs.
 *
 * A later brief is a new dated page under pages/market-intelligence/,
 * a new entry in this list, and a PDF route that renders that entry.
 * There is no CMS and no scheduler.
 *
 * Public edition only. Do not add model coefficients, prior Small Plane Value
 * dollar estimates, or notes that an internal valuation looks aggressive.
 * Do not name publishers or listing sites. Observed figures stay unattributed.
 */

export type BriefTable = {
  caption: string
  columns: string[]
  rows: string[][]
}

export type BriefSection = {
  heading: string
  paragraphs: string[]
  table?: BriefTable
  afterTable?: string[]
}

export type MarketBrief = {
  slug: string
  series: string
  subtitle: string
  title: string
  edition: string
  dateLabel: string
  dateIso: string
  pdfFilename: string
  summary: string
  rules: string[]
  sections: BriefSection[]
  ctaLead: string
  ctaLabel: string
}

export const valuationFormPath = '/?tab=val#app'

/** Introduction for the Market Intelligence section, the brief, and its PDF. */
export const marketSectionIntro = {
  heading: 'Market Intelligence. Not Just Asking Prices.',
  paragraphs: [
    "An aircraft's advertised price tells you what the seller wants. It doesn't necessarily tell you what the aircraft is worth.",
    'SmallPlaneValue.com combines aircraft market research with aircraft-specific valuation analysis to help buyers, sellers and aviation professionals make more informed decisions.',
    'Real market data. Not hangar talk.',
  ],
}

export function briefPath(brief: MarketBrief) {
  return `/market-intelligence/${brief.slug}`
}

export function briefPdfPath(brief: MarketBrief) {
  return `/briefs/${brief.pdfFilename}`
}

export const marketBriefs: MarketBrief[] = [
  {
    slug: '2026-12-14-cirrus',
    series: 'The Monday Market Brief',
    subtitle: 'Real market data. Not hangar talk.',
    title: 'Cirrus Aircraft: Is the Market Becoming More Buyer-Friendly?',
    edition: 'Cirrus',
    dateLabel: 'December 14, 2026',
    dateIso: '2026-12-14',
    pdfFilename: 'monday-market-brief-2026-12-14-cirrus.pdf',
    summary:
      'Piston-market figures and advertised SR22 G3 Turbo examples.',
    rules: [
      'An asking price is not a selling price.',
      'A removed listing is not a sale.',
    ],
    sections: [
      {
        heading: 'Softening, not collapsing',
        paragraphs: [
          'The used piston market is softening, not collapsing. There are not enough confirmed sales to cut valuations across the board.',
        ],
      },
      {
        heading: 'Observed market figures',
        paragraphs: [
          'The history is short, and the datasets disagree, so there is no single depreciation rate.',
          'In early December 2026, piston-single inventory was up 3.13% in November. Asking prices were about flat (+0.21% for the month, −0.80% for the year). Year over year, piston-single inventory was down 2.87%.',
          'November piston-single asking prices were down 1.3%, and piston twins were up 0.6%.',
          'For the week of December 8–14, 2026, the average observed asking-price cut was about −9.1% among 81 recorded cuts. A removed listing is not a sale.',
        ],
      },
      {
        heading: 'Market Data & Sources',
        paragraphs: [
          'SmallPlaneValue.com draws upon current aircraft listings, historical asking-price trends and published industry research from leading general aviation marketplaces and aviation industry sources.',
          'Our independent analysis examines market availability, pricing trends, aircraft configuration and other factors influencing aircraft values.',
          'Advertised prices are not necessarily representative of final transaction prices. All market observations are based on information available at the time of publication.',
          'SmallPlaneValue.com is an independent aircraft valuation resource.',
        ],
      },
      {
        heading: 'An asking price is not a selling price',
        paragraphs: [
          'An asking price is not a selling price. It is the number on an advertisement. A removed listing is not a sale. General-aviation transactions are not publicly recorded, so neither an asking price nor a listing that leaves the market tells you what a buyer paid.',
        ],
      },
      {
        heading: 'Cirrus spotlight',
        paragraphs: [
          'Advertised SR22 G3 Turbo examples. These are asks, not sales.',
        ],
        table: {
          caption: 'Advertised asking prices, not sales.',
          columns: ['N-number', 'Year', 'Hours', 'Asking price'],
          rows: [
            ['N38LZ', '2007', '2,125', '$319,900'],
            ['N8765V', '2008', '1,975', '$315,000'],
            ['N457CA', '2008', '1,173', '$385,000'],
            ['N559SR', '2007', '1,020', '$393,543'],
            ['N776PM', '2009', '1,010', '$399,000'],
          ],
        },
        afterTable: [
          'About $80,000 separates the higher-time asks from the lower-time asks. Do not attribute that whole gap to engine time.',
        ],
      },
    ],
    ctaLead: 'Look up one airplane in the valuation form.',
    ctaLabel: "What's your airplane worth?",
  },
]

export function getMarketBrief(slug: string) {
  const brief = marketBriefs.find((item) => item.slug === slug)
  if (!brief) throw new Error(`Unknown market brief: ${slug}`)
  return brief
}
