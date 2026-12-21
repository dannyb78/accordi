export type Song = {
  id: string
  path: string
  title: string
  artist?: string
  key?: string
}

export function readTitle(line: string) {
  const match = line.match(/^\s*\{(?:title|t)\s*:([^{}]*)(?:(\})\s*(.*))?$/i)
  if (match) return { text: match[1].trim(), incomplete: !match[2], rest: match[3] || '' }
}

export function metadata(path: string, raw: string) {
  let title = path.split('/').pop()!.slice(0, -4)
  const optional: Pick<Song, 'artist' | 'key'> = {}
  for (const line of raw.split(/\r\n?|\n/)) {
    title = readTitle(line)?.text || title
    const tag = line.match(/^\s*\{(artist|key)\s*:([^{}]+)\}\s*$/i)
    if (tag && tag[2].trim()) {
      if (tag[1].toLowerCase() === 'artist') optional.artist = tag[2].trim()
      else optional.key = tag[2].trim()
    }
  }
  return { path, title, ...optional }
}
