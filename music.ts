import { ChordProParser, ChordLyricsPair, Chord } from 'chordsheetjs'

export type Pair = { chord: string, text: string }
const parser = new ChordProParser()
export const restore = (pairs: Pair[]) => pairs.map(p =>
  (p.chord ? '[' + p.chord + ']' : '') + p.text).join('')

export function parseLine(raw: string) {
  try {
    const pairs = parser.parse(raw).lines.flatMap(line => line.items)
      .filter(item => item instanceof ChordLyricsPair)
      .map(item => ({ chord: item.chords, text: item.lyrics ?? '' }))
    if (restore(pairs) === raw) return { pairs, fallback: false }
  } catch {
    // Conserva anche le righe non conformi, comprese le parentesi aperte.
  }
  const pairs: Pair[] = [{ chord: '', text: '' }]
  let end = 0
  for (const m of raw.matchAll(/\[([^\[\]]+)\]/g)) {
    pairs.at(-1)!.text += raw.slice(end, m.index)
    pairs.push({ chord: m[1], text: '' })
    end = m.index + m[0].length
  }
  pairs.at(-1)!.text += raw.slice(end)
  return { pairs, fallback: true }
}

// D56: semplifica solo le note generate dalla trasposizione.
function simplifyNote(note: string): string {
  switch (note) {
    case 'B#': return 'C'
    case 'E#': return 'F'
    case 'Cb': return 'B'
    case 'Fb': return 'E'
    default: return note
  }
}

// Grammatica limitata alle forme verificate. Lascia intatte quelle dubbie.
export function shift(symbol: string, steps: number) {
  const match = /^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?|[#b]?\d+\+?))?$/.exec(symbol)
  if (!match) return null
  const [, root, suffix, slash] = match
  // Valida tutto il suffisso prima di trasporre. Una sigla incompleta resta letterale.
  const added = /^m?add[#b]?(?:2|4|6|9|11|13)$/
  const standard = /^(?:maj|dim|aug|sus|m|\(no\d+\)|\d|\+)*$/
  if (!added.test(suffix) && !standard.test(suffix)) return null
  if (suffix.indexOf('sus') !== suffix.lastIndexOf('sus')) return null
  if (!steps) return symbol
  const bass = slash && /^[A-G]/.test(slash)
  const chord = Chord.parse(root + (bass ? '/' + slash : ''))
  if (!chord) return null
  const [note, low] = chord.transpose(steps).toString().split('/')
  return simplifyNote(note) + suffix + (slash ? '/' + (low ? simplifyNote(low) : slash) : '')
}

const italian = {C:'Do',D:'Re',E:'Mi',F:'Fa',G:'Sol',A:'La',B:'Si'}
export type Notation = 'INTL' | 'IT'
export function displayChord(symbol:string, steps:number, notation:Notation) {
  const shifted = shift(symbol,steps)
  if (!shifted || notation==='INTL') return shifted
  return shifted.replace(/(^|\/)([A-G])/g,(_,prefix,note:keyof typeof italian)=>prefix+italian[note])
}

const notationKey = 'chords-viewer:notation'
export function defaultNotation():Notation {
  try { return localStorage.getItem(notationKey)==='IT' ? 'IT' : 'INTL' }
  catch { return 'INTL' }
}
export function storeNotation(value:Notation) {
  try { localStorage.setItem(notationKey,value); return true }
  catch { return false }
}
