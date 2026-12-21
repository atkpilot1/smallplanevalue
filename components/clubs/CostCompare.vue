<template>
  <section id="compare" class="club-section club-section-alt" aria-labelledby="compare-h">
    <div class="market-wrap">
      <h2 id="compare-h" class="section-h2">Buy alone, partner up, or join a club?</h2>
      <p class="section-body">The starting numbers are examples, not market averages. Replace them with your own quotes.</p>
      <div class="club-inputs">
        <fieldset class="club-panel">
          <legend>If you own</legend>
          <div class="form-grid-2">
            <MoneyField id="cost-value" v-model="input.planeValue" label="PLANE PRICE" />
            <MoneyField id="cost-owners" v-model="input.owners" plain label="PARTNERS, INCLUDING YOU" />
            <MoneyField id="cost-fixed" v-model="input.fixedYearly" label="FIXED COSTS PER YEAR" hint="Hangar, insurance, annual" />
            <MoneyField id="cost-hourly" v-model="input.hourly" label="COST PER HOUR" hint="Fuel, oil, upkeep, engine reserve" />
          </div>
          <MoneyField id="cost-money" v-model="input.moneyCostPct" plain label="COST OF MONEY, % A YEAR" hint="Your loan rate, or what the cash would earn elsewhere" />
        </fieldset>
        <fieldset class="club-panel">
          <legend>If you join a club</legend>
          <div class="form-grid-2">
            <MoneyField id="cost-dues" v-model="input.clubMonthly" label="MONTHLY DUES" />
            <MoneyField id="cost-rate" v-model="input.clubHourly" label="HOURLY RATE, WITH FUEL" />
            <MoneyField id="cost-fee" v-model="input.clubJoinFee" label="JOINING FEE" hint="Leave out any part you get back" />
            <MoneyField id="cost-years" v-model="input.clubYears" plain label="YEARS YOU'D STAY" />
          </div>
        </fieldset>
      </div>
      <div class="market-figure club-table">
        <div class="market-table-scroll">
          <table data-testid="cost-table">
            <caption>Cost per hour flown, with the yearly total below it</caption>
            <thead>
              <tr>
                <th scope="col">Hours a year</th>
                <th v-for="o in options" :key="o.id" scope="col" class="num">{{ o.label }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in rows" :key="row.hours">
                <th scope="row">{{ row.hours }}</th>
                <td v-for="cell in row.cells" :key="cell.id" class="num" :class="{ 'club-best': cell.best }">
                  <span class="club-per-hour">{{ fmt(cell.perHour) }}</span>
                  <span class="club-year">{{ fmt(cell.total) }}/yr</span>
                  <span v-if="cell.best" class="club-best-tag">Lowest</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <p class="club-verdict" aria-live="polite" data-testid="cost-verdict">{{ verdict }}</p>
      <p class="club-note">
        Cost isn't the whole decision. This leaves out changes in the plane's value, sales tax and surprise repairs, and
        insurance can cost more with several pilots. A share is also money you can get back when you leave.
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { fmt } from '~/utils/format'
import { aloneBeatsClubAt, costOptions, yearlyCost } from '~/utils/clubMath'

const HOURS = [25, 50, 100]
const input = reactive({
  planeValue: 100000,
  fixedYearly: 9000,
  hourly: 95,
  moneyCostPct: 6,
  owners: 3,
  clubMonthly: 120,
  clubHourly: 160,
  clubJoinFee: 1500,
  clubYears: 5,
})

const options = computed(() => costOptions(input))
const rows = computed(() => HOURS.map((hours) => {
  const totals = options.value.map((o) => yearlyCost(o, hours))
  const lowest = Math.min(...totals)
  return {
    hours,
    cells: options.value.map((o, i) => ({
      id: o.id,
      total: totals[i]!,
      perHour: totals[i]! / hours,
      // Compare what's shown, so two equal-looking figures are both marked.
      best: Math.round(totals[i]! / hours) === Math.round(lowest / hours),
    })),
  }
}))
const verdict = computed(() => {
  const h = aloneBeatsClubAt(options.value)
  if (h === null) return 'With these numbers, the club costs less than buying alone however much you fly.'
  if (h < 1) return 'With these numbers, buying alone costs less than the club however much you fly.'
  return `With these numbers, buying alone costs less than the club only above about ${Math.ceil(h).toLocaleString('en-US')} hours a year.`
})
</script>
