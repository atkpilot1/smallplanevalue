<template>
  <div class="market-intro">
    <h2>{{ marketSectionIntro.heading }}</h2>
    <p
      v-for="(paragraph, index) in marketSectionIntro.paragraphs"
      :key="index"
      :class="{ 'hero-sub': index === marketSectionIntro.paragraphs.length - 1 }"
    >
      {{ paragraph }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { marketSectionIntro } from '~/data/marketBriefs'
</script>
