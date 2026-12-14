import type { TabId } from '~/types/app'
import { STATE } from '~/utils/stateKeys'

const TAB_IDS: readonly TabId[] = ['lookup', 'val', 'comps', 'checklist', 'sold', 'feedback']

function initialTab(value: unknown): TabId {
  const tab = Array.isArray(value) ? value[0] : value
  if (typeof tab === 'string' && (TAB_IDS as readonly string[]).includes(tab)) return tab as TabId
  return 'lookup'
}

export function scrollToTools() {
  if (!import.meta.client) return
  document.getElementById('app')?.scrollIntoView({ behavior: 'smooth' })
}

export function useToolsTab() {
  const route = useRoute()
  const activeTab = useState<TabId>(STATE.toolsTab, () => initialTab(route.query.tab))

  function switchTab(id: TabId) {
    activeTab.value = id
    scrollToTools()
  }

  return { activeTab, switchTab }
}
