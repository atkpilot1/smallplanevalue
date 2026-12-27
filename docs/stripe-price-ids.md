# Stripe price IDs

Visitor-facing amounts live in `utils/valuationPricing.ts`. Checkout charges the Stripe Price IDs in these environment variables. This repo does not invent IDs, and it does not write them into Vercel.

Market listings stay free and have no Stripe price.

| Product | Amount | Env var | Live price ID |
|---|---|---|---|
| Detailed aircraft valuation | $29.95 | `STRIPE_PRICE_SINGLE` | `price_1UrNfgK8kXAMPNbTL7JkAdCK` |
| Five detailed valuations | $119.95 | `STRIPE_PRICE_PACK` | `price_1UrNgrK8kXAMPNbTeNDC5WKK` |
| Personal consultation with John Wallace | $199 | `STRIPE_PRICE_CONSULTATION` | still needed |
| Broker professional subscription | $149/month | `STRIPE_PRICE_BROKER` | `price_1UrNikK8kXAMPNbTdYWpUxea` |
| Founding broker subscription, first 25 | $99/month | `STRIPE_PRICE_BROKER_FOUNDING` | still needed |
| Buyer's negotiation report | $59.95 | none | not for sale yet |

The known IDs above are recorded here only. Leave the current Vercel values unchanged until the remaining live prices exist and someone chooses to update Vercel.

Until `STRIPE_PRICE_CONSULTATION` and `STRIPE_PRICE_BROKER_FOUNDING` are set, those checkout buttons return 503. Broker checkout also needs `STRIPE_PRICE_BROKER` once founding slots are gone. `STRIPE_PRICE_SINGLE` and `STRIPE_PRICE_PACK` are still required at process start.

The $59.95 negotiation report stays unsold. The current detailed valuation already includes a buyer target, negotiating tips, and a PDF. A separate report still needs its own checkout SKU and a deliverable beyond that valuation, such as a listing-specific offer plan, seller questions, and an inspection-contingent negotiation writeup.
