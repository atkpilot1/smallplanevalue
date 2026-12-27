<template>
  <section id="pricing" class="pricing-section">
    <div class="pricing-inner">
      <div class="reveal">
        <div class="section-kicker">Pricing</div>
        <h2 class="section-h2">Market listings stay free.</h2>
        <p class="section-body">
          Search current asking prices at no charge. A detailed aircraft valuation is a paid report.
        </p>
      </div>
      <div class="pricing-grid reveal">
        <article class="pricing-card">
          <div class="pricing-name">Market listings</div>
          <div class="pricing-price">{{ MARKET_LISTINGS_PRICE_LABEL }}</div>
          <p>Basic market range and current asking prices. No login required.</p>
        </article>
        <article class="pricing-card">
          <div class="pricing-name">Detailed aircraft valuation</div>
          <div class="pricing-price">{{ SINGLE_VALUATION_PRICE_LABEL }}</div>
          <p>One full valuation with fair market value, buyer target, and analysis.</p>
        </article>
        <article class="pricing-card">
          <div class="pricing-name">Five detailed valuations</div>
          <div class="pricing-price">{{ PACK_VALUATION_PRICE_LABEL }}</div>
          <p>{{ PACK_VALUATION_COUNT }} detailed valuations on one account.</p>
        </article>
        <article class="pricing-card">
          <div class="pricing-name">{{ BROKER_TITLE }}</div>
          <div class="pricing-price">{{ BROKER_MONTHLY_PRICE_LABEL }}</div>
          <p>
            Founding member {{ BROKER_FOUNDING_PRICE_LABEL }} for the first {{ BROKER_FOUNDING_LIMIT }} brokers.
            Limit {{ BROKER_MONTHLY_REPORT_LIMIT }} reports monthly.
            <a href="/brokers">See broker details</a>
          </p>
        </article>
        <article class="pricing-card">
          <div class="pricing-name">{{ CONSULTATION_TITLE }}</div>
          <div class="pricing-price">{{ CONSULTATION_PRICE_LABEL }}</div>
          <p>
            A personal consultation.
            <a href="/consultation">Book a consultation</a>
          </p>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import {
  BROKER_FOUNDING_LIMIT,
  BROKER_FOUNDING_PRICE_LABEL,
  BROKER_MONTHLY_PRICE_LABEL,
  BROKER_MONTHLY_REPORT_LIMIT,
  BROKER_TITLE,
  CONSULTATION_PRICE_LABEL,
  CONSULTATION_TITLE,
  MARKET_LISTINGS_PRICE_LABEL,
  PACK_VALUATION_COUNT,
  PACK_VALUATION_PRICE_LABEL,
  SINGLE_VALUATION_PRICE_LABEL,
} from '~/utils/valuationPricing'
</script>
