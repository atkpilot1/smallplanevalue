<template>
  <component
    :is="prominent ? 'button' : 'div'"
    v-if="prominent || summary"
    class="for-sale-note"
    :class="{ 'for-sale-note-top': prominent, 'for-sale-note-open': prominent }"
    :data-testid="testId || null"
    :type="prominent ? 'button' : undefined"
    @click="prominent ? $emit('open') : undefined"
  >
    <p v-if="prominent" class="for-sale-lead"><strong>Market listings are free.</strong></p>
    <template v-if="summary">
      <p v-if="summary.count > 0" class="for-sale-copy">
        <strong>{{ summary.count.toLocaleString('en-US') }}</strong>
        {{ summary.label }} {{ summary.count === 1 ? 'is' : 'are' }} for sale.
        <template v-if="summary.sameYearCount">
          <strong>{{ summary.sameYearCount.toLocaleString('en-US') }}</strong>
          listed as {{ year }}<template v-if="summary.sameYearAvgAsk">, average asking {{ usd(summary.sameYearAvgAsk) }}</template>.
        </template>
      </p>
      <p v-else class="for-sale-copy">
        None like this {{ summary.label }} are for sale.
      </p>
      <span v-if="meta" class="for-sale-meta">{{ meta }}</span>
    </template>
    <p v-if="prominent" class="for-sale-open-hint">Open matching listings and asking prices</p>
  </component>
</template>

<script setup lang="ts">
import type { ForSaleCount } from '~/types/app'

const props = defineProps<{
  summary: ForSaleCount | null
  year?: string
  testId?: string
  prominent?: boolean
}>()

defineEmits<{
  open: []
}>()

function usd(n: number) {
  return '$' + Math.round(n).toLocaleString('en-US')
}

const meta = computed(() => {
  const summary = props.summary
  if (!summary) return ''
  const parts: string[] = []
  if (summary.count > 0 && summary.pricedCount !== summary.count) {
    parts.push(`${summary.pricedCount.toLocaleString('en-US')} list an asking price.`)
  }
  parts.push('Data updated weekly.')
  return parts.join(' ')
})
</script>
