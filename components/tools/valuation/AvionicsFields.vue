<template>
  <div class="avionics-panel-callout" data-testid="avionics-panel">
    <div class="form-group">
      <label for="v-avionics-package" class="avionics-panel-heading">AVIONICS PANEL</label>
      <p class="avionics-panel-note">
        Show the panel you are proud of. Avionics can be worth as much as the airplane. The dropdown is the general panel. The itemized choices are for a more precise valuation.
      </p>
      <p class="avionics-panel-choice">
        What's in your panel? Choose the panel that most closely resembles your aircraft, or select your individual avionics below for a more precise valuation.
      </p>
      <div class="avionics-panel-thumbs" data-testid="avionics-panel-thumbs">
        <div class="avionics-panel-thumb-grid">
          <div
            v-for="panel in AVIONICS_PANELS"
            :key="panel.value"
            class="avionics-panel-thumb"
            :class="{ selected: avionicsPackage === panel.value }"
          >
            <button
              type="button"
              class="avionics-panel-select"
              :aria-pressed="avionicsPackage === panel.value"
              :aria-label="panel.shortName"
              @click="avionicsPackage = panel.value"
            >
              <img :src="panel.photo.src" :alt="panel.photo.title" width="320" height="200" />
              <span>{{ panel.shortName }}</span>
            </button>
            <button
              type="button"
              class="avionics-panel-enlarge"
              :aria-label="'Enlarge ' + panel.shortName + ' photo'"
              @click="openPhoto = panel.photo"
            >
              Enlarge
            </button>
          </div>
        </div>
      </div>
      <select id="v-avionics-package" v-model="avionicsPackage" required>
        <option value="">Select a panel type…</option>
        <option v-for="panel in AVIONICS_PANELS" :key="panel.value" :value="panel.value">
          {{ panel.label }}
        </option>
      </select>
    </div>
    <AvionicsItemize />
    <div class="form-grid-2 avionics-install-fields">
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
    <AvionicsPhotoModal :photo="openPhoto" @close="openPhoto = null" />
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
import { AVIONICS_PANELS, type AvionicsPhoto } from '~/data/avionicsPanels'

const val = useValuationForm()
const avionicsPackage = val.avionicsPackage
const avChecked = val.avChecked
const installYear = val.installYear
const installQuality = val.installQuality
const installYearMax = new Date().getFullYear()
const openPhoto = ref<AvionicsPhoto | null>(null)

function strInput(e: Event) {
  return (e.target as HTMLInputElement).value
}
</script>
