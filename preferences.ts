import type { SongRef } from './collections'

export type MusicalValues = { transpose: number, scrollPxPerSecond: number }
export type Preference = SongRef & Partial<MusicalValues>
export type PreferencesDocument = { version: 1, preferences: Preference[] }
export const originals = Object.freeze({ transpose: 0, scrollPxPerSecond: 15 })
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
    check(typeof s === 'number' && Number.isInteger(s) && s >= 1 && s <= 90, 'Velocità non valida: ' + at)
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

function values(row?: Preference, inheritedSpeed:number = originals.scrollPxPerSecond): MusicalValues {
  return { transpose: row?.transpose ?? originals.transpose,
    scrollPxPerSecond: row?.scrollPxPerSecond ?? inheritedSpeed }
}

// Il chiamante usa resolveSong sul catalogo installato, come per playlistRows.
export function resolvePreferences(data: PreferencesDocument, ref: SongRef, resolve: (ref: SongRef) => unknown) {
  return resolve(ref) ? values(data.preferences.find(matches(ref))) : undefined
}

export function hasPreferenceChanges(base: MusicalValues, draft: MusicalValues) {
  return base.transpose !== draft.transpose || base.scrollPxPerSecond !== draft.scrollPxPerSecond
}

// A stored 15 is distinct from inheriting today's default.
export type ReaderValues = MusicalValues & { explicitSpeed: boolean }
export function readerValues(data: PreferencesDocument | undefined, ref: SongRef, resolve: (ref: SongRef) => unknown, inheritedSpeed = defaultSpeed()): ReaderValues {
  const row = data && resolve(ref) ? data.preferences.find(matches(ref)) : undefined
  return {...values(row,inheritedSpeed), explicitSpeed:row?.scrollPxPerSecond !== undefined}
}

export function updatePreference(data: PreferencesDocument, ref: SongRef, patch: Partial<MusicalValues>): PreferencesDocument {
  validate(data)
  object(ref,keys,'riferimento')
  checkRef(ref,'riferimento')
  object(patch,fields,'modifica')
  checkValues(patch,'modifica')
  const row: Preference = {...ref,...data.preferences.find(matches(ref)),...patch}
  if (row.transpose === originals.transpose) delete row.transpose
  return replaceRow(data,ref,row)
}

function replaceRow(data: PreferencesDocument, ref: SongRef, row: Preference) {
  const preferences = data.preferences.slice()
  const i = preferences.findIndex(matches(ref))
  if (row.transpose !== undefined || row.scrollPxPerSecond !== undefined)
    preferences[i < 0 ? preferences.length : i] = row
  else if (i >= 0) preferences.splice(i,1)
  const result: PreferencesDocument = {version:1,preferences}
  serializePreferences(result)
  return result
}

export function resetPreference(data: PreferencesDocument, ref: SongRef, field?: keyof MusicalValues) {
  validate(data)
  object(ref,keys,'riferimento')
  checkRef(ref,'riferimento')
  const row: Preference = {...ref,...data.preferences.find(matches(ref))}
  if (!field || field==='transpose') delete row.transpose
  if (!field || field==='scrollPxPerSecond') delete row.scrollPxPerSecond
  return replaceRow(data,ref,row)
}

export function saveReaderValues(data: PreferencesDocument, ref: SongRef, draft: ReaderValues) {
  const {transpose,scrollPxPerSecond,explicitSpeed} = draft
  return explicitSpeed ? updatePreference(data,ref,{transpose,scrollPxPerSecond})
    : updatePreference(resetPreference(data,ref,'scrollPxPerSecond'),ref,{transpose})
}

// The slider uses 100 equal intervals. Its midpoint represents 10 px/s.
export const speedAt = (position:number) => position <= 50 ? 1 + Math.round(position * 9 / 50) : position - 40
const defaultSpeedKey = 'chords-viewer:default-speed'
function validDefaultSpeed(value:number) {
  return Number.isInteger(value) && value>=1 && value<=60
}
export function defaultSpeed():number {
  try {
    const value = Number(localStorage.getItem(defaultSpeedKey))
    return validDefaultSpeed(value) ? value : originals.scrollPxPerSecond
  } catch { return originals.scrollPxPerSecond }
}
export function storeDefaultSpeed(value:number):boolean {
  if (!validDefaultSpeed(value)) return false
  try { localStorage.setItem(defaultSpeedKey,String(value)); return true }
  catch { return false }
}
export const positionAt = (speed:number) => speed <= 10 ? Math.round((speed-1)*50/9) : Math.min(100,speed+40)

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
