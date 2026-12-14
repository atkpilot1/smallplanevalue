<template>
  <AppNav />
  <main>
    <header class="market-hero">
      <div class="market-wrap">
        <p class="hero-kicker">Market Intelligence</p>
        <h1>The Monday Market Brief</h1>
        <p class="hero-sub">Real market data. Not hangar talk.</p>
        <p class="market-meta">
          <span class="market-free">Free to read. No login.</span>
        </p>
      </div>
    </header>
    <section class="market-list" aria-labelledby="market-editions">
      <div class="market-wrap">
        <h2 id="market-editions" class="section-kicker">Editions</h2>
        <ol class="market-index">
          <li v-for="brief in marketBriefs" :key="brief.slug">
            <a class="market-card" :href="briefPath(brief)">
              <div class="market-card-top">
                <time :datetime="brief.dateIso">{{ brief.dateLabel }}</time>
                <span class="market-edition">{{ brief.edition }} edition</span>
              </div>
              <h3>{{ brief.title }}</h3>
              <p>{{ brief.summary }}</p>
              <span class="market-card-more">Read the brief <i class="ti ti-arrow-right" aria-hidden="true"></i></span>
            </a>
          </li>
        </ol>
      </div>
    </section>
  </main>
  <AppDisclaimer />
  <AppFooter />
</template>

<script setup lang="ts">
import { briefPath, marketBriefs } from '~/data/marketBriefs'

useHead({
  title: 'Market Intelligence — The Monday Market Brief — SmallPlaneValue.com',
  meta: [
    {
      name: 'description',
      content: 'The Monday Market Brief: real market data, not hangar talk. Free to read. No login.',
    },
  ],
})
</script>
