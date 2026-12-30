<template>
  <div class="avionics-panel-callout" data-testid="avionics-panel">
    <div class="form-group">
      <label for="v-avionics-package" class="avionics-panel-heading">AVIONICS PANEL</label>
      <p class="avionics-panel-note">
        Show the panel you are proud of. Avionics can be worth as much as the airplane. The dropdown is the general panel. The itemized choices are for a more precise valuation.
      </p>
      <select id="v-avionics-package" v-model="avionicsPackage" required>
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
const val = useValuationForm()
const avionicsPackage = val.avionicsPackage
const avChecked = val.avChecked
const installYear = val.installYear
const installQuality = val.installQuality
const installYearMax = new Date().getFullYear()

function strInput(e: Event) {
  return (e.target as HTMLInputElement).value
}
</script>
