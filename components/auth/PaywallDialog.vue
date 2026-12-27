<template>
  <div
    v-if="dialog === 'paywall'"
    class="auth-overlay"
    @click.self="closeDialog"
  >
    <div
      class="auth-dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="paywall-title"
      aria-describedby="paywall-lead"
    >
      <button type="button" class="auth-close" aria-label="Close" @click="closeDialog">
        <i class="ti ti-x" aria-hidden="true"></i>
      </button>
      <h2 id="paywall-title">Buy a detailed valuation</h2>
      <p id="paywall-lead" class="auth-dialog-lead">
        Market listings stay free. A detailed aircraft valuation is {{ SINGLE_VALUATION_PRICE_LABEL }}, or {{ PACK_VALUATION_PRICE_LABEL }} for {{ PACK_VALUATION_COUNT }}. Your form is saved.
      </p>
      <CheckoutBuyButtons />
      <p v-if="checkoutError" class="auth-error" role="alert">{{ checkoutError }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  PACK_VALUATION_COUNT,
  PACK_VALUATION_PRICE_LABEL,
  SINGLE_VALUATION_PRICE_LABEL,
} from '~/utils/valuationPricing'

const { dialog, checkoutError, closeDialog } = useAuth()

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && dialog.value === 'paywall') closeDialog()
}

onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>
