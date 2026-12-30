# Stripe price IDs

Visitor-facing amounts live in `utils/valuationPricing.ts`. Checkout charges the Stripe Price IDs in these environment variables. This repo does not invent IDs, and it does not write them into Vercel.

Market listings stay free and have no Stripe price.

| Product | Amount | Env var | Live price ID |
|---|---|---|---|
| Detailed aircraft valuation | $29.95 | `STRIPE_PRICE_SINGLE` | `price_1UrNfgK8kXAMPNbTL7JkAdCK` |
| Five detailed valuations | $119.95 | `STRIPE_PRICE_PACK` | `price_1UrNgrK8kXAMPNbTeNDC5WKK` |
| Personal consultation with John Wallace | $199 | `STRIPE_PRICE_CONSULTATION` | `price_1UrNkcK8kXAMPNbTGTLpwPk0` |
| Broker professional subscription | $149/month | `STRIPE_PRICE_BROKER` | `price_1UrNikK8kXAMPNbTdYWpUxea` |
| Founding broker subscription, first 25 | $99/month | `STRIPE_PRICE_BROKER_FOUNDING` | `price_1UrNjZK8kXAMPNbTnjqLCFdd` |
| Buyer's negotiation report | $59.95 | none | not for sale yet |

The known IDs above are recorded here only. Leave the current Vercel values unchanged until someone chooses to update Vercel.

Until those Vercel variables are set, live Checkout keeps using the current Vercel price IDs. Consultation checkout returns 503 if `STRIPE_PRICE_CONSULTATION` is unset. Broker checkout needs both `STRIPE_PRICE_BROKER` and `STRIPE_PRICE_BROKER_FOUNDING`. `STRIPE_PRICE_SINGLE` and `STRIPE_PRICE_PACK` are still required at process start.

The $59.95 negotiation report stays unsold. The current detailed valuation already includes a buyer target, negotiating tips, and a PDF. A separate report still needs its own checkout SKU and a deliverable beyond that valuation, such as a listing-specific offer plan, seller questions, and an inspection-contingent negotiation writeup.
