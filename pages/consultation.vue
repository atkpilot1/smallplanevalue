<template>
  <AppNav />
  <main>
    <header class="market-hero">
      <div class="market-wrap">
        <p class="hero-kicker">{{ CONSULTATION_TITLE }}</p>
        <h1>Personal consultation with John Wallace</h1>
        <p class="review-lead">
          {{ CONSULTATION_PRICE_LABEL }}. A {{ CONSULTATION_DURATION_LABEL }} with a retired UPS airline captain with over 13,000 flight hours.
        </p>
        <p class="review-byline">
          Currently owns a Beechcraft Baron. Previously owned a Beechcraft Bonanza.
        </p>
        <p class="market-meta">
          <span class="market-free">{{ CONSULTATION_PRICE_LABEL }}</span>
          <span aria-hidden="true">·</span>
          <span>{{ CONSULTATION_DURATION_LABEL }}</span>
        </p>
        <ConsultationBuyButton />
      </div>
    </header>

    <article class="market-article">
      <div class="market-wrap market-measure">
        <aside class="market-rules" aria-label="How to read this consultation">
          <p>An asking price is not a selling price.</p>
          <p>A removed listing is not a sale.</p>
          <p>Figures used in the review are observed market figures.</p>
        </aside>

        <section>
          <h2>What the consultation includes</h2>
          <ul class="review-covers">
            <li>A 20-minute personal consultation with John Wallace</li>
            <li>A review of the aircraft you are considering</li>
            <li>Comparable aircraft currently on the market</li>
            <li>Assessment of the asking price</li>
            <li>Engine time and overhaul considerations</li>
            <li>Avionics and equipment</li>
            <li>Potential red flags in the listing</li>
            <li>Questions to ask the seller</li>
          </ul>
          <p>
            Comparable figures are observed market figures from aircraft currently advertised. They are asking prices, not recorded sales.
          </p>
        </section>

        <section>
          <h2>Price and checkout</h2>
          <p>
            The personal consultation is {{ CONSULTATION_PRICE_LABEL }} and includes a 20-minute review.
            Sign in, then pay with Stripe Checkout. After payment, John Wallace will follow up to schedule the review.
          </p>
          <ConsultationBuyButton />
        </section>

        <section>
          <h2>What this consultation is not</h2>
          <ul class="review-covers">
            <li>Not a certified appraisal</li>
            <li>Not a pre-buy inspection</li>
            <li>Not a statement of mechanical condition</li>
          </ul>
          <p>
            GA sale prices are not publicly recorded. An asking price is not a selling price. A removed listing is not a sale. For financing, insurance, or a legal transaction, engage an ASA-certified aircraft appraiser. For mechanical condition, hire a pre-buy inspection.
          </p>
        </section>
      </div>
    </article>
  </main>
  <AppDisclaimer />
  <AppFooter />
</template>

<script setup lang="ts">
import {
  CONSULTATION_DURATION_LABEL,
  CONSULTATION_PRICE_LABEL,
  CONSULTATION_TITLE,
} from '~/utils/valuationPricing'

const { handleCheckoutReturn } = useAuth()

useHead({
  title: 'Personal consultation with John Wallace — $99.00 — SmallPlaneValue.com',
  meta: [
    {
      name: 'description',
      content:
        'Personal consultation with John Wallace: $99.00, including a 20-minute review of the aircraft you are considering.',
    },
  ],
})

onMounted(() => {
  handleCheckoutReturn(new URLSearchParams(location.search))
})
</script>
