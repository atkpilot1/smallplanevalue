import { z } from 'zod'
import { readAccessGrant } from '../utils/accessGrant'
import { optionalAuthUser, requireAuthUser } from '../utils/supabase'
import { renderValuationPdf, valuationPdfFilename } from '../utils/valuationPdf'

const engineLifeSchema = z.object({
  label: z.string().max(80).optional().default('Engine'),
  smoh: z.coerce.number().nonnegative(),
  tbo: z.coerce.number().positive(),
  pctRemaining: z.coerce.number(),
  hrsRemaining: z.coerce.number(),
})

const bodySchema = z.object({
  year: z.string().max(12).optional().default(''),
  make: z.string().min(1).max(80),
  model: z.string().min(1).max(80),
  fmv: z.coerce.number(),
  buyer: z.coerce.number(),
  seller: z.coerce.number(),
  marketAsk: z.coerce.number().optional().default(0),
  listingAsk: z.coerce.number().optional().default(0),
  listingGapLabel: z.string().max(80).optional().default(''),
  listingNarrative: z.string().max(4000).optional().default(''),
  confidence: z.string().max(40).optional().default(''),
  condVerdict: z.string().max(200).optional().default(''),
  condImpact: z.string().max(80).optional().default(''),
  avVerdict: z.string().max(200).optional().default(''),
  avImpact: z.string().max(80).optional().default(''),
  engineVerdict: z.string().max(200).optional().default(''),
  engineImpact: z.string().max(120).optional().default(''),
  engineLife: z.array(engineLifeSchema).max(4).optional().default([]),
  keyFinding: z.string().max(2000).optional().default(''),
  analysis: z.string().max(8000).optional().default(''),
  negotiatingTips: z.array(z.string().max(500)).max(12).optional().default([]),
})

export default defineEventHandler(async (event) => {
  const accessRole = readAccessGrant(event)
  if (!accessRole) await requireAuthUser(event)
  else await optionalAuthUser(event)

  const parsed = bodySchema.safeParse(await readBody(event))
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: 'Could not build a PDF from this valuation.' })
  }

  const input = parsed.data
  const pdf = renderValuationPdf(input)
  const filename = valuationPdfFilename(input)
  setHeader(event, 'Content-Disposition', `attachment; filename="${filename}"`)
  setHeader(event, 'Cache-Control', 'no-store')
  return send(event, pdf, 'application/pdf')
})
