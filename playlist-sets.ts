import type { SongRef } from './collections'
import { readPlaylists, serializePlaylists, type PlaylistDocument } from './playlists.ts'

export type PlaylistSet = { id: string, title: string, songs: SongRef[] }
export type PlaylistV2 = { id: string, title: string, sets: PlaylistSet[] }
export type PlaylistDocumentV2 = { version: 2, playlists: PlaylistV2[] }
export type CompatiblePlaylistDocument = PlaylistDocument | PlaylistDocumentV2
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
const size = (text: string) => {
  if (new TextEncoder().encode(text).length > 512 * 1024) throw Error('Playlist oltre 512 KiB')
}
function fields(value: unknown, keys: string[]): asserts value is Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      Object.keys(value).length !== keys.length || keys.some(k => !Object.hasOwn(value,k)))
    throw Error('Struttura playlist non valida')
}
function identity(value: Record<string, unknown>, ids: Set<string>) {
  if (typeof value.id !== 'string' || !uuid.test(value.id) || ids.has(value.id))
    throw Error('UUID non valido o duplicato')
  ids.add(value.id)
  if (typeof value.title !== 'string' || !value.title.trim() || [...value.title].length > 200)
    throw Error('Titolo non valido')
}
function validateV2(data: unknown): asserts data is PlaylistDocumentV2 {
  fields(data, ['version','playlists'])
  if (data.version !== 2 || !Array.isArray(data.playlists)) throw Error('Versione o elenco non valido')
  const ids = new Set<string>()
  const setIds = new Set<string>()
  for (const list of data.playlists) {
    fields(list, ['id','title','sets'])
    identity(list, ids)
    if (!Array.isArray(list.sets)) throw Error('Set non validi')
    for (const set of list.sets) {
      fields(set, ['id','title','songs'])
      identity(set, setIds)
      if (!Array.isArray(set.songs)) throw Error('Brani non validi')
      for (const ref of set.songs) {
        fields(ref, ['collectionId','songId'])
        for (const key of [ref.collectionId,ref.songId])
          if (typeof key !== 'string' || !/^\\S+$/u.test(key) || [...key].length > 128)
            throw Error('Riferimento non valido')
      }
    }
  }
}
export function readCompatiblePlaylists(text: string): CompatiblePlaylistDocument {
  size(text)
  const data: unknown = JSON.parse(text)
  if (data && typeof data === 'object' && 'version' in data && data.version === 1)
    return readPlaylists(text)
  validateV2(data)
  return data
}
export function serializeCompatiblePlaylists(data: CompatiblePlaylistDocument): string {
  if (data.version === 1) return serializePlaylists(data)
  validateV2(data)
  const text = JSON.stringify(data) + '\n'
  size(text)
  return text
}
// Conversione pura: nessuna scrittura o attivazione implicita.
export function migratePlaylists(data: CompatiblePlaylistDocument, newId = () => crypto.randomUUID()): PlaylistDocumentV2 {
  serializeCompatiblePlaylists(data)
  const result: PlaylistDocumentV2 = data.version === 2 ? structuredClone(data) : {
    version: 2, playlists: data.playlists.map(list => ({
      id: list.id, title: list.title,
      sets: [{id: newId(), title: 'Set 1', songs: structuredClone(list.songs)}]
    }))
  }
  serializeCompatiblePlaylists(result)
  return result
}
// Downgrade esplicito: restituisce anche il backup v2 integrale.
export function preparePlaylistDowngrade(data: PlaylistDocumentV2) {
  const backup = serializeCompatiblePlaylists(data)
  const document: PlaylistDocument = {version: 1, playlists: data.playlists.map(list => ({
    id: list.id, title: list.title, songs: structuredClone(list.sets.flatMap(set => set.songs))
  }))}
  serializePlaylists(document)
  return {backup, document}
}
function edit(data: PlaylistDocumentV2, playlistId: string, action: (list: PlaylistV2) => void) {
  serializeCompatiblePlaylists(data)
  const next = structuredClone(data)
  const list = next.playlists.find(p => p.id === playlistId)
  if (!list) throw Error('Playlist non trovata')
  action(list)
  serializeCompatiblePlaylists(next)
  return next
}
function position(list: PlaylistV2, setId: string) {
  const i = list.sets.findIndex(s => s.id === setId)
  if (i < 0) throw Error('Set non trovato')
  return i
}
export function addSet(data: PlaylistDocumentV2, playlistId: string, title: string, id = crypto.randomUUID()) {
  return edit(data, playlistId, list => { list.sets.push({id,title,songs:[]}) })
}
export function renameSet(data: PlaylistDocumentV2, playlistId: string, setId: string, title: string) {
  return edit(data, playlistId, list => { list.sets[position(list,setId)].title = title })
}
export function removeSet(data: PlaylistDocumentV2, playlistId: string, setId: string, confirmed = false) {
  return edit(data, playlistId, list => {
    const i = position(list,setId)
    if (list.sets[i].songs.length && !confirmed) throw Error('Conferma eliminazione necessaria')
    list.sets.splice(i,1)
  })
}
export function moveSet(data: PlaylistDocumentV2, playlistId: string, setId: string, direction: -1 | 1) {
  return edit(data, playlistId, list => {
    if (direction !== -1 && direction !== 1) throw Error('Direzione non valida')
    const i = position(list,setId), j = i + direction
    if (j >= 0 && j < list.sets.length) [list.sets[i],list.sets[j]] = [list.sets[j],list.sets[i]]
  })
}
export function moveSetSong(data: PlaylistDocumentV2, playlistId: string, setId: string, index: number, direction: -1 | 1) {
  return edit(data, playlistId, list => {
    const i = position(list,setId), songs = list.sets[i].songs, j = index + direction
    if (!Number.isInteger(index) || index < 0 || index >= songs.length || (direction !== -1 && direction !== 1))
      throw Error('Posizione non valida')
    if (j >= 0 && j < songs.length) {
      [songs[index],songs[j]] = [songs[j],songs[index]]
    } else {
      const target = list.sets[i+direction]
      if (!target) return
      const [song] = songs.splice(index,1)
      if (direction === 1) target.songs.unshift(song)
      else target.songs.push(song)
    }
  })
}

