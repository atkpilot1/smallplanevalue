<template>
  <Teleport to="body">
    <div
      v-if="photo"
      class="av-modal-backdrop"
      data-testid="avionics-photo-modal"
      @click.self="close"
    >
      <div
        class="av-modal-dialog"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
      >
        <button type="button" class="av-modal-close" aria-label="Close photo" @click="close">
          Close
        </button>
        <img :src="photo.src" :alt="photo.title" />
        <h2 :id="titleId">{{ photo.title }}</h2>
        <p class="av-modal-credit">
          {{ photo.credit }} · {{ photo.license }}
          ·
          <a :href="photo.sourceUrl" target="_blank" rel="noopener noreferrer">Wikimedia Commons source</a>
        </p>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import type { AvionicsPhoto } from '~/data/avionicsPanels'

const props = defineProps<{
  photo: AvionicsPhoto | null
}>()

const emit = defineEmits<{
  close: []
}>()

const titleId = useId()

function close() {
  emit('close')
}

function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.photo) close()
}

onMounted(() => {
  window.addEventListener('keydown', onKey)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
})
</script>
