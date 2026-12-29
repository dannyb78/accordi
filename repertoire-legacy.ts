import type { RepertoirePackage } from './repertoire-v2.ts'

export type LegacyPackage = RepertoirePackage & Readonly<{ collectionIds: readonly string[] }>

// Official legacy mapping. No identity derives from a label or a physical path.
// Additions require a deliberate contract change; fixture mappings are injected
// into the isolated adapter, never added to this production table.
export const LEGACY_PACKAGES: readonly LegacyPackage[] = Object.freeze([
  Object.freeze({
    packageId: 'e1e5c56e-8d4a-4659-bce3-55fc64b788ea',
    label: 'Coro Palazzaccio',
    collectionIds: Object.freeze(['e30de93f-54af-498e-9038-b7e550426937'])
  })
])
