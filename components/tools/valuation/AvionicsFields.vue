<template>
  <div class="form-group">
    <label for="v-avionics-package">AVIONICS PANEL</label>
    <select id="v-avionics-package" v-model="avionicsPackage">
      <option value="">Select a panel type…</option>
      <option value="Steam / round-gauge (basic)">Steam / round-gauge (basic)</option>
      <option value="Basic IFR (GPS + ADS-B)">Basic IFR — WAAS GPS + ADS-B</option>
      <option value="Avidyne Entegra">Avidyne Entegra — 2003–2007 factory; 2008 if still Entegra</option>
      <option value="Factory avionics plus ADS-B">Factory avionics plus ADS-B — 2007 Entegra, dual GNS 430W, S-TEC 55X</option>
      <option value="Factory Cirrus Perspective plus ADS-B">Factory Cirrus Perspective plus ADS-B — 2008 option, 2009–2016 standard</option>
      <option value="Single glass upgrade (Aspen / G5 / GI 275)">Single glass upgrade — Aspen / G5 / GI 275</option>
      <option value="Modern Garmin suite (GTN + glass + GFC autopilot)">Modern Garmin suite — GTN + glass + GFC autopilot</option>
      <option value="Full glass + autopilot (latest Garmin suite)">Full glass + autopilot — latest Garmin suite</option>
    </select>
  </div>

  <p class="avionics-hybrid-note">
    Hybrid panels: choose the display, navigator, and autopilot separately. Dual Aspen is quantity 2. A mix such as Aspen + Garmin 750 + STEC or King is glass, not a steam panel.
  </p>

  <div class="form-grid-3">
    <div class="form-group">
      <label for="v-av-display">DISPLAY</label>
      <div class="avionics-choice-row">
        <select id="v-av-display" :value="displayChoice" @change="onDisplayChange">
          <option v-for="choice in DISPLAY_CHOICES" :key="choice.id || 'display-empty'" :value="choice.id">
            {{ choice.label }}
          </option>
        </select>
        <select
          v-if="displayQtyId"
          id="v-av-display-qty"
          aria-label="Display quantity"
          v-model="avQty[displayQtyId]"
        >
          <option value="1">x1</option>
          <option value="2">x2</option>
        </select>
      </div>
    </div>
    <div class="form-group">
      <label for="v-av-navigator">NAVIGATOR</label>
      <div class="avionics-choice-row">
        <select id="v-av-navigator" :value="navigatorChoice" @change="onNavigatorChange">
          <option v-for="choice in NAVIGATOR_CHOICES" :key="choice.id || 'nav-empty'" :value="choice.id">
            {{ choice.label }}
          </option>
        </select>
        <select
          v-if="navigatorQtyId"
          id="v-av-navigator-qty"
          aria-label="Navigator quantity"
          v-model="avQty[navigatorQtyId]"
        >
          <option value="1">x1</option>
          <option value="2">x2</option>
        </select>
      </div>
    </div>
    <div class="form-group">
      <label for="v-av-autopilot">AUTOPILOT</label>
      <select id="v-av-autopilot" :value="autopilotChoice" @change="onAutopilotChange">
        <option v-for="choice in AUTOPILOT_CHOICES" :key="choice.id || 'ap-empty'" :value="choice.id">
          {{ choice.label }}
        </option>
      </select>
    </div>
  </div>

  <div class="form-grid-2">
    <div class="form-group">
      <label for="v-install-year">INSTALL YEAR</label>
      <input
        type="number"
        id="v-install-year"
        placeholder="Year avionics were installed"
        min="1930"
        :max="installYearMax"
        :value="installYear"
        @input="installYear = strInput($event)"
      />
    </div>
    <div class="form-group">
      <label for="v-install-quality">INSTALL QUALITY</label>
      <select id="v-install-quality" v-model="installQuality">
        <option>Unknown</option>
        <option>Excellent — documented shop install</option>
        <option>Good — typical professional install</option>
        <option>Fair — mixed or incomplete paperwork</option>
        <option>Poor — questionable install</option>
      </select>
    </div>
  </div>

  <div class="equip-prominent">
    <p class="equip-prominent-note">Comfort and safety options — always counted in your valuation when checked.</p>
    <div class="equip-prominent-hdr">COMFORT &amp; ENVIRONMENT</div>
    <label class="chk-label"><input type="checkbox" id="av-ac" v-model="avChecked['av-ac']" /> Air conditioning (factory or STC)</label>
    <div class="equip-prominent-hdr">SAFETY &amp; AWARENESS</div>
    <label class="chk-label"><input type="checkbox" id="av-aoa" v-model="avChecked['av-aoa']" /> Angle of attack (AOA) indicator</label>
    <label class="chk-label"><input type="checkbox" id="av-fiki" v-model="avChecked['av-fiki']" /> FIKI certified (flight into known ice)</label>
    <label class="chk-label"><input type="checkbox" id="av-known-ice" v-model="avChecked['av-known-ice']" /> Known ice / inadvertent TKS (not FIKI — exit icing only)</label>
    <label class="chk-label"><input type="checkbox" id="av-taws" v-model="avChecked['av-taws']" /> TAWS (terrain awareness / avoidance)</label>
    <label class="chk-label"><input type="checkbox" id="av-svt" v-model="avChecked['av-svt']" /> Synthetic vision (add-on or retrofit — skip if G1000 NXi / Perspective+)</label>
    <div class="equip-prominent-hdr">PEDIGREE &amp; AWARDS</div>
    <label class="chk-label"><input type="checkbox" id="av-oshkosh" v-model="avChecked['av-oshkosh']" /> Oshkosh / EAA AirVenture award winner (strongest on experimental/homebuilt)</label>
  </div>
