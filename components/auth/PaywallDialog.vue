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
      <h2 id="paywall-title">Out of free valuations</h2>
      <p id="paywall-lead" class="auth-dialog-lead">
        You’ve used your {{ freeAllowance }} free valuations.
        One valuation is {{ singlePrice }}.
        {{ packCount }} valuations are {{ packPrice }}.
        The three-pack is three valuations, not a subscription or a time period.
        A {{ consultationPrice }} personal consultation with John Wallace includes a 20-minute review.
        Your form is saved.
      </p>
      <CheckoutBuyButtons />
      <p v-if="checkoutError" class="auth-error" role="alert">{{ checkoutError }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  CONSULTATION_PRICE_LABEL,
  PACK_VALUATION_COUNT,
  PACK_VALUATION_PRICE_LABEL,
  SINGLE_VALUATION_PRICE_LABEL,
} from '~/utils/valuationPricing'

const { dialog, freeAllowance, checkoutError, closeDialog } = useAuth()
const singlePrice = SINGLE_VALUATION_PRICE_LABEL
const packPrice = PACK_VALUATION_PRICE_LABEL
const packCount = PACK_VALUATION_COUNT
const consultationPrice = CONSULTATION_PRICE_LABEL

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && dialog.value === 'paywall') closeDialog()
}

onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>
