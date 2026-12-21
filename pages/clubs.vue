<template>
  <AppNav />
  <main>
    <header class="market-hero">
      <div class="market-wrap">
        <h1>Share the plane. Know the numbers.</h1>
        <p class="club-lead">Work out a fair buy-in or buyout, then see whether owning, partnering or joining a club costs you less.</p>
        <div class="club-actions">
          <a class="btn-primary" href="#share">Value a share</a>
          <a class="btn-ghost" href="#compare">Compare the costs</a>
        </div>
      </div>
    </header>
    <ShareCalculator />
    <CostCompare />
    <section id="club-plan" class="club-section" aria-labelledby="plan-h">
      <div class="market-wrap club-split">
        <div>
          <h2 id="plan-h" class="section-h2">Keep your share price current</h2>
          <p class="section-body">
            We're considering a club plan: a fresh valuation of your plane every quarter, so buy-ins and
            buyouts start from a recent number. We're thinking around $99 a year per plane.
          </p>
        </div>
        <ClubInterestForm
          kind="plan"
          aircraft-label="CLUB PLANE"
          button="Tell me if it launches"
          small-print="No payment now. We'll email you about the club plan only."
          done="Thanks. We'll email you if the club plan launches."
        />
      </div>
    </section>
    <section id="partners" class="club-section club-section-alt" aria-labelledby="partners-h">
      <div class="market-wrap club-split">
        <div>
          <h2 id="partners-h" class="section-h2">Find partners near you</h2>
          <p class="section-body">
            Tell us your airport and what you're after. We'll open local listings where enough pilots sign up.
          </p>
          <p class="section-body">
            Want an established club today? Search the
            <a href="https://youcanfly.aopa.org/flying-clubs" target="_blank" rel="noopener noreferrer">AOPA Flying Club Finder</a>.
          </p>
        </div>
        <ClubInterestForm
          kind="partners"
          aircraft-label="PLANE OR TYPE"
          button="Add me to the list"
          small-print="We won't publish or share your details. We'll email you before any listing goes live."
          done="Thanks, you're on the list. We'll email you if listings open near your airport."
        />
      </div>
    </section>
  </main>
  <AppDisclaimer />
  <AppFooter />
</template>

<script setup lang="ts">
useHead({
  title: 'Flying Club and Aircraft Partnership Calculators — SmallPlaneValue.com',
  meta: [
    {
      name: 'description',
      content: 'Work out a fair aircraft share buy-in or buyout, and compare the hourly cost of buying alone, partnering or joining a flying club. Free, no login.',
    },
  ],
})
</script>
