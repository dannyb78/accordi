import type { SongRef } from './collections'

export type MusicalValues = { transpose: number, scrollPxPerSecond: number }
export type Preference = SongRef & Partial<MusicalValues>
export type PreferencesDocument = { version: 1, preferences: Preference[] }
export const originals = Object.freeze({ transpose: 0, scrollPxPerSecond: 28 })
export const preferencesTarget = Object.freeze({
  repository: 'dannyb78/accordi', branch: 'main', path: 'preferences.json'
})
const encoder = new TextEncoder()
const fields = ['transpose', 'scrollPxPerSecond']
const keys = ['collectionId', 'songId']

function check(value: unknown, message: string): asserts value {
  if (!value) throw Error(message)
}

function object(value: unknown, allowed: string[], at: string): asserts value is Record<string,unknown> {
  check(value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).every(k => allowed.includes(k)), 'Struttura non valida: ' + at)
}

function checkRef(ref: Record<string,unknown>, at: string) {
  check(keys.every(k => Object.hasOwn(ref,k)), 'ID mancanti: ' + at)
  for (const id of [ref.collectionId,ref.songId])
    check(typeof id === 'string' && /^\S+$/u.test(id) && [...id].length <= 128, 'ID non valido: ' + at)
}

function checkValues(values: Partial<MusicalValues>, at: string) {
  const {transpose:t,scrollPxPerSecond:s} = values
  check(Object.hasOwn(values,'transpose') || Object.hasOwn(values,'scrollPxPerSecond'), 'Valori assenti: ' + at)
  if (Object.hasOwn(values,'transpose'))
    check(typeof t === 'number' && Number.isInteger(t) && t >= -12 && t <= 12, 'Trasposizione non valida: ' + at)
  if (Object.hasOwn(values,'scrollPxPerSecond'))
    check(typeof s === 'number' && Number.isInteger(s) && s >= 5 && s <= 90, 'Velocità non valida: ' + at)
}

function checkSize(text: string) {
  check(typeof text === 'string' && encoder.encode(text).length <= 512 * 1024, 'Documento non valido o oltre 512 KiB')
}

function validate(data: unknown): asserts data is PreferencesDocument {
  object(data,['version','preferences'],'documento')
  check(data.version === 1 && Array.isArray(data.preferences),'Versione o elenco non valido')
  const seen = new Set<string>()
  for (const [i,row] of data.preferences.entries()) {
    const at = 'preferences[' + i + ']'
    object(row,[...keys,...fields],at)
    checkRef(row,at)
    checkValues(row,at)
    const key = JSON.stringify([row.collectionId,row.songId])
    check(!seen.has(key),'Coppia duplicata: ' + at)
    seen.add(key)
  }
}

export function readPreferences(text: string): PreferencesDocument {
  checkSize(text)
  let data: unknown
  try { data = JSON.parse(text) } catch { throw Error('JSON preferenze non valido') }
  validate(data)
  return data
}

export function serializePreferences(data: PreferencesDocument) {
  validate(data)
  const text = JSON.stringify(data) + '\n'
  checkSize(text)
  return text
}

const matches = (ref: SongRef) => (row: SongRef) =>
  row.collectionId === ref.collectionId && row.songId === ref.songId

function values(row?: Preference): MusicalValues {
  return { transpose: row?.transpose ?? originals.transpose,
    scrollPxPerSecond: row?.scrollPxPerSecond ?? originals.scrollPxPerSecond }
}

// Il chiamante usa resolveSong sul catalogo installato, come per playlistRows.
export function resolvePreferences(data: PreferencesDocument, ref: SongRef, resolve: (ref: SongRef) => unknown) {
  return resolve(ref) ? values(data.preferences.find(matches(ref))) : undefined
}

export function hasPreferenceChanges(base: MusicalValues, draft: MusicalValues) {
  return base.transpose !== draft.transpose || base.scrollPxPerSecond !== draft.scrollPxPerSecond
}

// Una proprietà omessa conserva il valore precedente. L'originale lo azzera.
export function updatePreference(data: PreferencesDocument, ref: SongRef, patch: Partial<MusicalValues>): PreferencesDocument {
  validate(data)
  object(ref,keys,'riferimento')
  checkRef(ref,'riferimento')
  object(patch,fields,'modifica')
  checkValues(patch,'modifica')
  const preferences = data.preferences.slice()
  const i = preferences.findIndex(matches(ref))
  const next = { ...values(preferences[i]), ...patch }
  const row: Preference = { collectionId: ref.collectionId, songId: ref.songId }
  if (next.transpose !== originals.transpose) row.transpose = next.transpose
  if (next.scrollPxPerSecond !== originals.scrollPxPerSecond) row.scrollPxPerSecond = next.scrollPxPerSecond
  if (hasPreferenceChanges(originals,next)) preferences[i < 0 ? preferences.length : i] = row
  else if (i >= 0) preferences.splice(i,1)
  const result: PreferencesDocument = { version: 1, preferences }
  serializePreferences(result)
  return result
}

export function resetPreference(data: PreferencesDocument, ref: SongRef, field?: keyof MusicalValues) {
  return updatePreference(data,ref,field === undefined ? originals : { [field]: originals[field] })
}

function blobSha(sha: string) {
  check(typeof sha === 'string' && /^[a-f0-9]{40}$/.test(sha),'SHA del file non valido')
  return sha
}

export function readPreferencesRevision(text: string, sha: string) {
  return { document: readPreferences(text), sha: blobSha(sha) }
}

export function preparePreferencesUpdate(draft: PreferencesDocument, baseSha: string, currentSha: string) {
  check(blobSha(baseSha) === blobSha(currentSha),'Conflitto di revisione')
  let binary = ''
  for (const byte of encoder.encode(serializePreferences(draft))) binary += String.fromCharCode(byte)
  return { branch: preferencesTarget.branch, sha: baseSha, message: 'Aggiorna preferenze', content: btoa(binary) }
}