</template>

<script setup lang="ts">
import {
  ALL_AVIONICS_ITEMS,
  AUTOPILOT_CHOICES,
  AUTOPILOT_IDS,
  DISPLAY_CHOICES,
  DISPLAY_IDS,
  NAVIGATOR_CHOICES,
  NAVIGATOR_IDS,
  applyExclusiveChoice,
  selectedChoiceId,
} from '~/data/avionicsCatalog'

const val = useValuationForm()
const avionicsPackage = val.avionicsPackage
const avChecked = val.avChecked
const avQty = val.avQty
const installYear = val.installYear
const installQuality = val.installQuality
const installYearMax = new Date().getFullYear()

const itemById = Object.fromEntries(ALL_AVIONICS_ITEMS.map((item) => [item.id, item]))

const displayChoice = computed(() => selectedChoiceId(avChecked.value, DISPLAY_IDS))
const navigatorChoice = computed(() => selectedChoiceId(avChecked.value, NAVIGATOR_IDS))
const autopilotChoice = computed(() => selectedChoiceId(avChecked.value, AUTOPILOT_IDS))

const displayQtyId = computed(() => {
  const id = displayChoice.value
  return id && itemById[id]?.qtyOptions ? id : ''
})
const navigatorQtyId = computed(() => {
  const id = navigatorChoice.value
  return id && itemById[id]?.qtyOptions ? id : ''
})

function onDisplayChange(e: Event) {
  avChecked.value = applyExclusiveChoice(avChecked.value, DISPLAY_IDS, (e.target as HTMLSelectElement).value)
}
function onNavigatorChange(e: Event) {
  avChecked.value = applyExclusiveChoice(avChecked.value, NAVIGATOR_IDS, (e.target as HTMLSelectElement).value)
}
function onAutopilotChange(e: Event) {
  avChecked.value = applyExclusiveChoice(avChecked.value, AUTOPILOT_IDS, (e.target as HTMLSelectElement).value)
}

function strInput(e: Event) {
  return (e.target as HTMLInputElement).value
}
</script>

<style scoped>
.avionics-hybrid-note {
  font-size: 12px;
  color: var(--muted);
  margin: -4px 0 10px;
  line-height: 1.4;
}
.avionics-choice-row {
  display: flex;
  gap: 6px;
  align-items: center;
}
.avionics-choice-row select:first-child {
  flex: 1;
}
.avionics-choice-row select:last-child:not(:first-child) {
  width: 58px;
  flex: 0 0 58px;
}
</style>