export function readCompatiblePlaylistRevision(text: string, sha: string) {
  if (typeof sha !== 'string' || !/^[a-f0-9]{40}$/.test(sha)) throw Error('SHA del file non valido')
  return {document:readCompatiblePlaylists(text),sha}
}
export function prepareCompatiblePlaylistUpdate(draft: CompatiblePlaylistDocument, base: string, current: string) {
  if (typeof base !== 'string' || typeof current !== 'string' || !/^[a-f0-9]{40}$/.test(base) || !/^[a-f0-9]{40}$/.test(current)) throw Error('SHA del file non valido')
  if (base !== current) throw Error('Conflitto di revisione')
  let binary = ''
  for (const byte of new TextEncoder().encode(serializeCompatiblePlaylists(draft))) binary += String.fromCharCode(byte)
  return {branch:'main',sha:base,message:'Aggiorna playlist',content:btoa(binary)}
}
export function createPlaylistV2(title: string, newId = () => crypto.randomUUID()): PlaylistV2 {
  const list = {id:newId(),title,sets:[{id:newId(),title:'Set 1',songs:[]}]}
  serializeCompatiblePlaylists({version:2,playlists:[list]})
  return list
}

export function playlistCache(storage: Pick<Storage,'getItem'|'setItem'>, legacyKey: string) {
  const keys = [legacyKey, legacyKey + ':v2'] as const
  const activeKey = legacyKey + ':active-version'
  function read() {
    const active = storage.getItem(activeKey)
    const order = active === '1' ? [0,1] : [1,0]
    for (const i of order) {
      try {
        const raw = storage.getItem(keys[i])
        if (!raw) continue
        const doc = readCompatiblePlaylists(raw)
        if (doc.version === i+1) return doc
      } catch { /* conserva le copie, prova l'altra versione */ }
    }
  }
  function write(doc: CompatiblePlaylistDocument) {
    storage.setItem(keys[doc.version-1],serializeCompatiblePlaylists(doc))
    storage.setItem(activeKey,String(doc.version))
  }
  function fingerprint() {
    return JSON.stringify([...keys,activeKey].map(key=>storage.getItem(key)))
  }
  return {read,write,fingerprint}
}
