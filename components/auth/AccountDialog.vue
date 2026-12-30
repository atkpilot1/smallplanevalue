<template>
  <div
    v-if="dialog === 'account'"
    class="auth-overlay"
    @click.self="closeDialog"
  >
    <div
      class="auth-dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-title"
    >
      <button type="button" class="auth-close" aria-label="Close" @click="closeDialog">
        <i class="ti ti-x" aria-hidden="true"></i>
      </button>
      <h2 id="account-title">{{ user ? 'Manage account' : 'Signed in' }}</h2>
      <template v-if="user">
        <p class="auth-dialog-lead">Signed in as</p>
        <p class="auth-email">{{ user?.email }}</p>
      </template>
      <p v-if="accessRole === 'owner'" class="auth-dialog-lead">Your access code is active on this browser. Valuations are not charged.</p>
      <div v-if="!accessRole" class="auth-credits">
        <div class="auth-credits-row">
          <div id="paid-credits-label" class="auth-credits-label">Paid credits</div>
          <div class="auth-credits-value" aria-labelledby="paid-credits-label">{{ creditBalance }}</div>
        </div>
        <div class="auth-credits-row">
          <div id="valuation-count-label" class="auth-credits-label">Valuations run</div>
          <div class="auth-credits-value" aria-labelledby="valuation-count-label">{{ valuationCount }}</div>
        </div>
        <div v-if="brokerActive" class="auth-credits-row">
          <div id="broker-reports-label" class="auth-credits-label">Broker reports left this month</div>
          <div class="auth-credits-value" aria-labelledby="broker-reports-label">{{ brokerReportsRemaining }}</div>
        </div>
      </div>
      <CheckoutBuyButtons v-if="!accessRole" />
      <p v-if="!accessRole" class="auth-dialog-lead">
        <a href="/consultation">Personal consultation — {{ CONSULTATION_PRICE_LABEL }}</a>
        ·
        <a href="/brokers">Broker subscription</a>
      </p>
      <p v-if="checkoutError" class="auth-error" role="alert">{{ checkoutError }}</p>
      <button class="n-lookup-btn auth-submit" type="button" @click="signOut">Sign out</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { CONSULTATION_PRICE_LABEL } from '~/utils/valuationPricing'

const {
  dialog,
  user,
  valuationCount,
  creditBalance,
  checkoutError,
  accessRole,
  brokerActive,
  brokerReportsRemaining,
  closeDialog,
  signOut,
} = useAuth()

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && dialog.value === 'account') closeDialog()
}

onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>
