<template>
  <div class="spin" :class="{ on }" :id="id">
    <template v-if="fly">
      <div class="fly-track"><span class="fly-plane"><i class="ti ti-plane"></i></span></div>
      <div>{{ message }}</div>
      <div v-if="partner" class="partner-tip" id="v-partner-tip">
        <p class="partner-tip-copy">{{ partner.tip }}</p>
        <div class="partner-callout">
          <div class="partner-kicker">Trusted partner</div>
          <a
            class="partner-name"
            :href="partner.url"
            target="_blank"
            rel="noopener noreferrer"
          >{{ partner.name }}</a>
          <a
            class="partner-url"
            :href="partner.url"
            target="_blank"
            rel="noopener noreferrer"
          >{{ partnerHost(partner.url) }}</a>
        </div>
      </div>
      <p v-else class="partner-tip" id="v-partner-tip"></p>
    </template>
    <template v-else>
      <div class="spin-i"><i class="ti ti-loader"></i></div>
      <div>{{ message }}</div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { partnerHost, type TrustedPartner } from '~/data/partners'

defineProps<{
  id: string
  on: boolean
  message: string
  fly?: boolean
  partner?: TrustedPartner | null
}>()
</script>
