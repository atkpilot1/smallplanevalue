<template>
  <footer>
    <div class="footer-inner">
      <div>
        <div class="footer-logo">SmallPlane<span>Value</span>.com</div>
        <div class="footer-tagline">Honest GA aircraft valuations · Built for pilots, by pilots.</div>
      </div>
      <div class="footer-links">
        <a :href="sectionHref('tools')">Tools</a>
        <a :href="sectionHref('how-it-works')">How it works</a>
        <a :href="sectionHref('aircraft-types')">Aircraft types</a>
        <a
          href="/market-intelligence"
          :aria-current="onMarket ? 'page' : undefined"
        >Market Intelligence</a>
        <a href="/#pricing">Pricing</a>
        <a href="/consultation">Consultation</a>
        <a href="/brokers">Brokers</a>
        <a
          href="/before-you-buy"
          :aria-current="onReview ? 'page' : undefined"
        >Before You Buy</a>
        <a id="footer-share-fb" :href="facebookHref" target="_blank" rel="noopener noreferrer">Share on Facebook</a>
        <a id="footer-share-x" :href="xHref" target="_blank" rel="noopener noreferrer">Share on X</a>
      </div>
    </div>
    <div class="footer-bottom">
      <a class="footer-market-mobile" href="/market-intelligence">Market Intelligence</a>
      <a class="footer-market-mobile" href="/before-you-buy">Before You Buy</a>
      <div>© 2025 SmallPlaneValue.com · All rights reserved</div>
      <div>Not affiliated with FAA, Vref, or Aircraft Bluebook</div>
    </div>
  </footer>
</template>

<script setup lang="ts">
const { facebookHref, xHref } = useShare()
const { sectionHref, onMarket } = useSiteNav()
const route = useRoute()
const onReview = computed(() => route.path.startsWith('/before-you-buy'))
</script>
