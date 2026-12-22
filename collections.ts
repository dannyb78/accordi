import type { Song } from './metadata'

export type SongRef = { collectionId: string, songId: string }
export type Collection = {
  collectionId: string
  label: string
  catalog: readonly Song[]
  sources: Readonly<Record<string, string>>
}

export function resolveSong(collections: readonly Collection[], ref: SongRef) {
  const collection = collections.find(c => c.collectionId === ref.collectionId)
  const song = collection?.catalog.find(s => s.id === ref.songId)
  if (!collection || !song || !Object.hasOwn(collection.sources, song.path)) return undefined
  return { song, raw: collection.sources[song.path] }
}
