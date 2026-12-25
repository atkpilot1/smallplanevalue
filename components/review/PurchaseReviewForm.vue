<template>
  <form class="review-form" data-testid="purchase-review-form" @submit.prevent="submit">
    <template v-if="!sent">
      <div class="form-group">
        <label for="review-listing-url">LISTING LINK</label>
        <input
          id="review-listing-url"
          v-model="listingUrl"
          type="url"
          maxlength="2000"
          inputmode="url"
          placeholder="https://"
          autocomplete="off"
        />
      </div>
      <div class="form-group">
        <label for="review-listing-text">OR PASTE THE LISTING</label>
        <textarea
          id="review-listing-text"
          v-model="listingText"
          rows="8"
          maxlength="20000"
          placeholder="Paste the listing text if you do not have a link, or paste it along with the link."
        ></textarea>
      </div>
      <div class="form-group">
        <label for="review-email">CONTACT EMAIL</label>
        <input
          id="review-email"
          v-model="email"
          type="email"
          maxlength="200"
          autocomplete="email"
          placeholder="pilot@email.com"
        />
      </div>
      <div class="form-group">
        <label for="review-notes">NOTES (optional)</label>
        <textarea
          id="review-notes"
          v-model="notes"
          rows="3"
          maxlength="4000"
          placeholder="Anything the listing leaves out that you want considered."
        ></textarea>
      </div>
      <p class="review-form-pay">
        The review is $99. Checkout is not on this page. After you send the request, payment is arranged by email.
      </p>
      <button class="btn-primary review-submit" type="submit" :disabled="sending">
        {{ sending ? 'Sending...' : 'Request the $99 review' }}
      </button>
      <p v-if="error" class="review-form-error" role="alert">{{ error }}</p>
    </template>
    <p v-else class="review-form-done" role="status" data-testid="purchase-review-thanks">
      Request received. We will email you to arrange the $99 payment. The review is delivered within 48 hours after the listing and payment are in, and it includes a 20-minute personal consultation.
    </p>
  </form>
</template>

<script setup lang="ts">
import { apiPost } from '~/composables/useApi'
import { trackEvent } from '~/composables/useAnalytics'

const listingUrl = ref('')
const listingText = ref('')
const email = ref('')
const notes = ref('')
const sending = ref(false)
const sent = ref(false)
const error = ref('')

function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

async function submit() {
  if (sending.value) return
  error.value = ''
  const trimmedEmail = email.value.trim()
  const url = listingUrl.value.trim()
  const text = listingText.value.trim()
  if (!isEmail(trimmedEmail)) {
    error.value = 'Enter a contact email.'
    return
  }
  if (!url && !text) {
    error.value = 'Send a listing link or paste the listing.'
    return
  }
  sending.value = true
  try {
    await apiPost('/api/purchase-review', {
      email: trimmedEmail,
      listingUrl: url || null,
      listingText: text || null,
      notes: notes.value.trim() || null,
      user_agent: navigator.userAgent,
    })
    trackEvent('purchase_review_requested')
    sent.value = true
  } catch (e) {
    error.value = (e as Error).message || 'That request did not send. Check the listing and email, then try again.'
  } finally {
    sending.value = false
  }
}
</script>
