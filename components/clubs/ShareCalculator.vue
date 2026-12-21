<template>
  <section id="share" class="club-section" aria-labelledby="share-h">
    <div class="market-wrap">
      <h2 id="share-h" class="section-h2">What is one share worth?</h2>
      <p class="section-body">For a new member buying in, or a partner cashing out. Free, no login.</p>
      <div class="club-calc">
        <div class="club-panel">
          <div class="form-grid-2">
            <MoneyField id="share-low" v-model="valueLow" label="PLANE VALUE, LOW" placeholder="$90,000" />
            <MoneyField id="share-high" v-model="valueHigh" label="PLANE VALUE, HIGH" placeholder="$105,000" />
          </div>
          <p class="club-hint club-hint-row">
            Only have one number? Leave the other blank.
            <a href="/?tab=val#app">Get a valuation</a>
          </p>
          <div class="form-grid-2">
            <MoneyField id="share-cash" v-model="reserves" label="CASH AND RESERVES" placeholder="$0" />
            <MoneyField id="share-loans" v-model="loans" label="LOANS AND UNPAID BILLS" placeholder="$0" />
          </div>
          <MoneyField
            id="share-count"
            v-model="shares"
            plain
            label="EQUAL SHARES"
            hint="Count the shares that exist today, not the person joining. Splitting a plane you own now? Count everyone, including you."
          />
        </div>
        <div class="club-result" aria-live="polite" data-testid="share-result">
          <template v-if="!result">
            <p class="club-result-lbl">One share</p>
            <p class="club-result-empty">Enter a plane value and the number of shares.</p>
          </template>
          <template v-else-if="result.shareHigh <= 0">
            <p class="club-result-lbl">One share</p>
            <p class="club-result-empty">The group owes more than the plane and cash are worth, so a share has no buy-in value.</p>
          </template>
          <template v-else>
            <p class="club-result-lbl">One share</p>
            <p class="club-result-val">{{ range(result.shareLow, result.shareHigh) }}</p>
            <dl class="club-lines">
              <div><dt>Plane</dt><dd>{{ range(low, high) }}</dd></div>
              <div><dt>Plus cash</dt><dd>{{ fmt(reserves) }}</dd></div>
              <div><dt>Less debts</dt><dd>{{ fmt(loans) }}</dd></div>
              <div class="club-lines-total"><dt>Group equity</dt><dd>{{ range(result.equityLow, result.equityHigh) }}</dd></div>
              <div><dt>Equal shares</dt><dd>{{ Math.floor(shares) }}</dd></div>
            </dl>
          </template>
        </div>
      </div>
      <p class="club-note">
        Check your bylaws or partnership agreement first. If they set a buyout formula, that formula applies, not this one.
        This is an estimate, not a certified appraisal. If a buyout is disputed, hire an ASA-certified aircraft appraiser.
        Don't subtract an engine reserve here if the plane's value already reflects engine time.
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { fmt } from '~/utils/format'
import { shareValue } from '~/utils/clubMath'
import { trackEvent } from '~/composables/useAnalytics'

const route = useRoute()
function fromQuery(key: string) {
  const n = Number(route.query[key])
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 0
}

const valueLow = ref(fromQuery('low'))
const valueHigh = ref(fromQuery('high'))
const reserves = ref(0)
const loans = ref(0)
const shares = ref(4)

const low = computed(() => valueLow.value || valueHigh.value)
const high = computed(() => valueHigh.value || valueLow.value)
const result = computed(() => shareValue({
  valueLow: low.value,
  valueHigh: high.value,
  reserves: reserves.value,
  loans: loans.value,
  shares: shares.value,
}))

function range(a: number, b: number) {
  const [x, y] = [Math.min(a, b), Math.max(a, b)].map((n) => (n < 0 ? '-' + fmt(-n) : fmt(n)))
  return x === y ? x : `${x} to ${y}`
}

let tracked = false
watch(result, (r) => {
  if (!r || tracked) return
  tracked = true
  trackEvent('club_share_calculated')
})
</script>
