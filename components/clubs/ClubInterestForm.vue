<template>
  <form class="club-form" :data-testid="`club-form-${kind}`" @submit.prevent="submit">
    <template v-if="!sent">
      <div class="form-grid-2">
        <div class="form-group">
          <label :for="`${kind}-airport`">HOME AIRPORT</label>
          <input :id="`${kind}-airport`" v-model="airport" type="text" maxlength="60" placeholder="e.g. KBAZ" required />
        </div>
        <div class="form-group">
          <label :for="`${kind}-aircraft`">{{ aircraftLabel }}</label>
          <input :id="`${kind}-aircraft`" v-model="aircraft" type="text" maxlength="120" placeholder="e.g. Cessna 182" />
        </div>
      </div>
      <div v-if="kind === 'partners'" class="form-group">
        <label for="partners-role">I'M LOOKING FOR</label>
        <select id="partners-role" v-model="role">
          <option>A share to buy</option>
          <option>Partners for my plane</option>
          <option>People to start a club with</option>
          <option>Members for an existing club</option>
        </select>
      </div>
      <div class="form-group">
        <label :for="`${kind}-email`">EMAIL</label>
        <input :id="`${kind}-email`" v-model="email" type="email" maxlength="200" autocomplete="email" placeholder="pilot@email.com" required />
      </div>
      <button class="btn-primary" type="submit" :disabled="sending">{{ sending ? 'Sending...' : button }}</button>
      <p class="club-form-small">{{ smallPrint }}</p>
      <p v-if="failed" class="club-form-error" role="alert">That didn't send. Check your connection and try again.</p>
    </template>
    <p v-else class="club-form-done" role="status">{{ done }}</p>
  </form>
</template>

<script setup lang="ts">
import { apiPost } from '~/composables/useApi'
import { trackEvent } from '~/composables/useAnalytics'

const props = defineProps<{
  kind: 'plan' | 'partners'
  aircraftLabel: string
  button: string
  smallPrint: string
  done: string
}>()

const airport = ref('')
const aircraft = ref('')
const role = ref('A share to buy')
const email = ref('')
const sending = ref(false)
const sent = ref(false)
const failed = ref(false)

async function submit() {
  if (sending.value) return
  sending.value = true
  failed.value = false
  const parts = [`[club-${props.kind}]`, `Airport: ${airport.value.trim()}`]
  if (props.kind === 'partners') parts.push(`Looking for: ${role.value}`)
  try {
    // Posts straight to the API: sendAppFeedback would also keep the email in localStorage.
    await apiPost('/api/feedback', {
      email: email.value.trim(),
      aircraft: aircraft.value.trim() || null,
      message: parts.join(' | '),
    })
    trackEvent('club_interest', { kind: props.kind })
    sent.value = true
  } catch {
    failed.value = true
  } finally {
    sending.value = false
  }
}
</script>
