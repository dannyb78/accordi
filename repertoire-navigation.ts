import type { createPackageRepertoireLoader } from './repertoire-loader-v2.ts'

// Read only the active, normalized P02 model. No activation, storage or paths.
export type LibraryRepertoire = Pick<ReturnType<typeof createPackageRepertoireLoader>,
  'packages' | 'collections' | 'collectionsForPackage' | 'packageForCollection'>
type Collection = ReturnType<LibraryRepertoire['collections']>[number]
type Choice = Readonly<{ id: string; label: string }>

function choices<T>(items: readonly T[], id: (item: T) => string,
    label: (item: T) => string): Choice[] {
  const key = (item: T) => label(item).trim().normalize('NFC').toLocaleLowerCase('it')
  const counts = new Map<string, number>()
  for (const item of items) counts.set(key(item), (counts.get(key(item)) ?? 0) + 1)
  return items.map(item => ({id: id(item), label: counts.get(key(item))! > 1
    ? `${label(item)} (${id(item)})` : label(item)}))
}
const packageChoices = (r: LibraryRepertoire) => choices(r.packages(), p => p.packageId, p => p.label)
const collectionChoices = (r: LibraryRepertoire, packageId: string) =>
  choices(r.collectionsForPackage(packageId), c => c.collectionId, c => c.label)

// Context for global references (reader/playlist). The package is not part of
// SongRef. No fallback by name, title, path or songId alone.
export function collectionDisplayName(repertoire: LibraryRepertoire, collectionId: string): string | undefined {
  const p = repertoire.packageForCollection(collectionId)
  if (!p) return undefined
  const collection = collectionChoices(repertoire, p.packageId).find(c => c.id === collectionId)
  if (!collection) return undefined
  if (repertoire.packages().length === 1) return collection.label
  const label = packageChoices(repertoire).find(choice => choice.id === p.packageId)!.label
  return label === collection.label ? label : `${label} · ${collection.label}`
}

// Session-local selection only. Search and scroll remain owned by the existing
// per-collection views, keyed by collectionId; no second History API or store.
export function createLibraryNavigation(repertoire: LibraryRepertoire) {
  const remembered = new Map<string, string>()
  let selected: Collection | undefined

  function selectCollection(id: string): Collection | undefined {
    const next = repertoire.collections().find(c => c.collectionId === id)
    if (!next) return undefined
    selected = next
    remembered.set(next.packageId, next.collectionId)
    return next
  }
  function selectPackage(id: string): Collection | undefined {
    const available = repertoire.collectionsForPackage(id)
    const next = available.find(c => c.collectionId === remembered.get(id)) ?? available[0]
    return next && selectCollection(next.collectionId)
  }
  function refresh(preferred = selected?.collectionId): Collection | undefined {
    const previousPackage = selected?.packageId
    // Only keep memories for collections still belonging to that package.
    for (const [packageId, collectionId] of remembered) {
      if (!repertoire.collectionsForPackage(packageId).some(c => c.collectionId === collectionId))
        remembered.delete(packageId)
    }
    if (preferred) {
      const next = selectCollection(preferred)
      if (next) return next // same ID even when moved to another package
    }
    if (previousPackage) {
      const next = selectPackage(previousPackage)
      if (next) return next // prefer the remaining collections in that package
    }
    const first = repertoire.packages()[0]
    selected = undefined
    return first && selectPackage(first.packageId)
  }
  return {
    refresh, selectCollection, selectPackage,
    selected: () => selected,
    packages: () => packageChoices(repertoire),
    collections: () => selected ? collectionChoices(repertoire, selected.packageId) : []
  }
}

type Picker = { field: HTMLElement; select: HTMLSelectElement }
function drawPicker(picker: Picker, entries: readonly Choice[], selected: string | undefined) {
  const options = entries.map(({id, label}) => {
    const option = picker.select.ownerDocument.createElement('option')
    option.value = id
    option.textContent = label
    return option
  })
  picker.select.replaceChildren(...options)
  picker.select.value = selected ?? ''
  picker.field.hidden = entries.length <= 1
  picker.select.disabled = entries.length <= 1
}

// Independent DOM adapter. No listener on history/popstate, and no callback
// on a programmatic refresh. The caller owns library rendering and activation.
export function bindLibraryPickers(repertoire: LibraryRepertoire, packagePicker: Picker,
    collectionPicker: Picker, onSelect: (collectionId: string) => void) {
  const navigation = createLibraryNavigation(repertoire)
  function draw() {
    const selected = navigation.selected()
    drawPicker(packagePicker, navigation.packages(), selected?.packageId)
    drawPicker(collectionPicker, navigation.collections(), selected?.collectionId)
  }
  function userSelect(select: () => Collection | undefined) {
    const old = navigation.selected()?.collectionId
    const next = select()
    draw() // restore valid selection even if a stale/invalid event arrives
    if (next && next.collectionId !== old) onSelect(next.collectionId)
  }
  packagePicker.select.onchange = () => userSelect(() => navigation.selectPackage(packagePicker.select.value))
  collectionPicker.select.onchange = () => userSelect(() => {
    const id = collectionPicker.select.value
    // A user event must belong to the currently displayed package. Global
    // selection from history remains available via selectCollection().
    return navigation.collections().some(c => c.id === id) ? navigation.selectCollection(id) : undefined
  })
  return {
    refresh(preferred?: string) {
      const next = navigation.refresh(preferred)
      draw()
      return next
    },
    selectCollection(id: string) {
      const next = navigation.selectCollection(id)
      draw()
      return next
    },
    selected: navigation.selected
  }
}
