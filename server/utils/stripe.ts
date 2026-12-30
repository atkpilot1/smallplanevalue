import Stripe from 'stripe'
import {
  BROKER_FOUNDING_LIMIT,
  PACK_VALUATION_COUNT,
} from '~/utils/valuationPricing'
import {
  activateBrokerSubscription,
  foundingBrokerCount,
  grantCredits,
  recordConsultationPurchase,
  setBrokerSubscriptionStatus,
} from './valuationAccess'

export type CheckoutSku = 'single' | 'pack' | 'consultation' | 'broker'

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
    priceBroker: envOrConfig(env.STRIPE_PRICE_BROKER, env.NUXT_STRIPE_PRICE_BROKER, config.stripePriceBroker),
    priceBrokerFounding: envOrConfig(
      env.STRIPE_PRICE_BROKER_FOUNDING,
      env.NUXT_STRIPE_PRICE_BROKER_FOUNDING,
      config.stripePriceBrokerFounding,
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

export function skuCredits(sku: CheckoutSku) {
  if (sku === 'pack') return PACK_VALUATION_COUNT
  if (sku === 'single') return 1
  return 0
}

export async function skuPriceId(sku: CheckoutSku) {
  const cfg = requireStripeConfig()
  if (sku === 'pack') return cfg.pricePack
  if (sku === 'single') return cfg.priceSingle
  if (sku === 'consultation') {
    if (!cfg.priceConsultation) {
      throw createError({
        statusCode: 503,
        statusMessage: 'Consultation checkout is not configured yet.',
      })
    }
    return cfg.priceConsultation
  }
  if (!cfg.priceBroker || !cfg.priceBrokerFounding) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Broker checkout is not configured yet.',
    })
  }
  const founding = (await foundingBrokerCount()) < BROKER_FOUNDING_LIMIT
  return founding ? cfg.priceBrokerFounding : cfg.priceBroker
}

export async function brokerCheckoutIsFounding() {
  return (await foundingBrokerCount()) < BROKER_FOUNDING_LIMIT
}

function unixToIso(value: unknown) {
  const n = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(n) || n <= 0) return null
  return new Date(n * 1000).toISOString()
}

function subscriptionPeriod(sub: Stripe.Subscription) {
  const item = sub.items?.data?.[0] as { current_period_start?: number; current_period_end?: number } | undefined
  const start = unixToIso(
    (sub as Stripe.Subscription & { current_period_start?: number }).current_period_start ??
      item?.current_period_start,
  )
  const end = unixToIso(
    (sub as Stripe.Subscription & { current_period_end?: number }).current_period_end ??
      item?.current_period_end,
  )
  return { start, end }
}

function subscriptionIdOf(session: Stripe.Checkout.Session) {
  if (typeof session.subscription === 'string') return session.subscription
  if (session.subscription && typeof session.subscription === 'object' && 'id' in session.subscription) {
    return session.subscription.id
  }
  return ''
}

function customerIdOf(session: Stripe.Checkout.Session) {
  if (typeof session.customer === 'string') return session.customer
  if (session.customer && typeof session.customer === 'object' && 'id' in session.customer) {
    return session.customer.id
  }
  return ''
}

export async function fulfillCheckoutSession(
  session: Stripe.Checkout.Session,
  eventId?: string,
) {
  const paid =
    session.payment_status === 'paid' ||
    session.payment_status === 'no_payment_required' ||
    (session.mode === 'subscription' && session.status === 'complete')
  if (!paid) {
    return { granted: false, credit_balance: 0, paid: false, consultation: false, broker: false }
  }

  const userId = session.metadata?.user_id || session.client_reference_id || ''
  const sku = (session.metadata?.sku || '') as CheckoutSku | ''
  if (!userId || !session.id) {
    return { granted: false, credit_balance: 0, paid: true, consultation: false, broker: false }
  }

  if (sku === 'consultation') {
    return {
      ...(await recordConsultationPurchase(userId, session.id, session.customer_details?.email || session.customer_email, eventId)),
      paid: true,
      consultation: true,
      broker: false,
    }
  }

  if (sku === 'broker' || session.mode === 'subscription') {
    const subId = subscriptionIdOf(session)
    if (!subId) {
      return { granted: false, credit_balance: 0, paid: true, consultation: false, broker: false }
    }
    const sub = await stripeClient().subscriptions.retrieve(subId)
    const period = subscriptionPeriod(sub)
    const founding = session.metadata?.founding === '1'
    const result = await activateBrokerSubscription({
      userId,
      customerId: customerIdOf(session) || (typeof sub.customer === 'string' ? sub.customer : ''),
      subscriptionId: sub.id,
      founding,
      periodStart: period.start,
      periodEnd: period.end,
      sessionId: session.id,
      eventId,
    })
    return { ...result, paid: true, consultation: false, broker: true, granted: false, credit_balance: 0 }
  }

  const credits = parseInt(session.metadata?.credits || '', 10)
  if (!Number.isFinite(credits) || credits <= 0) {
    return { granted: false, credit_balance: 0, paid: true, consultation: false, broker: false }
  }
  return {
    ...(await grantCredits(userId, credits, session.id, eventId)),
    paid: true,
    consultation: false,
    broker: false,
  }
}

export async function syncBrokerSubscription(sub: Stripe.Subscription) {
  const period = subscriptionPeriod(sub)
  const status = sub.status === 'canceled' || sub.status === 'unpaid' || sub.status === 'incomplete_expired'
    ? 'canceled'
    : sub.status
  await setBrokerSubscriptionStatus(sub.id, status, period.start, period.end)
}
