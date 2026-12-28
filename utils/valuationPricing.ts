/** Market listings and basic market range stay free. */
export const MARKET_LISTINGS_PRICE_LABEL = 'Free'

/** One detailed aircraft valuation, charged once. Stripe bills STRIPE_PRICE_SINGLE. */
export const SINGLE_VALUATION_PRICE_LABEL = '$29.95'

/** Valuations included in the pack. Stripe bills STRIPE_PRICE_PACK once. */
export const PACK_VALUATION_COUNT = 5

/** One-time price for PACK_VALUATION_COUNT detailed valuations. */
export const PACK_VALUATION_PRICE_LABEL = '$119.95'

/**
 * Buyer's negotiation report. Not sold until the premium report
 * features exist as a separate deliverable from the detailed valuation.
 */
export const NEGOTIATION_REPORT_PRICE_LABEL = '$59.95'
export const NEGOTIATION_REPORT_FOR_SALE = false

/** Personal consultation with John Wallace, charged once. */
export const CONSULTATION_PRICE_LABEL = '$199'
export const CONSULTATION_TITLE = 'Personal consultation with John Wallace'

/** Broker professional subscription. */
export const BROKER_MONTHLY_PRICE_LABEL = '$149/month'
export const BROKER_FOUNDING_PRICE_LABEL = '$99/month'
export const BROKER_FOUNDING_LIMIT = 25
export const BROKER_MONTHLY_REPORT_LIMIT = 20
export const BROKER_TITLE = 'Broker professional subscription'

export const SINGLE_CHECKOUT_LABEL = `1 detailed valuation — ${SINGLE_VALUATION_PRICE_LABEL}`
export const PACK_CHECKOUT_LABEL =
  `${PACK_VALUATION_COUNT} detailed valuations — ${PACK_VALUATION_PRICE_LABEL}`
export const CONSULTATION_CHECKOUT_LABEL =
  `${CONSULTATION_TITLE} — ${CONSULTATION_PRICE_LABEL}`
export const BROKER_CHECKOUT_LABEL = `${BROKER_TITLE} — ${BROKER_MONTHLY_PRICE_LABEL}`
export const BROKER_FOUNDING_CHECKOUT_LABEL =
  `${BROKER_TITLE} — founding ${BROKER_FOUNDING_PRICE_LABEL}`

export const VALUATION_PRICE_NOTE =
  `Market listings are free. A detailed aircraft valuation is ${SINGLE_VALUATION_PRICE_LABEL}, or ${PACK_VALUATION_PRICE_LABEL} for ${PACK_VALUATION_COUNT}.`

export const HERO_PRICE_NOTE =
  `Market listings are free. Detailed aircraft valuations are ${SINGLE_VALUATION_PRICE_LABEL} each, or ${PACK_VALUATION_PRICE_LABEL} for ${PACK_VALUATION_COUNT}.`
