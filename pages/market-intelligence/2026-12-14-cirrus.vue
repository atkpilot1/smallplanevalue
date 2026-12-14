<template>
  <MarketBriefPage :brief="brief" />
</template>

<script setup lang="ts">
import { getMarketBrief } from '~/data/marketBriefs'

const brief = getMarketBrief('2026-12-14-cirrus')
</script>
