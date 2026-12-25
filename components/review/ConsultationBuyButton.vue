<template>
  <div class="consultation-buy">
    <button
      class="btn-primary"
      type="button"
      :disabled="checkoutBusy"
      @click="startCheckout('consultation')"
    >
      Buy the {{ CONSULTATION_PRICE_LABEL }} consultation
    </button>
    <p v-if="checkoutError" class="review-form-error" role="alert">{{ checkoutError }}</p>
  </div>
</template>

<script setup lang="ts">
import { CONSULTATION_PRICE_LABEL } from '~/utils/valuationPricing'

const { checkoutBusy, checkoutError, startCheckout } = useAuth()
</script>
