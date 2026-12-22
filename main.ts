/// <reference types="vite/client" />
import { readTitle } from './metadata'
import './style.css'
import { parseLine, shift } from './music'
import { setupWakeLock } from './wake'
import type { Song } from './metadata'

declare const SONG_CATALOG: readonly Song[]
declare const SONG_CRDS: Readonly<Record<string,string>>
const sources = SONG_CRDS
const byId = new Map(SONG_CATALOG.map(song => [song.id, song]))
const catalog = document.querySelector<HTMLElement>('#catalog')!
const query = document.querySelector<HTMLInputElement>('#query')!
const clear = document.querySelector<HTMLButtonElement>('#clear')!
const results = document.querySelector('#results')!
const count = document.querySelector('#count')!
const header = document.querySelector('header')!
const reader = document.querySelector('main')!
const back = document.querySelector('#back')!
const wake = document.querySelector<HTMLButtonElement>('#wake')!
setupWakeLock(wake,document.querySelector<HTMLElement>('#wakeState')!)
let current: Song | undefined
let listPosition = 0

const article = document.querySelector('article')!
const play = document.querySelector('#play')!
const speed = document.querySelector<HTMLInputElement>('input[type=range]')!
const reset = document.querySelector('#reset')!
let steps = 0
let frame = 0

function stop(){
  cancelAnimationFrame(frame)
  frame = 0
  play.textContent = 'Avvia'
}

play.addEventListener('click', () => {
  if (frame) return stop()
  let last = performance.now(), fraction = 0
  function move(now:number){
    fraction += Math.max(0, Math.min(now-last,100)) * speed.valueAsNumber / 1000
    last = now
    window.scrollBy(0, Math.floor(fraction))
    fraction %= 1
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 1) return stop()
    frame = requestAnimationFrame(move)
  }
  play.textContent = 'Pausa'
  frame = requestAnimationFrame(move)
})
document.addEventListener('visibilitychange',stop)

function span(parent:HTMLElement, name:string){
  const node = document.createElement('span')
  node.className = name
  parent.append(node)
  return node
}

function render(){
  if (!current) return
  const raw = sources[current.path]
  article.replaceChildren()
  let chorus = false, title = current.title
  const warnings = new Set<string>()
  raw.split(/\r\n?|\n/).forEach((source, index) => {
    if (source.startsWith('#')) return
    const heading = readTitle(source)
    if (heading) {
      if (heading.incomplete) warnings.add('titolo incompleto, riga ' + (index+1))
      if (!heading.rest) return
      source = heading.rest
    }
    if (/^\{(end_of_verse|eov|start_of_verse|sov|verse: *|start_of_verse: *label="")\}\s*$/i.test(source)) return
    const row = span(article,'line' + (chorus ? ' chorus' : ''))
    if (/^\{(soc|eoc)\}\s*$/i.test(source)) {
      chorus = source.trim().toLowerCase() === '{soc}'
      row.remove()
      return
    }
    if (/[\[{]/.test(source.replace(/\[[^\]]*\]|\{[^}]*\}/g,'')))
      warnings.add('riga incompleta ' + (index+1))
    let word:HTMLElement | undefined
    for (const segment of source.split(/(\{[^}]*\})/)) {
      if (!segment) continue
      if (/^\{.*\}$/.test(segment)) {
        const tag = segment.slice(1,-1)
        const verse = tag.match(/^(verse|start_of_verse|sov)\s*:\s*(.*)$/i)
        const label = verse ? verse[2].replace(/^label\s*=\s*"([^"]*)"$/i,'$1') :
          tag.replace(/^(comment|c):/i,'')
        if (label) span(row,'note').textContent = label
        word = undefined
        continue
      }
      for (const {chord,text} of parseLine(segment).pairs) {
        const chunks = text.match(/\s+|\S+/g) || ['']
        chunks.forEach((chunk,i) => {
          word ??= span(row,'word')
          const part = span(word,'part')
          if (!i && chord) {
            const b = document.createElement('b')
            const result = shift(chord, steps)
            if (!result) warnings.add(chord)
            b.textContent = result ?? chord
            part.append(b)
          }
          const lyric = document.createElement('i')
          lyric.textContent = chunk
          part.append(lyric)
          if (/\s$/.test(chunk)) word = undefined
        })
      }
    }
  })
  document.querySelector('h1')!.textContent = title
  document.querySelector('aside')!.textContent = warnings.size ?
    'Da verificare (invariati) · ' + [...warnings].join(', ') : ''
  reset.textContent = (steps>0?'+':'') + steps
  reset.setAttribute('aria-label', steps + ' semitoni. Ripristina originale')
}
document.querySelector('#up')!.addEventListener('click',()=>{steps=Math.min(12,steps+1);render()})
document.querySelector('#down')!.addEventListener('click',()=>{steps=Math.max(-12,steps-1);render()})
reset.addEventListener('click',()=>{steps=0;render()})

