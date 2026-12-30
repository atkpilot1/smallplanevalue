<template>
  <AppNav />
  <main>
    <header class="market-hero">
      <div class="market-wrap">
        <p class="hero-kicker">Consultation</p>
        <h1>{{ CONSULTATION_TITLE }}</h1>
        <p class="market-published">{{ CONSULTATION_PRICE_LABEL }} · one-time</p>
        <p class="market-intro">
          Talk through a specific aircraft, listing, or offer with John Wallace.
          Market listings stay free. This consultation is a paid session.
        </p>
      </div>
    </header>
    <section class="market-list">
      <div class="market-wrap market-measure">
        <p v-if="paid" class="auth-dialog-lead">Payment received. John will follow up using the email on your account.</p>
        <p v-else-if="canceled" class="auth-dialog-lead">Checkout canceled. You can try again when you are ready.</p>
        <button
          class="n-lookup-btn"
          type="button"
          :disabled="checkoutBusy"
          @click="buy"
        >
          {{ CONSULTATION_CHECKOUT_LABEL }}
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
  CONSULTATION_CHECKOUT_LABEL,
  CONSULTATION_PRICE_LABEL,
  CONSULTATION_TITLE,
} from '~/utils/valuationPricing'

useHead({
  title: `${CONSULTATION_TITLE} — SmallPlaneValue.com`,
})

const { user, checkoutBusy, checkoutError, startCheckout, openLogin, handleCheckoutReturn } = useAuth()
const route = useRoute()
const paid = computed(() => route.query.paid === '1')
const canceled = computed(() => route.query.paid === '0')

onMounted(() => {
  handleCheckoutReturn(new URLSearchParams(location.search))
})

async function buy() {
  if (!user.value) {
    openLogin()
    return
  }
  await startCheckout('consultation')
}
</script>
