import Stripe from 'stripe'
import { PACK_VALUATION_COUNT } from '~/utils/valuationPricing'
import { grantCredits } from './valuationAccess'
import { supabaseAdminInsert } from './supabase'

export type CheckoutSku = 'single' | 'pack' | 'consultation'

function envOrConfig(...values: unknown[]) {
  for (const value of values) {
    const s = typeof value === 'string' ? value.trim() : ''
    if (s) return s
  }
  return ''
}

export function stripeConfig() {
  const config = useRuntimeConfig()
  const env = process.env
  return {
    secretKey: envOrConfig(env.STRIPE_SECRET_KEY, env.NUXT_STRIPE_SECRET_KEY, config.stripeSecretKey),
    webhookSecret: envOrConfig(
      env.STRIPE_WEBHOOK_SECRET,
      env.NUXT_STRIPE_WEBHOOK_SECRET,
      config.stripeWebhookSecret,
    ),
    priceSingle: envOrConfig(env.STRIPE_PRICE_SINGLE, env.NUXT_STRIPE_PRICE_SINGLE, config.stripePriceSingle),
    pricePack: envOrConfig(env.STRIPE_PRICE_PACK, env.NUXT_STRIPE_PRICE_PACK, config.stripePricePack),
    priceConsultation: envOrConfig(
      env.STRIPE_PRICE_CONSULTATION,
      env.NUXT_STRIPE_PRICE_CONSULTATION,
      config.stripePriceConsultation,
    ),
  }
}

export function requireStripeConfig() {
  const cfg = stripeConfig()
  const missing: string[] = []
  if (!cfg.secretKey) missing.push('STRIPE_SECRET_KEY')
  if (!cfg.webhookSecret) missing.push('STRIPE_WEBHOOK_SECRET')
  if (!cfg.priceSingle) missing.push('STRIPE_PRICE_SINGLE')
  if (!cfg.pricePack) missing.push('STRIPE_PRICE_PACK')
  if (!cfg.priceConsultation) missing.push('STRIPE_PRICE_CONSULTATION')
  if (missing.length) {
    throw new Error(
      `Missing required Stripe environment variables: ${missing.join(', ')}. ` +
        'Set them in the environment. Playwright uses .env.test placeholders.',
    )
  }
  return cfg
}

export function stripeClient() {
  return new Stripe(requireStripeConfig().secretKey)
}

export function isCheckoutSku(value: unknown): value is CheckoutSku {
  return value === 'single' || value === 'pack' || value === 'consultation'
}

export function skuCredits(sku: CheckoutSku) {
  if (sku === 'pack') return PACK_VALUATION_COUNT
  if (sku === 'consultation') return 0
  return 1
}

export function skuPriceId(sku: CheckoutSku) {
  const { priceSingle, pricePack, priceConsultation } = requireStripeConfig()
  if (sku === 'pack') return pricePack
  if (sku === 'consultation') return priceConsultation
  return priceSingle
}

export function checkoutSkuFromSession(session: Stripe.Checkout.Session): CheckoutSku | '' {
  const sku = session.metadata?.sku
  return isCheckoutSku(sku) ? sku : ''
}

async function recordConsultationSession(
  session: Stripe.Checkout.Session,
  eventId?: string,
) {
  const userId = session.metadata?.user_id || session.client_reference_id || ''
  if (!userId || !session.id) {
    return { granted: false, credit_balance: 0, paid: true, consultation: true }
  }
  try {
    await supabaseAdminInsert('stripe_events', {
      event_id: (eventId || session.id).trim(),
      session_id: session.id,
      user_id: userId,
      credits_granted: 0,
    })
    return { granted: true, credit_balance: 0, paid: true, consultation: true }
  } catch {
    return { granted: false, credit_balance: 0, paid: true, consultation: true }
  }
}

export async function fulfillCheckoutSession(
  session: Stripe.Checkout.Session,
  eventId?: string,
) {
  if (session.payment_status !== 'paid') {
    return { granted: false, credit_balance: 0, paid: false }
  }
  const userId = session.metadata?.user_id || session.client_reference_id || ''
  const sku = checkoutSkuFromSession(session)
  if (sku === 'consultation') {
    return recordConsultationSession(session, eventId)
  }
  const credits = parseInt(session.metadata?.credits || '', 10)
  if (!userId || !session.id || !Number.isFinite(credits) || credits <= 0) {
    return { granted: false, credit_balance: 0, paid: true }
  }
  return { ...(await grantCredits(userId, credits, session.id, eventId)), paid: true }
}
