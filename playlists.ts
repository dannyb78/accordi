import type { SongRef } from './collections'

export type Playlist = { id: string, title: string, songs: SongRef[] }
export type PlaylistDocument = { version: 1, playlists: Playlist[] }
export const playlistTarget = Object.freeze({
  repository: 'dannyb78/accordi', branch: 'main', path: 'playlists.json'
})
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
const limit = 512 * 1024
const encoder = new TextEncoder()

function fields(value: unknown, keys: string[], at: string): asserts value is Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      Object.keys(value).length !== keys.length || keys.some(k => !Object.hasOwn(value,k)))
    throw Error('Struttura non valida: ' + at)
}

function key(value: unknown) {
  return typeof value === 'string' && /^\S+$/u.test(value) && [...value].length <= 128
}

function validate(data: unknown): asserts data is PlaylistDocument {
  fields(data, ['version','playlists'], 'documento')
  if (data.version !== 1 || !Array.isArray(data.playlists)) throw Error('Versione o elenco non valido')
  const ids = new Set<string>()
  for (const [i,list] of data.playlists.entries()) {
    const at = 'playlists[' + i + ']'
    fields(list, ['id','title','songs'], at)
    if (typeof list.id !== 'string' || !uuid.test(list.id) || ids.has(list.id))
      throw Error('UUID non valido o duplicato: ' + at)
    ids.add(list.id)
    if (typeof list.title !== 'string' || !list.title.trim() || [...list.title].length > 200)
      throw Error('Titolo non valido: ' + at)
    if (!Array.isArray(list.songs)) throw Error('Brani non validi: ' + at)
    for (const [j,ref] of list.songs.entries()) {
      const row = at + '.songs[' + j + ']'
      fields(ref, ['collectionId','songId'], row)
      if (!key(ref.collectionId) || !key(ref.songId)) throw Error('Riferimento non valido: ' + row)
    }
  }
}

function checkSize(text: string) {
  if (encoder.encode(text).length > limit) throw Error('Playlist oltre 512 KiB')
}

export function readPlaylists(text: string): PlaylistDocument {
  checkSize(text)
  let data: unknown
  try { data = JSON.parse(text) } catch { throw Error('JSON playlist non valido') }
  validate(data)
  return data
}

export function serializePlaylists(data: PlaylistDocument) {
  validate(data)
  const text = JSON.stringify(data) + '\n'
  checkSize(text)
  return text
}

export function createPlaylist(title: string): Playlist {
  const list = { id: crypto.randomUUID(), title, songs: [] }
  validate({ version: 1, playlists: [list] })
  return list
}

// Conserva anche le posizioni irrisolte e ogni occorrenza ripetuta.
export function playlistRows<T>(list: Playlist, resolve: (ref: SongRef) => T) {
  return list.songs.map((ref, index) => ({ index, ref, resolved: resolve(ref) }))
}

function blobSha(sha: string) {
  if (typeof sha !== 'string' || !/^[a-f0-9]{40}$/.test(sha)) throw Error('SHA del file non valido')
  return sha
}

// Solo per letture remote riuscite. Lo snapshot di build resta privo di SHA.
export function readPlaylistRevision(text: string, sha: string) {
  return { document: readPlaylists(text), sha: blobSha(sha) }
}

// Nessun trasporto. Il PUT deve comunque usare lo SHA iniziale anche dopo il controllo.
export function preparePlaylistUpdate(draft: PlaylistDocument, baseSha: string, currentSha: string) {
  if (blobSha(baseSha) !== blobSha(currentSha)) throw Error('Conflitto di revisione')
  const bytes = encoder.encode(serializePlaylists(draft))
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return { branch: playlistTarget.branch, sha: baseSha, message: 'Aggiorna playlist', content: btoa(binary) }
}
