<template>
  <section class="hero">
    <div class="hero-bg"></div>
    <div class="hero-content">
      <aside class="home-consult" aria-label="Personal consultation with John Wallace">
        <p class="home-consult-kicker">{{ CONSULTATION_TITLE }}</p>
        <p class="home-consult-copy">
          {{ CONSULTATION_PRICE_LABEL }} · {{ CONSULTATION_DURATION_LABEL }}.
          Talk through the aircraft with John Wallace after you buy.
        </p>
        <a class="btn-primary home-consult-cta" href="/consultation">Book the consultation</a>
      </aside>
      <aside class="home-announce" aria-label="Market data announcement">
        <p>
          The market data is now published.
          Read it in <a href="/market-intelligence">Market Intelligence</a>, starting with the <a href="/market-intelligence/2026-12-14-cirrus">December 14 Cirrus brief</a>.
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
      <p class="hero-offer">{{ VALUATION_PRICE_NOTE }}</p>
      <p class="hero-captain">Valuations from a retired UPS airline captain with over 13,000 flight hours, who currently owns a Beechcraft Baron and previously owned a Beechcraft Bonanza.</p>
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
          <div class="hero-stat-val">FAA</div>
          <div class="hero-stat-lbl">N-number lookup</div>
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
  CONSULTATION_DURATION_LABEL,
  CONSULTATION_PRICE_LABEL,
  CONSULTATION_TITLE,
  VALUATION_PRICE_NOTE,
} from '~/utils/valuationPricing'

defineProps<{ planes: ShowcasePlane[] }>()
</script>
