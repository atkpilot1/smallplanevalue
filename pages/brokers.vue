<template>
  <AppNav />
  <main>
    <header class="market-hero">
      <div class="market-wrap">
        <p class="hero-kicker">Brokers</p>
        <h1>{{ BROKER_TITLE }}</h1>
        <p class="market-published">
          {{ BROKER_MONTHLY_PRICE_LABEL }}
          · founding member {{ BROKER_FOUNDING_PRICE_LABEL }} for the first {{ BROKER_FOUNDING_LIMIT }} brokers
        </p>
        <p class="market-intro">
          {{ BROKER_MONTHLY_REPORT_LIMIT }} detailed valuation reports each month.
          Market listings stay free.
        </p>
      </div>
    </header>
    <section class="market-list">
      <div class="market-wrap market-measure">
        <p v-if="paid" class="auth-dialog-lead">Subscription started. You can run detailed valuations from the valuation tab.</p>
        <p v-else-if="canceled" class="auth-dialog-lead">Checkout canceled. You can try again when you are ready.</p>
        <button
          class="n-lookup-btn"
          type="button"
          :disabled="checkoutBusy"
          @click="buy"
        >
          {{ checkoutLabel }}
        </button>
        <p v-if="checkoutError" class="auth-error" role="alert">{{ checkoutError }}</p>
      </div>
    </section>
  </main>
  <AppDisclaimer />
  <AppFooter />
</template>

<script setup lang="ts">
import {
  BROKER_CHECKOUT_LABEL,
  BROKER_FOUNDING_CHECKOUT_LABEL,
  BROKER_FOUNDING_LIMIT,
  BROKER_FOUNDING_PRICE_LABEL,
  BROKER_MONTHLY_PRICE_LABEL,
  BROKER_MONTHLY_REPORT_LIMIT,
  BROKER_TITLE,
} from '~/utils/valuationPricing'

useHead({
  title: `${BROKER_TITLE} — SmallPlaneValue.com`,
})

const { user, checkoutBusy, checkoutError, startCheckout, openLogin, handleCheckoutReturn } = useAuth()
const route = useRoute()
const paid = computed(() => route.query.paid === '1')
const canceled = computed(() => route.query.paid === '0')
const { data: brokerOffer } = await useAsyncData('broker-offer', () =>
  $fetch<{ founding?: boolean }>('/api/broker-offer').catch(() => ({ founding: false })),
)
const checkoutLabel = computed(() =>
  brokerOffer.value?.founding === true ? BROKER_FOUNDING_CHECKOUT_LABEL : BROKER_CHECKOUT_LABEL,
)

onMounted(() => {
  handleCheckoutReturn(new URLSearchParams(location.search))
})

async function buy() {
  if (!user.value) {
    openLogin()
    return
  }
  await startCheckout('broker')
}
</script>
