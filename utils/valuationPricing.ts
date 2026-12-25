/** One valuation, charged once. Stripe bills STRIPE_PRICE_SINGLE. */
export const SINGLE_VALUATION_PRICE_LABEL = '$54.99'

/**
 * Valuations included in the pack. This is a count of valuations,
 * not a subscription and not a time period.
 * Stripe bills STRIPE_PRICE_PACK once for the pack.
 */
export const PACK_VALUATION_COUNT = 3

/** One-time price for PACK_VALUATION_COUNT valuations. */
export const PACK_VALUATION_PRICE_LABEL = '$129.99'

/** Personal consultation with John Wallace, charged once. Stripe bills STRIPE_PRICE_CONSULTATION. */
export const CONSULTATION_PRICE_LABEL = '$99.00'

export const CONSULTATION_TITLE = 'Personal consultation with John Wallace'

export const CONSULTATION_DURATION_LABEL = '20-minute review'

export const SINGLE_CHECKOUT_LABEL = `1 valuation — ${SINGLE_VALUATION_PRICE_LABEL}`

export const PACK_CHECKOUT_LABEL = `${PACK_VALUATION_COUNT} valuations — ${PACK_VALUATION_PRICE_LABEL}`

export const CONSULTATION_CHECKOUT_LABEL =
  `${CONSULTATION_TITLE} — ${CONSULTATION_PRICE_LABEL}`

export const VALUATION_PRICE_NOTE =
  `3 free valuations per account, then ${SINGLE_VALUATION_PRICE_LABEL} for one valuation or ${PACK_VALUATION_PRICE_LABEL} for ${PACK_VALUATION_COUNT} valuations.`
