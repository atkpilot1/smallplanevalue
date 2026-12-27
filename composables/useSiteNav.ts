import { scrollToTools } from '~/composables/useToolsTab'

export function useSiteNav() {
  const route = useRoute()
  const atHome = computed(() => route.path === '/')
  const onMarket = computed(() => route.path.startsWith('/market-intelligence'))
  const onConsult = computed(() => route.path.startsWith('/consultation'))

  function sectionHref(id: string) {
    return atHome.value ? `#${id}` : `/#${id}`
  }

  const logoHref = computed(() => (atHome.value ? '#' : '/'))
  const valuationHref = computed(() => (atHome.value ? '#app' : '/?tab=val#app'))

  function goToTools() {
    if (atHome.value) scrollToTools()
    else if (import.meta.client) window.location.assign('/#app')
  }

  return { sectionHref, logoHref, valuationHref, onMarket, onConsult, goToTools }
}
