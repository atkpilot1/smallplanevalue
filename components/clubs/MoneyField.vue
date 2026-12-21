<template>
  <div class="form-group">
    <label :for="id">{{ label }}</label>
    <input
      :id="id"
      type="text"
      inputmode="decimal"
      autocomplete="off"
      :placeholder="placeholder"
      :aria-describedby="hint ? `${id}-hint` : undefined"
      :value="text"
      @input="onInput"
      @blur="tidy"
    />
    <p v-if="hint" :id="`${id}-hint`" class="club-hint">{{ hint }}</p>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ id: string; label: string; hint?: string; placeholder?: string; plain?: boolean }>()
const model = defineModel<number>({ required: true })

function show(n: number) {
  if (!n) return ''
  return props.plain ? String(n) : '$' + n.toLocaleString('en-US')
}

const text = ref(show(model.value))

function onInput(event: Event) {
  text.value = (event.target as HTMLInputElement).value
  const n = parseFloat(text.value.replace(/[^0-9.]/g, ''))
  model.value = Number.isFinite(n) ? n : 0
}

function tidy() {
  text.value = show(model.value)
}

watch(model, (n) => {
  const typed = parseFloat(text.value.replace(/[^0-9.]/g, '')) || 0
  if (typed !== n) text.value = show(n)
})
</script>
