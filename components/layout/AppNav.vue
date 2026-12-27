<template>
  <nav>
    <a class="nav-logo" :href="logoHref">
      <div class="nav-logo-icon"><i class="ti ti-plane"></i></div>
      SmallPlane<span class="accent">Value</span>
    </a>
    <div class="nav-links">
      <a :href="sectionHref('tools')">Tools</a>
      <a :href="sectionHref('how-it-works')">How it works</a>
      <a :href="sectionHref('aircraft-types')">Aircraft types</a>
      <a
        href="/market-intelligence"
        :aria-current="onMarket ? 'page' : undefined"
      >Market Intelligence</a>
      <a
        href="/consultation"
        :aria-current="onConsult ? 'page' : undefined"
      >Consultation</a>
      <a :href="valuationHref">Get a valuation</a>
    </div>
    <div class="nav-actions">
      <button class="nav-cta" type="button" @click="goToTools">
        Look up my plane
      </button>
      <button class="nav-account" type="button" @click="onAccount">
        {{ accountLabel }}
      </button>
    </div>
  </nav>
</template>

<script setup lang="ts">
const { user, accessRole, openLogin, openAccount } = useAuth()
const { sectionHref, logoHref, valuationHref, onMarket, onConsult, goToTools } = useSiteNav()

const accountLabel = computed(() => {
  if (user.value) return 'Manage Account'
  if (accessRole.value === 'beta') return 'Beta access'
  if (accessRole.value === 'owner') return 'Signed in'
  return 'Sign In'
})

function onAccount() {
  if (user.value || accessRole.value) openAccount()
  else openLogin()
}
</script>
