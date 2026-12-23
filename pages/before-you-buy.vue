<template>
  <AppNav />
  <main>
    <header class="market-hero">
      <div class="market-wrap">
        <p class="hero-kicker">Before You Buy</p>
        <h1>Independent aircraft purchase review</h1>
        <p class="review-lead">
          $99. Send the aircraft listing. A retired UPS airline captain with over 13,000 flight hours reviews it and talks it through with you.
        </p>
        <p class="review-byline">
          Currently owns a Beechcraft Baron. Previously owned a Beechcraft Bonanza.
        </p>
        <p class="market-meta">
          <span class="market-free">$99</span>
          <span aria-hidden="true">·</span>
          <span>Delivered within 48 hours</span>
          <span aria-hidden="true">·</span>
          <span>Includes a 20-minute personal consultation</span>
        </p>
        <a class="btn-primary market-download" href="#request">Request a review</a>
      </div>
    </header>

    <article class="market-article">
      <div class="market-wrap market-measure">
        <aside class="market-rules" aria-label="How to read this review">
          <p>An asking price is not a selling price.</p>
          <p>A removed listing is not a sale.</p>
          <p>Figures used in the review are observed market figures.</p>
        </aside>

        <section>
          <h2>What you send</h2>
          <p>
            Send the aircraft listing: a link, the pasted listing, or both. Include the asking price, times, equipment, and seller notes that appear in the ad.
          </p>
        </section>

        <section>
          <h2>What the review covers</h2>
          <ul class="review-covers">
            <li>Comparable aircraft currently on the market</li>
            <li>Assessment of the asking price</li>
            <li>Engine time and overhaul considerations</li>
            <li>Avionics and equipment</li>
            <li>Potential red flags in the listing</li>
            <li>Questions to ask the seller</li>
            <li>A suggested opening offer with supporting rationale</li>
            <li>A 20-minute personal consultation</li>
          </ul>
          <p>
            Comparable figures are observed market figures from aircraft currently advertised. They are asking prices, not recorded sales.
          </p>
        </section>

        <section>
          <h2>Delivery and price</h2>
          <p>
            The review is $99 and is delivered within 48 hours. Payment is arranged after you send the request. This page does not collect payment.
          </p>
        </section>

        <section>
          <h2>What this review is not</h2>
          <ul class="review-covers">
            <li>Not a certified appraisal</li>
            <li>Not a pre-buy inspection</li>
            <li>Not a statement of mechanical condition</li>
          </ul>
          <p>
            GA sale prices are not publicly recorded. An asking price is not a selling price. A removed listing is not a sale. For financing, insurance, or a legal transaction, engage an ASA-certified aircraft appraiser. For mechanical condition, hire a pre-buy inspection.
          </p>
        </section>

        <section id="request" class="review-request">
          <h2>Request the review</h2>
          <p>
            Send the listing and a contact email. We will reply to arrange the $99 payment. Checkout is not wired on this page.
          </p>
          <PurchaseReviewForm />
        </section>
      </div>
    </article>
  </main>
  <AppDisclaimer />
  <AppFooter />
</template>

<script setup lang="ts">
useHead({
  title: 'Before You Buy — $99 aircraft purchase review — SmallPlaneValue.com',
  meta: [
    {
      name: 'description',
      content:
        'Before You Buy: a $99 independent aircraft purchase review. Send the listing. Delivered within 48 hours, with a 20-minute personal consultation.',
    },
  ],
})
</script>