function normalize(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
}

const entries = [...byId.values()].sort((a,b) =>
  a.title.localeCompare(b.title,'it',{sensitivity:'base',numeric:true}))
const titles = new Map<string,number>()
for (const song of entries) {
  const title = normalize(song.title)
  titles.set(title,(titles.get(title) ?? 0)+1)
}

const rows = entries.map(song => {
  const button = document.createElement('button')
  button.value = song.id
  const file = song.path.split('/').pop()!
  const origin = titles.get(normalize(song.title))! > 1 ? song.path : file
  span(button,'name').textContent = song.title
  span(button,'detail').textContent = [song.artist,origin].filter(Boolean).join(' · ')
  results.append(button)
  return {button, fields: [song.title,file,song.artist ?? ''].map(normalize)}
})

function filter(){
  const term = normalize(query.value.trim())
  let visible = 0
  for (const {button,fields} of rows) {
    button.hidden = !fields.some(field => field.includes(term))
    if (!button.hidden) visible++
  }
  clear.disabled = !query.value
  count.textContent = !rows.length ? 'Catalogo vuoto' :
    !visible ? 'Nessun risultato. Prova un altro termine o azzera il filtro.' :
    term ? visible + ' di ' + rows.length : rows.length + (rows.length === 1 ? ' brano' : ' brani')
  scrollTo(0,0)
}

const web = location.protocol === 'https:' || location.protocol === 'http:'
if (web) history.scrollRestoration = 'manual'

function openSong(id: string, fromHistory = false) {
  const song = byId.get(id)
  if (!song || !Object.hasOwn(sources,song.path)) {
    count.textContent = 'Brano non disponibile. Riferimento mancante: ' + id
    return
  }
  if (web && !fromHistory) {
    try {
      history.pushState({chordsViewerSong: id}, '')
    } catch {
      // Il comando Catalogo resta disponibile anche senza cronologia.
    }
  }
  listPosition = scrollY
  stop()
  steps = 0
  current = song
  document.querySelector('#readerTop')!.append(wake)
  catalog.hidden = true
  header.hidden = reader.hidden = false
  reader.querySelector('small')!.textContent = [song.artist,song.key].filter(Boolean).join(' · ') || 'CHORDS VIEWER'
  render()
  scrollTo(0,0)
  reader.querySelector('h1')!.focus({preventScroll:true})
}

results.addEventListener('click', event => {
  const button = (event.target as Element).closest('button')
  if (button) openSong(button.value)
})
function showCatalog() {
  stop()
  header.hidden = reader.hidden = true
  document.querySelector('#catalogTop')!.append(wake)
  catalog.hidden = false
  scrollTo(0,listPosition)
  rows.find(row=>row.button.value===current?.id)?.button.focus({preventScroll:true})
}

let returning = false
back.addEventListener('click',()=>{
  if (returning) return
  if (web && current && history.state?.chordsViewerSong === current.id) {
    returning = true
    history.back()
  } else showCatalog()
})

function restoreView() {
  returning = false
  const id = history.state?.chordsViewerSong
  if (typeof id === 'string' && byId.has(id)) openSong(id,true)
  else if (!reader.hidden) showCatalog()
}

query.oninput = filter
clear.onclick = () => { query.value = ''; filter(); query.focus() }
filter()
if (web) {
  window.addEventListener('popstate',restoreView)
  restoreView()
}
