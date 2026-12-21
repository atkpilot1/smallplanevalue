<template>
  <a v-if="href" class="val-share-link" :href="href">
    Sharing this plane? Work out what one share is worth
    <i class="ti ti-arrow-right" aria-hidden="true"></i>
  </a>
</template>

<script setup lang="ts">
import type { ValuationResult } from '~/types/app'

const props = defineProps<{ v: ValuationResult | null }>()

// Buyer target to fair market value: asking prices would overstate a share.
const href = computed(() => {
  const fmv = Math.round(props.v?.fairMarketValue || props.v?.askMid || 0)
  if (fmv <= 0) return ''
  const buyer = Math.round(props.v?.buyerTarget || props.v?.askLow || 0)
  return `/clubs?low=${buyer > 0 ? Math.min(buyer, fmv) : fmv}&high=${fmv}#share`
})
</script>
