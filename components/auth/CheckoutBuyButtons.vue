<template>
  <div class="auth-buy">
    <button
      class="n-lookup-btn auth-submit"
      type="button"
      :disabled="checkoutBusy"
      @click="startCheckout('single')"
    >
      {{ SINGLE_CHECKOUT_LABEL }}
    </button>
    <button
      class="n-lookup-btn auth-submit"
      type="button"
      :disabled="checkoutBusy"
      @click="startCheckout('pack')"
    >
      {{ PACK_CHECKOUT_LABEL }}
    </button>
    <button
      class="n-lookup-btn auth-submit"
      type="button"
      :disabled="checkoutBusy"
      @click="startCheckout('consultation')"
    >
      {{ CONSULTATION_CHECKOUT_LABEL }}
    </button>
  </div>
</template>

<script setup lang="ts">
import {
  CONSULTATION_CHECKOUT_LABEL,
  PACK_CHECKOUT_LABEL,
  SINGLE_CHECKOUT_LABEL,
} from '~/utils/valuationPricing'

const { checkoutBusy, startCheckout } = useAuth()
</script>
