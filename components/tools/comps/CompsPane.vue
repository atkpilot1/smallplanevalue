<template>
  <div
    class="tab-pane"
    :class="{ active: activeTab === 'comps' }"
    role="tabpanel"
    id="pane-comps"
    data-testid="pane-comps"
    aria-labelledby="tab-btn-comps"
  >
    <p style="font-size:14px;color:var(--muted);line-height:1.6;margin-bottom:1rem">Market listings are free. Enter a make/model to see typical asking price ranges. No fabricated sale prices — just what sellers are asking, plus negotiation guidance.</p>
    <div class="form-grid-2">
      <div class="form-group"><label for="c-model">MAKE &amp; MODEL</label><input type="text" id="c-model" placeholder="e.g. Cessna 172S, Van's RV-10" v-model="model" /></div>
      <div class="form-group">
        <label for="c-year">YEAR</label>
        <input type="text" id="c-year" inputmode="numeric" placeholder="e.g. 2007" v-model="year" />
      </div>
    </div>
    <div class="form-group">
      <label for="c-years">YEAR RANGE</label>
      <select id="c-years" v-model="years">
        <option>All years</option>
        <option>2015 – present</option>
        <option>2005 – 2014</option>
        <option>1995 – 2004</option>
        <option>1985 – 1994</option>
        <option>Pre-1985</option>
      </select>
    </div>
    <ForSaleNote :summary="forSale" :year="year" test-id="for-sale-count" />
    <div v-if="catalog" class="for-sale-listings" data-testid="for-sale-listings">
      <p class="for-sale-listings-lead">
        <strong>Market listings are free.</strong>
        {{ catalogHeading }}
      </p>
      <p v-if="!catalog.listings.length" class="for-sale-listings-empty">No matching listings for this airplane{{ catalog.year ? ' and year' : '' }}.</p>
      <div v-else style="overflow-x:auto">
        <table>
          <thead>
            <tr>
              <th>YEAR</th>
              <th>AIRCRAFT</th>
              <th>ASKING PRICE</th>
              <th>LOCATION</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="listing in catalog.listings" :key="listing.id">
              <td>{{ listing.year || '—' }}</td>
              <td>
                <a v-if="listing.url" :href="listing.url" target="_blank" rel="noopener noreferrer">{{ listing.title }}</a>
                <span v-else>{{ listing.title }}</span>
              </td>
              <td>
                <span v-if="listing.askingPrice">{{ fmt(listing.askingPrice) }}</span>
                <span v-else class="for-sale-call">Call for price</span>
              </td>
              <td>{{ listing.location || '—' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="for-sale-meta">Data updated weekly.</p>
    </div>
    <button class="submit-btn" id="c-btn" :disabled="loading" @click="doComps">
      <i class="ti ti-search"></i> Search asking prices
    </button>
    <Spinner id="c-spin" :on="loading" message="Pulling active listing ranges..." />
    <div id="c-result" data-testid="comps-result">
      <CompsResult :v="result" :model="submittedModel" :failed="failed" />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CompsResult, ForSaleListings } from '~/types/app'
import { fmt } from '~/utils/format'

const { activeTab } = useToolsTab()
const { model, year, catalogOpen } = useCompsForm()
const years = ref('All years')
const { summary: forSale, lookup: lookupForSale } = useForSaleLookup('comps')

watch([model, year], ([modelValue, yearValue]) => {
  lookupForSale('', modelValue, yearValue)
}, { immediate: true })
const loading = ref(false)
const result = ref<CompsResult | null>(null)
const failed = ref(false)
const submittedModel = ref('')
const catalog = ref<ForSaleListings | null>(null)

const catalogHeading = computed(() => {
  if (!catalog.value) return ''
  const yearBit = catalog.value.year ? ` ${catalog.value.year}` : ''
  const n = catalog.value.count
  return `${n.toLocaleString('en-US')} matching ${catalog.value.label}${yearBit} listing${n === 1 ? '' : 's'} with asking prices.`
})

async function loadCatalog() {
  const m = model.value.trim()
  if (!m) {
    catalog.value = null
    return
  }
  try {
    catalog.value = await apiPost<ForSaleListings>('/api/for-sale-listings', {
      make: '',
      model: m,
      year: year.value.trim(),
    })
  } catch {
    catalog.value = null
  }
}

watch(catalogOpen, () => {
  void loadCatalog()
})

async function doComps() {
  const m = model.value.trim()
  if (!m) {
    alert('Enter a make and model.')
    return
  }
  loading.value = true
  result.value = null
  failed.value = false
  try {
    const v = await apiPost<CompsResult>('/api/comps', { model: m, years: years.value || '' })
    submittedModel.value = m
    result.value = v
  } catch {
    failed.value = true
  }
  loading.value = false
}
</script>
