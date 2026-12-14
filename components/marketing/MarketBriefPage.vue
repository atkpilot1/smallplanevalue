<template>
  <AppNav />
  <main>
    <header class="market-hero">
      <div class="market-wrap">
        <p class="hero-kicker">{{ brief.series }}</p>
        <h1>{{ brief.title }}</h1>
        <p class="hero-sub">{{ brief.subtitle }}</p>
        <p class="market-meta">
          <span>{{ brief.edition }} edition</span>
          <span aria-hidden="true">·</span>
          <time :datetime="brief.dateIso">{{ brief.dateLabel }}</time>
          <span aria-hidden="true">·</span>
          <span class="market-free">Free, no login</span>
        </p>
        <a class="btn-primary market-download" :href="pdfHref" :download="brief.pdfFilename">
          <i class="ti ti-download" aria-hidden="true"></i>
          Download PDF
        </a>
      </div>
    </header>
    <article class="market-article">
      <div class="market-wrap market-measure">
        <aside class="market-rules" aria-label="How to read these figures">
          <p v-for="rule in brief.rules" :key="rule">{{ rule }}</p>
        </aside>
        <section v-for="section in brief.sections" :key="section.heading">
          <h2>{{ section.heading }}</h2>
          <p v-for="(paragraph, index) in section.paragraphs" :key="`${section.heading}-${index}`">
            {{ paragraph }}
          </p>
          <figure v-if="section.table" class="market-figure">
            <figcaption>{{ section.table.caption }}</figcaption>
            <div class="market-table-scroll">
              <table>
                <thead>
                  <tr>
                    <th
                      v-for="(column, index) in section.table.columns"
                      :key="column"
                      scope="col"
                      :class="{ num: index > 0 }"
                    >
                      {{ column }}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in section.table.rows" :key="row[0]">
                    <td
                      v-for="(cell, index) in row"
                      :key="`${row[0]}-${index}`"
                      :class="{ num: index > 0 }"
                    >
                      {{ cell }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </figure>
          <p v-for="(paragraph, index) in section.afterTable || []" :key="`${section.heading}-after-${index}`">
            {{ paragraph }}
          </p>
        </section>
        <p class="market-pdf-line">
          <a :href="pdfHref" :download="brief.pdfFilename">Download PDF</a>
        </p>
        <aside class="market-cta">
          <p>{{ brief.ctaLead }}</p>
          <a class="btn-primary" :href="valuationFormPath">{{ brief.ctaLabel }}</a>
        </aside>
      </div>
    </article>
  </main>
  <AppDisclaimer />
  <AppFooter />
</template>

<script setup lang="ts">
import { briefPdfPath, valuationFormPath, type MarketBrief } from '~/data/marketBriefs'

const props = defineProps<{ brief: MarketBrief }>()
const pdfHref = computed(() => briefPdfPath(props.brief))

useHead({
  title: `${props.brief.series}, ${props.brief.edition} edition — ${props.brief.dateLabel} — SmallPlaneValue.com`,
  meta: [
    {
      name: 'description',
      content: `${props.brief.title} ${props.brief.dateLabel}. ${props.brief.summary} Free, no login.`,
    },
  ],
})
</script>
