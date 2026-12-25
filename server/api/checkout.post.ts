import { z } from 'zod'
import { PACK_VALUATION_COUNT } from '~/utils/valuationPricing'
import { requireAuthUser } from '../utils/supabase'
import { skuCredits, skuPriceId, stripeClient } from '../utils/stripe'

const bodySchema = z.object({
  sku: z.enum(['single', 'pack', 'consultation']),
})

export default defineEventHandler(async (event) => {
  const user = await requireAuthUser(event)
  const parsed = bodySchema.safeParse(await readBody(event))
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: `Choose 1 valuation, a pack of ${PACK_VALUATION_COUNT}, or a personal consultation.`,
    })
  }

  const sku = parsed.data.sku
  const credits = skuCredits(sku)
  const origin = getRequestURL(event).origin
  const consultation = sku === 'consultation'
  const sessionIdToken = '{CHECKOUT_SESSION_ID}'
  const successUrl = consultation
    ? `${origin}/consultation?paid=1&session_id=${sessionIdToken}`
    : `${origin}/?tab=val&paid=1&session_id=${sessionIdToken}`
  const cancelUrl = consultation
    ? `${origin}/consultation?paid=0`
    : `${origin}/?tab=val&paid=0`

  const session = await stripeClient().checkout.sessions.create({
    mode: 'payment',
    line_items: [{ price: skuPriceId(sku), quantity: 1 }],
    customer_email: user.email || undefined,
    client_reference_id: user.id,
    metadata: {
      user_id: user.id,
      sku,
      credits: String(credits),
    },
    success_url: successUrl,
    cancel_url: cancelUrl,
  })

  if (!session.url) {
    throw createError({ statusCode: 502, statusMessage: 'Stripe did not return a checkout URL.' })
  }

  return { url: session.url, id: session.id }
})
