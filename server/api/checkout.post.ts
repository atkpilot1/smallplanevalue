import { z } from 'zod'
import { requireAuthUser } from '../utils/supabase'
import { brokerCheckoutIsFounding, skuCredits, skuPriceId, stripeClient } from '../utils/stripe'

const bodySchema = z.object({
  sku: z.enum(['single', 'pack', 'consultation', 'broker']),
})

export default defineEventHandler(async (event) => {
  const user = await requireAuthUser(event)
  const parsed = bodySchema.safeParse(await readBody(event))
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Choose a detailed valuation, a pack of 5, a consultation, or the broker subscription.',
    })
  }

  const sku = parsed.data.sku
  const credits = skuCredits(sku)
  const origin = getRequestURL(event).origin
  const price = await skuPriceId(sku)
  const founding = sku === 'broker' ? await brokerCheckoutIsFounding() : false

  const successPath =
    sku === 'consultation'
      ? `/consultation?paid=1&session_id={CHECKOUT_SESSION_ID}`
      : sku === 'broker'
        ? `/brokers?paid=1&session_id={CHECKOUT_SESSION_ID}`
        : `/?tab=val&paid=1&session_id={CHECKOUT_SESSION_ID}`
  const cancelPath =
    sku === 'consultation'
      ? '/consultation?paid=0'
      : sku === 'broker'
        ? '/brokers?paid=0'
        : '/?tab=val&paid=0'

  const session = await stripeClient().checkout.sessions.create({
    mode: sku === 'broker' ? 'subscription' : 'payment',
    line_items: [{ price, quantity: 1 }],
    customer_email: user.email || undefined,
    client_reference_id: user.id,
    metadata: {
      user_id: user.id,
      sku,
      credits: String(credits),
      founding: founding ? '1' : '0',
    },
    ...(sku === 'broker'
      ? {
          subscription_data: {
            metadata: {
              user_id: user.id,
              sku: 'broker',
              founding: founding ? '1' : '0',
            },
          },
        }
      : {}),
    success_url: `${origin}${successPath}`,
    cancel_url: `${origin}${cancelPath}`,
  })

  if (!session.url) {
    throw createError({ statusCode: 502, statusMessage: 'Stripe did not return a checkout URL.' })
  }

  return { url: session.url, id: session.id }
})
