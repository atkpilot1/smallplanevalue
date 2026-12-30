import { z } from 'zod'

const bodySchema = z.object({
  email: z.string().email(),
  listingUrl: z.string().optional().nullable(),
  listingText: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  user_agent: z.string().optional().nullable(),
})

function trimOrNull(value: string | null | undefined, max: number) {
  const trimmed = (value || '').trim()
  if (!trimmed) return null
  return trimmed.slice(0, max)
}

function isHttpUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export default defineEventHandler(async (event) => {
  const parsed = bodySchema.safeParse(await readBody(event))
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: 'Valid email required' })
  }

  const listingUrl = trimOrNull(parsed.data.listingUrl, 2000)
  const listingText = trimOrNull(parsed.data.listingText, 20000)
  const notes = trimOrNull(parsed.data.notes, 4000)
  const userAgent = trimOrNull(parsed.data.user_agent, 500)

  if (!listingUrl && !listingText) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Send a listing link or paste the listing.',
    })
  }
  if (listingUrl && !isHttpUrl(listingUrl)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Listing link must start with http:// or https://.',
    })
  }

  await supabaseInsert('purchase_review_requests', {
    email: parsed.data.email.trim().toLowerCase(),
    listing_url: listingUrl,
    listing_text: listingText,
    notes,
    user_agent: userAgent,
  })

  return { ok: true }
})
