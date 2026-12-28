import type { LookupRecord } from '~/types/app'
import { compsModelFromLookup } from '~/utils/lookupPrefill'
import { STATE } from '~/utils/stateKeys'

export function useCompsForm() {
  const model = useState(STATE.compsModel, () => '')
  const year = useState(STATE.compsYear, () => '')
  const catalogOpen = useState(STATE.compsCatalogOpen, () => 0)

  function prefillFromLookup(d: LookupRecord) {
    model.value = compsModelFromLookup(d)
  }

  function openCatalog(make: string, modelName: string, yearStr = '') {
    model.value = [make, modelName].map((part) => part.trim()).filter(Boolean).join(' ')
    year.value = yearStr.trim()
    catalogOpen.value += 1
  }

  return { model, year, catalogOpen, prefillFromLookup, openCatalog }
}
