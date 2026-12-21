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
      <a href="/clubs" :aria-current="onClubs ? 'page' : undefined">Clubs</a>
      <a :href="valuationHref">Get a valuation</a>
    </div>
    <div class="nav-actions">
      <button class="nav-cta" type="button" @click="goToTools">
        Look up my plane
      </button>
      <button class="nav-account" type="button" @click="onAccount">
        {{ user ? 'Manage Account' : 'Sign In' }}
      </button>
    </div>
  </nav>
</template>

<script setup lang="ts">
const { user, openLogin, openAccount } = useAuth()
const { sectionHref, logoHref, valuationHref, onMarket, onClubs, goToTools } = useSiteNav()

function onAccount() {
  if (user.value) openAccount()
  else openLogin()
}
</script>
