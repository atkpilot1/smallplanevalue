<template>
  <section class="hero">
    <div class="hero-bg"></div>
    <div class="hero-content">
      <aside
        v-if="showFilm"
        class="home-film"
        aria-label="A Prayer for Peace"
      >
        <a
          :href="PRAYER_FOR_PEACE_HREF"
          target="_blank"
          rel="noopener noreferrer"
        >{{ PRAYER_FOR_PEACE_TITLE }}</a>
      </aside>
      <aside class="home-announce" aria-label="Market data announcement">
        <p>
          The market data is now published.
          Read it in <a href="/market-intelligence">Market Intelligence</a>, starting with the <a href="/market-intelligence/2026-12-27-cirrus-cessna-172">December 27 Cirrus and Cessna 172 brief</a>.
          <span class="home-announce-commit">This is the start, and we will only make it better.</span>
        </p>
        <p class="home-announce-echo">Real market data. Not hangar talk.</p>
      </aside>
      <div class="hero-kicker">
        <i class="ti ti-sparkles" style="font-size:13px"></i>
        The Honest GA Valuation Tool
      </div>
      <h1 class="hero-h1">
        Know What Your<br>
        <span class="line2">Plane Is Worth.</span>
      </h1>
      <p class="hero-sub">
        Real asking price ranges for piston singles, twins, LSA, and experimental aircraft — with transparent discount bands, not fabricated sale prices.
      </p>
      <p class="hero-compare">Unlike index tools or 20-page reports — built for the listing you're looking at right now.</p>
      <p class="hero-compare">{{ HERO_PRICE_NOTE }}</p>
      <div class="hero-actions">
        <a href="#app" class="btn-primary">
          <i class="ti ti-calculator"></i> Get a valuation
        </a>
        <a href="#how-it-works" class="btn-ghost">
          <i class="ti ti-info-circle"></i> How it works
        </a>
      </div>
      <div class="hero-stats">
        <div>
          <div class="hero-stat-val">6</div>
          <div class="hero-stat-lbl">Aircraft categories</div>
        </div>
        <div>
          <div class="hero-stat-val">AI</div>
          <div class="hero-stat-lbl">Powered estimates</div>
        </div>
        <div>
          <div class="hero-stat-val">Free</div>
          <div class="hero-stat-lbl">Market listings</div>
        </div>
        <div>
          <div class="hero-stat-val">0</div>
          <div class="hero-stat-lbl">Fabricated sale prices</div>
        </div>
      </div>
    </div>
    <ShowcaseGrid :planes="planes" />
  </section>
</template>

<script setup lang="ts">
import type { ShowcasePlane } from '~/utils/showcase'
import {
  PRAYER_FOR_PEACE_HREF,
  PRAYER_FOR_PEACE_TITLE,
  showPrayerForPeace,
} from '~/utils/prayerForPeace'
import { HERO_PRICE_NOTE } from '~/utils/valuationPricing'

defineProps<{ planes: ShowcasePlane[] }>()

const showFilm = useState('prayer-for-peace', () => showPrayerForPeace())

onMounted(() => {
  showFilm.value = showPrayerForPeace()
})
</script>
