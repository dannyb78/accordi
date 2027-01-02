/// <reference types="vite/client" />
import {originals,readPreferences,readerValues,hasPreferenceChanges,positionAt,speedAt,defaultSpeed,type ReaderValues} from './preferences'
declare const PREFERENCE_SNAPSHOT:string
const preferenceSnapshot = typeof PREFERENCE_SNAPSHOT==='string' ? readPreferences(PREFERENCE_SNAPSHOT) : undefined
import {setupLists, type Place, type AppRelease} from './playlist-ui'
declare const PLAYLIST_SNAPSHOT:string, PLAYLIST_SIMULATION:boolean, PLAYLIST_ADMIN:boolean, LIVE_SHARED_DATA:boolean
import { renderCrd } from './reader-render'
import { setupCrdEditor } from './editor-ui'
import { setupCrdImport } from './import-ui'
import './style.css'
import { parseLine, displayChord, defaultNotation } from './music'
import { setupWakeLock } from './wake'
import { type Collection, type SongRef } from './collections.js'

import { createRepertoireLoader, createPersistentRepertoireLoader } from './repertoire-loader.ts'

import { setupRepertoireSession } from './repertoire-session.ts'

import { createPersistentPackageRepertoireLoader, setupPackageRepertoireSession } from './repertoire-session-v2.ts'
import { bindLibraryPickers, collectionDisplayName } from './repertoire-navigation.ts'
import type { SupportedManifest } from './repertoire-v2.ts'

declare const PACKAGE_REPERTOIRE: boolean
declare const REPERTOIRE_INITIAL_TEXT: string
declare const REPERTOIRE_INITIAL_MANIFEST: SupportedManifest
declare const REPERTOIRE_BASE_URL: string
declare const SONG_COLLECTIONS: readonly Collection[]
declare const PERSISTENT_REPERTOIRE: boolean
declare const APP_RELEASE: string
const appRelease: AppRelease = (() => {
  try {
    const value = JSON.parse(APP_RELEASE)
    return value && typeof value === 'object' ? value as AppRelease : {}
  } catch { return {} }
})()
type AppLoader = ReturnType<typeof createRepertoireLoader> | Awaited<ReturnType<typeof createPersistentPackageRepertoireLoader>>
function startApplication(repertoire: AppLoader, remoteBase?: string) {
const picker = document.querySelector<HTMLSelectElement>('#collection')!
const collectionField = document.querySelector<HTMLElement>('#collectionPicker')!
const hierarchy = 'packages' in repertoire ? bindLibraryPickers(repertoire,
  {field:document.querySelector<HTMLElement>('#packagePicker')!, select:document.querySelector<HTMLSelectElement>('#package')!},
  {field:collectionField, select:picker}, selectCollection) : undefined
function collectionLabel(id: string) {
  return 'packages' in repertoire ? collectionDisplayName(repertoire,id) : views.get(id)?.collection.label
}
type CollectionView = {collection:Collection,filter:string,position:number}
const views = new Map<string,CollectionView>()
function rebuildViews(preferred?:string) {
  const previous = new Map(views)
  const collections = repertoire.collections()
  views.clear()
  if (!hierarchy) picker.replaceChildren()
  for (const collection of collections) {
    const old = previous.get(collection.collectionId)
    views.set(collection.collectionId,{collection,filter:old?.filter ?? '',position:old?.position ?? 0})
    if (!hierarchy) picker.add(new Option(collection.label,collection.collectionId))
  }
  if (hierarchy) preferred = hierarchy.refresh(preferred)?.collectionId
  else collectionField.hidden = collections.length <= 1
  const selected = views.get(preferred ?? '') ?? views.get(collections[0].collectionId)!
  if (!hierarchy) picker.value = selected.collection.collectionId
  return selected
}
let view = rebuildViews()
const catalog = document.querySelector<HTMLElement>('#catalog')!
const query = document.querySelector<HTMLInputElement>('#query')!
const clear = document.querySelector<HTMLButtonElement>('#clear')!
const results = document.querySelector('#results')!
const count = document.querySelector('#count')!
const header = document.querySelector('header')!
const reader = document.querySelector('main')!
const back = document.querySelector<HTMLButtonElement>('#back')!
const wake = document.querySelector<HTMLButtonElement>('#wake')!
setupWakeLock(wake,document.querySelector<HTMLElement>('#wakeState')!)
let current: SongRef | undefined
let crdEditor: ReturnType<typeof setupCrdEditor> | undefined
let crdImport: ReturnType<typeof setupCrdImport> | undefined
let repertoireSession: ReturnType<typeof setupRepertoireSession> | undefined
let drawRepertoireStatus: (() => void) | undefined

const article = document.querySelector('article')!
const songHeading = document.querySelector<HTMLHeadingElement>('h1')!
const fontDown = document.querySelector<HTMLButtonElement>('#fontDown')!
const fontUp = document.querySelector<HTMLButtonElement>('#fontUp')!
const FONT_SESSION_KEY = 'chords-viewer:font-scale'
const FONT_MIN = 7
const FONT_MAX = 15
function readFontScale() {
  try {
    const value = Number(sessionStorage.getItem(FONT_SESSION_KEY))
    return Number.isInteger(value) && value >= FONT_MIN && value <= FONT_MAX ? value : 10
  } catch { return 10 }
}
let fontScale = readFontScale()
function updateFontScale() {
  const scale = fontScale / 10
  article.style.fontSize = scale + 'em'
  songHeading.style.fontSize = `clamp(${28 * scale}px, ${4 * scale}vw, ${40 * scale}px)`
  fontDown.disabled = fontScale <= FONT_MIN
  fontUp.disabled = fontScale >= FONT_MAX
  fontDown.setAttribute('aria-disabled',String(fontDown.disabled))
  fontUp.setAttribute('aria-disabled',String(fontUp.disabled))
}
fontDown.addEventListener('click', () => {
  if (fontScale <= FONT_MIN) return
  fontScale--
  try { sessionStorage.setItem(FONT_SESSION_KEY,String(fontScale)) } catch { /* Stato temporaneo anche senza storage. */ }
  updateFontScale()
})
fontUp.addEventListener('click', () => {
  if (fontScale >= FONT_MAX) return
  fontScale++
  try { sessionStorage.setItem(FONT_SESSION_KEY,String(fontScale)) } catch { /* Stato temporaneo anche senza storage. */ }
  updateFontScale()
})
updateFontScale()
const chordToggle = document.querySelector<HTMLButtonElement>('#toggleChords')!
const noteIcon = document.querySelector<SVGElement>('#chordIconNote')!
const microphoneIcon = document.querySelector<SVGElement>('#chordIconMicrophone')!
const CHORDS_SESSION_KEY = 'chords-viewer:show-chords'
function readChordsVisibility() {
  try { return sessionStorage.getItem(CHORDS_SESSION_KEY) !== 'hidden' }
  catch { return true }
}
let chordsVisible = readChordsVisibility()
function updateChordVisibility() {
  document.body.classList.toggle('sing-mode', !chordsVisible)
  article.classList.toggle('chords-hidden', !chordsVisible)
  noteIcon.toggleAttribute('hidden', !chordsVisible)
  microphoneIcon.toggleAttribute('hidden', chordsVisible)
  chordToggle.setAttribute('aria-pressed', String(!chordsVisible))
  chordToggle.title = chordsVisible ? 'Nascondi accordi' : 'Mostra accordi'
}
chordToggle.addEventListener('click', () => {
  chordsVisible = !chordsVisible
  try { sessionStorage.setItem(CHORDS_SESSION_KEY, chordsVisible ? 'visible' : 'hidden') }
  catch { /* La funzione resta disponibile anche se lo storage è bloccato. */ }
  updateChordVisibility()
  if (!chordsVisible) stop()
})
updateChordVisibility()
const play = document.querySelector<HTMLButtonElement>('#play')!
const speed = document.querySelector<HTMLInputElement>('#readerSpeed')!
const reset = document.querySelector('#reset')!
let steps = 0
const notationButton = document.querySelector<HTMLButtonElement>('#notation')!
let notation = defaultNotation()
function showNotation() {
  notationButton.dataset.notation = notation
  const label = notation==='IT' ? 'Notazione italiana (Do). Passa a internazionale (C)' : 'Notazione internazionale (C). Passa a italiana (Do)'
  notationButton.setAttribute('aria-label',label)
  notationButton.title = label
}
showNotation()
notationButton.onclick = () => {
  // Use the first visible line as anchor if longer Italian names reflow text.
  const top = header.getBoundingClientRect().bottom
  const lines = [...article.querySelectorAll<HTMLElement>('.line')]
  const index = lines.findIndex(line=>line.getBoundingClientRect().bottom>top)
  const before = lines[index]?.getBoundingClientRect().top
  const y = scrollY
  notation = notation==='IT' ? 'INTL' : 'IT'
  showNotation()
  render()
  const after = article.querySelectorAll('.line')[index]?.getBoundingClientRect().top
  if (before!==undefined && after!==undefined) scrollTo(0,y+after-before)
}

let readerDefaultSpeed = defaultSpeed()
let physicalSpeed:number = readerDefaultSpeed
let explicitSpeed = false
let frame:number | undefined
function setPlayState(state:'stopped'|'waiting'|'playing', seconds=0) {
  const active = state!=='stopped'
  play.textContent = state==='waiting' ? String(seconds) : active ? 'Pausa' : 'Avvia'
  play.setAttribute('aria-label',state==='waiting' ? 'Annulla avvio fra '+seconds+' s' : play.textContent)
  play.setAttribute('aria-pressed',String(active))
  play.dataset.active = String(active)
  play.dataset.state = state
}
function stop(){
  if (frame!==undefined) cancelAnimationFrame(frame)
  frame = undefined
  setPlayState('stopped')
}
stop()
play.addEventListener('click', () => {
  if (frame!==undefined) return stop()
  if (!current || !chordsVisible || document.hidden) return
  const deadline = performance.now()+5000
  let last = deadline, fraction = 0, remaining = 5
  function move(now:number){
    if (document.hidden || !current || !chordsVisible) return stop()
    if (now < deadline) {
      const seconds = Math.min(5,Math.ceil((deadline-now)/1000))
      if (seconds!==remaining) { remaining=seconds; setPlayState('waiting',seconds) }
    } else {
      if (remaining) { remaining=0; setPlayState('playing') }
      fraction += Math.max(0, Math.min(now-last,100)) * physicalSpeed / 1000
      last = now
      if (fraction>=1) window.scrollBy(0,Math.floor(fraction))
      fraction %= 1
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 1) return stop()
    }
    frame = requestAnimationFrame(move)
  }
  setPlayState('waiting',remaining)
  frame = requestAnimationFrame(move)
})
document.addEventListener('visibilitychange',()=>{ if (document.hidden) stop() })
window.addEventListener('pagehide',stop)

function span(parent:HTMLElement, name:string){
  const node = document.createElement('span')
  node.className = name
  parent.append(node)
  return node
}

function render(){
  if(!current)return
  const resolved=crdEditor?.get(current,repertoire.resolve(current)) ?? repertoire.resolve(current)
  if(!resolved)return
  const {song,raw}=resolved
  const overlayNotice=document.querySelector<HTMLElement>('#crdOverlayStatus')
  if(overlayNotice)overlayNotice.hidden=!crdEditor?.hasOverlay(current)
  const output=renderCrd(article,song,raw,steps,notation,chordsVisible)
  songHeading.textContent=output.title
  document.querySelector('aside')!.textContent=output.warnings.length ?
    'Da verificare (invariati) · '+output.warnings.join(', ') : ''
  const caption=[...new Set([collectionLabel(current.collectionId),song.artist,song.key]
    .filter((value):value is string=>!!value))].join(' · ')
  const label=reader.querySelector('small')!
  label.textContent=caption;label.hidden=!caption
  refreshTools()
  reset.textContent=(steps>0?'+':'')+steps
  reset.setAttribute('aria-label',steps+' semitoni. Ripristina originale')
}
document.querySelector('#up')!.addEventListener('click',()=>{notice='';steps=Math.min(12,steps+1);render()})
document.querySelector('#down')!.addEventListener('click',()=>{notice='';steps=Math.max(-12,steps-1);render()})
reset.addEventListener('click',()=>{notice='';steps=originals.transpose;render()})

const bar = document.querySelector<HTMLElement>('#preferenceBar')!
const feedback = document.querySelector('#feedback')!
const saveMusic = document.querySelector<HTMLButtonElement>('#saveMusic')!
const speedReset = document.querySelector<HTMLButtonElement>('#speedReset')!
const original = document.querySelector<HTMLButtonElement>('#original')!
const inherited = ():ReaderValues => ({...originals,scrollPxPerSecond:readerDefaultSpeed,explicitSpeed:false})
let base = inherited()
function changedValues(a:ReaderValues,b:ReaderValues) {
  return a.explicitSpeed!==b.explicitSpeed || hasPreferenceChanges(a,b)
}
let notice = '', saving = false
let opening = 0

function shared(ref:SongRef) {
  const data = lists?.preferences() ?? preferenceSnapshot
  return readerValues(data,ref,repertoire.resolve,readerDefaultSpeed)
}
function values() {
  return {transpose:steps,scrollPxPerSecond:physicalSpeed,explicitSpeed}
}
function refreshTools() {
  if (!current || !preferenceSnapshot) return
  const admin = !!lists?.active()
  const editorButton=document.querySelector<HTMLButtonElement>('#editCrd')
  if(editorButton)editorButton.hidden=!lists?.editorAllowed() || !chordsVisible || !repertoire.resolve(current)
  const changed = changedValues(base,values())
  saveMusic.hidden = !admin
  saveMusic.disabled = saving || !changed || !lists?.ready()
  original.hidden = !admin
  original.disabled = !changedValues(inherited(),values())
  bar.hidden = !admin && !changed && !notice
  feedback.textContent = saving ? 'Salvataggio…' : notice ||
    (admin && !lists?.ready() ? 'Verifica la sessione' : changed ? (admin ? 'Modifiche locali' : 'Modifiche temporanee') : 'Condivise')
}
function setSpeed(value:number, explicit:boolean) {
  physicalSpeed = value
  explicitSpeed = explicit
  speed.valueAsNumber = positionAt(value)
  speed.setAttribute('aria-valuetext',value+' px/s'+(value>60?' (valore storico)':''))
  speedReset.textContent = String(value)
  speedReset.title = 'Ripristina velocità predefinita ('+readerDefaultSpeed+' px/s)'
  speedReset.setAttribute('aria-label',value+' px/s. '+speedReset.title)
}
function applyValues(next:ReaderValues) {
  steps = next.transpose
  setSpeed(next.scrollPxPerSecond,next.explicitSpeed)
}
function changeSpeed(value:number, explicit=true) {
  setSpeed(value,explicit)
  notice=''
  refreshTools()
}
speed.oninput = ()=>changeSpeed(speedAt(speed.valueAsNumber))
speed.onkeydown = event=>{
  const delta = ['ArrowUp','ArrowRight'].includes(event.key) ? 1 :
    ['ArrowDown','ArrowLeft'].includes(event.key) ? -1 : 0
  if (!delta && event.key!=='End' && event.key!=='Home') return
  event.preventDefault()
  changeSpeed(event.key==='End'?60:event.key==='Home'?1:Math.max(1,Math.min(60,physicalSpeed+delta)))
}
// A historical value and 60 share the right endpoint. A deliberate click
// there can select 60 even if the native range did not emit input.
speed.onclick = event=>{
  if (event.detail && (!explicitSpeed || physicalSpeed>60)) changeSpeed(speedAt(speed.valueAsNumber))
}
speedReset.onclick = ()=>changeSpeed(readerDefaultSpeed,false)
setSpeed(physicalSpeed,false)
original.onclick = ()=>{applyValues(inherited());notice='';render()}
saveMusic.onclick = async()=>{
  if (!lists?.active() || !current || saving || saveMusic.disabled) return
  const ref = current, attempt = opening, draft = values()
  saving = true
  notice = ''
  refreshTools()
  try {
    await lists.saveMusic(ref,draft)
    if (attempt===opening) {
      base = draft
      notice = changedValues(draft,values()) ? '' :
        lists.simulation ? 'Salvato in memoria' : 'Salvato su GitHub'
    } else if (current) {
      // Un nuovo passaggio sullo stesso brano può già avere una propria bozza.
      const untouched = !changedValues(base,values())
      base = shared(current)
      if (untouched) {
        applyValues(base)
        render()
      }
    }
  } catch(e) {
    if (attempt===opening) {
      notice = e instanceof Error ? e.message : 'Salvataggio non confermato'
      if (notice.includes('Conflitto')) notice += '. Rientra come amministratore e confronta i valori.'
    }
  } finally {
    saving = false
    refreshTools()
    if (!catalog.hidden) void repertoireSession?.check()
  }
}

function normalize(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
}

function buildRows(collection: Collection) {
  results.replaceChildren()
  const entries = [...collection.catalog].sort((a,b) =>
    a.title.localeCompare(b.title,'it',{sensitivity:'base',numeric:true}))
  const titles = new Map<string,number>()
  for (const song of entries) {
    const title = normalize(song.title)
    titles.set(title,(titles.get(title) ?? 0)+1)
  }

  return entries.map(song => {
    const button = document.createElement('button')
    button.value = song.id
    button.dataset.collection = collection.collectionId
    const file = song.path.split('/').pop()!
    const origin = titles.get(normalize(song.title))! > 1 ? song.path : file
    span(button,'name').textContent = song.title
    span(button,'detail').textContent = [song.artist,origin].filter(Boolean).join(' · ')
    results.append(button)
    return {button, fields: [song.title,file,song.artist ?? ''].map(normalize)}
  })
}
let rows = buildRows(view.collection)

function filter(){
  view.filter = query.value
  const term = normalize(query.value.trim())
  let visible = 0
  for (const {button,fields} of rows) {
    button.hidden = !fields.some(field => field.includes(term))
    if (!button.hidden) visible++
  }
  clear.disabled = !query.value
  count.textContent = !rows.length ? 'Raccolta vuota' :
    !visible ? 'Nessun risultato. Prova un altro termine o azzera il filtro.' :
    term ? visible + ' di ' + rows.length : rows.length + (rows.length === 1 ? ' brano' : ' brani')
  scrollTo(0,0)
}

const web = location.protocol === 'https:' || location.protocol === 'http:'
if (web) history.scrollRestoration = 'manual'

function selectCollection(collectionId: string) {
  const next = views.get(collectionId)
  if (!next) return
  if (!catalog.hidden) view.position = scrollY
  view = next
  if (!hierarchy) picker.value = collectionId
  else if (hierarchy.selected()?.collectionId !== collectionId) hierarchy.selectCollection(collectionId)
  rows = buildRows(view.collection)
  query.value = view.filter
  filter()
  scrollTo(0,view.position)
}

let locationInLists:Place|undefined
const lists = typeof PLAYLIST_SNAPSHOT === 'string' ? setupLists({collections:repertoire.collections, resolve:repertoire.resolve, collectionLabel},PLAYLIST_SNAPSHOT,
  typeof PLAYLIST_SIMULATION !== 'undefined' && PLAYLIST_SIMULATION,
  typeof PLAYLIST_ADMIN !== 'undefined' && PLAYLIST_ADMIN,visit,leaveLists,()=>{
    if (!catalog.hidden) return
    if (current && !locationInLists) return returnFromSong()
    if (web) {
      try { history.pushState(null,'') } catch { /* Navigazione locale */ }
    }
    showCatalog()
  },preferenceSnapshot,()=>{
    if (current && !saving) {
      const latest = shared(current)
      const unchanged = !changedValues(base,values())
      base = latest
      if (unchanged) {
        applyValues(latest)
        render()
      }
    }
    refreshTools()
    crdEditor?.refresh()
    crdImport?.refresh()
    if (!catalog.hidden) void repertoireSession?.check()
  },typeof LIVE_SHARED_DATA !== 'undefined' && LIVE_SHARED_DATA,appRelease,
    remoteBase ? renderRepertoireSettings : undefined) : undefined

// D73: editor esclusivamente amministrativo; il brano originale resta nello snapshot.
if(lists && typeof PLAYLIST_ADMIN!=='undefined' && PLAYLIST_ADMIN && typeof LIVE_SHARED_DATA!=='undefined' && LIVE_SHARED_DATA){
  crdImport=setupCrdImport({
    anchor:collectionField.parentElement!,repertoire,selected:()=>view.collection.collectionId,
    displayCollection:collectionLabel,
    allowed:lists.editorAllowed,reauthenticate:lists.reauthenticateCrd,notation:()=>notation,
    inLibrary:()=>!catalog.hidden,
    request:(endpoint,body)=>body===undefined?lists.requestCrd(endpoint):lists.requestImport(endpoint,body)
  })
  collectionField.after(document.querySelector('#importCrd')!)
  crdEditor=setupCrdEditor({
    repertoire,request:lists.requestCrd,allowed:lists.editorAllowed,reauthenticate:lists.reauthenticateCrd,notation:()=>notation,
    onSaved:()=>render()
  })
  const overlayNotice=document.createElement('p')
  overlayNotice.id='crdOverlayStatus';overlayNotice.hidden=true;overlayNotice.setAttribute('role','status')
  overlayNotice.textContent='Sorgente GitHub verificata · distribuzione del repertorio in attesa'
  reader.querySelector('article')!.before(overlayNotice)
  const modify=document.createElement('button')
  modify.id='editCrd';modify.type='button';modify.textContent='Modifica'
  modify.hidden=true
  bar.append(modify)
  modify.onclick=()=>{
    if(!current||!chordsVisible||!lists.editorAllowed())return
    const resolved=crdEditor?.get(current,repertoire.resolve(current))
    if(resolved) {stop();crdEditor?.open(current,resolved)}
  }
  chordToggle.addEventListener('click',refreshTools)
  window.addEventListener('online',refreshTools)
  window.addEventListener('offline',refreshTools)
  refreshTools()
}
// La demo senza menu mantiene il comando nella barra della vista corrente.
const statusIndicators = document.querySelector<HTMLElement>('#statusIndicators')!
if (location.protocol === 'file:') {
  const connectionState = document.querySelector<HTMLElement>('#connectionState')!
  connectionState.dataset.state = 'offline-ready'
  connectionState.setAttribute('aria-label','Offline: repertorio locale disponibile')
  connectionState.title = 'Offline: repertorio locale disponibile'
  document.querySelector('#connectionSync')?.setAttribute('hidden','')
  document.querySelector('#connectionOnline')?.setAttribute('hidden','')
  document.querySelector('#connectionUnavailable')?.setAttribute('hidden','')
  document.querySelector('#connectionOffline')?.removeAttribute('hidden')
  document.querySelector('#updateState')?.setAttribute('data-available','false')
}
if (lists) document.querySelector('#links')!.append(wake)
else document.querySelector('#catalogTop')!.append(statusIndicators,wake)

function visit(place:Place,replace=false,restore=false,expected?:SongRef) {
  if (!lists) return
  if (!catalog.hidden) view.position = scrollY
  stop()
  opening++
  current = undefined
  header.hidden = reader.hidden = catalog.hidden = true
  const ref = lists.show(place,expected)
  if (place.index !== undefined && !ref) {
    visit({page:'list',id:place.id},true)
    return
  }
  locationInLists = place
  if (web && !restore) {
    const state = {place, chordsViewerSong:ref}
    try {
      if (replace) history.replaceState(state,'')
      else history.pushState(state,'')
    } catch { /* Il pulsante di ritorno funziona anche senza cronologia. */ }
  }
  if (ref) openSong(ref,true)
  else scrollTo(0,0)
  if (place.page === 'settings') void repertoireSession?.check()
}

function leaveLists() {
  if (returning || !locationInLists) return
  if (web && history.state?.place) {
    returning = true
    history.back()
  } else if (locationInLists.index !== undefined) visit({page:'list',id:locationInLists.id})
  else if (locationInLists.page === 'list') visit({page:'lists'})
  else showCatalog()
}

function openSong(ref: SongRef, fromHistory = false) {
  const resolved = repertoire.resolve(ref)
  if (!resolved) {
    showCatalog()
    count.textContent = 'Brano non disponibile. Riferimento mancante: ' + ref.songId
    return
  }
  if (lists) {
    back.hidden = !locationInLists
    if (locationInLists) {
      back.textContent = '‹ Lista'
      back.setAttribute('aria-label','Torna alla playlist')
      document.querySelector('#sequence')!.prepend(back)
    }
  }
  if (!locationInLists && ref.collectionId !== view.collection.collectionId) selectCollection(ref.collectionId)
  else if (!catalog.hidden) view.position = scrollY
  if (web && !fromHistory) {
    try {
      history.pushState({chordsViewerSong:ref}, '')
    } catch {
      // Il comando Catalogo resta disponibile anche senza cronologia.
    }
  }
  stop()
  opening++
  notice = ''
  readerDefaultSpeed = defaultSpeed()
  base = shared(ref)
  if (preferenceSnapshot) applyValues(base)
  else steps = originals.transpose
  current = ref
  if (!lists) document.querySelector('#readerTop')!.append(statusIndicators,wake)
  catalog.hidden = true
  header.hidden = reader.hidden = false
  const {song} = resolved
  const caption = [...new Set([collectionLabel(ref.collectionId),song.artist,song.key].filter((value): value is string => !!value))].join(' · ')
  const metadata = reader.querySelector('small')!
  metadata.textContent = caption
  metadata.hidden = !caption
  render()
  scrollTo(0,0)
  reader.querySelector('h1')!.focus({preventScroll:true})
}

results.addEventListener('click', event => {
  const button = (event.target as Element).closest('button')
  if (button && button.dataset.collection === view.collection.collectionId)
    openSong({collectionId:button.dataset.collection,songId:button.value})
})

// Read initial status without promoting an existing staged revision. A
// pre-existing pending snapshot waits for an explicit library return.
let deferPending = !!hierarchy
function safeRepertoireBoundary() {
  return !deferPending && !catalog.hidden && !current && !saving && !returning && !document.hidden &&
    !lists?.blocksRepertoireActivation() && !document.querySelector('dialog[open]')
}

function rebuildRepertoireLibrary() {
  crdEditor?.reconcile()
  crdImport?.reconcile()
  const selected = view.collection.collectionId
  view.position = scrollY
  const focused = document.activeElement instanceof HTMLButtonElement &&
    results.contains(document.activeElement) ? document.activeElement.value : undefined
  view = rebuildViews(selected)
  rows = buildRows(view.collection)
  query.value = view.filter
  filter()
  scrollTo(0,view.position)
  if (focused && selected === view.collection.collectionId)
    rows.find(row=>row.button.value===focused && !row.button.hidden)?.button.focus({preventScroll:true})
}

function activateRepertoireInLibrary() {
  if (catalog.hidden || current || saving || lists?.blocksRepertoireActivation()) return false
  if (!repertoire.hasPending() || !repertoire.activatePending()) return false
  rebuildRepertoireLibrary()
  return true
}

function renderRepertoireSettings(panel: HTMLElement,
    confirm: (question: string, label: string, accept: () => void) => void) {
  const heading = document.createElement('h3')
  heading.textContent = 'Repertorio'
  const local = document.createElement('p'), remote = document.createElement('p'), rollbackMessage = document.createElement('p')
  for (const item of [local,remote,rollbackMessage]) item.setAttribute('role','status')
  local.id = 'repertoireLocalStatus'
  remote.id = 'repertoireRemoteStatus'
  rollbackMessage.id = 'repertoireRollbackStatus'
  const refresh = document.createElement('button'), rollback = document.createElement('button')
  refresh.textContent = 'Aggiorna repertorio'
  rollback.textContent = 'Ripristina repertorio precedente'
  refresh.id = 'refreshRepertoire'
  rollback.id = 'rollbackRepertoire'
  panel.append(heading,local,remote,refresh,rollback,rollbackMessage)
  drawRepertoireStatus = () => {
    if (!local.isConnected) { drawRepertoireStatus = undefined; return }
    const state = repertoireSession?.status()
    local.textContent = state?.localStatus ?? 'Verifica copia locale…'
    remote.textContent = state?.remoteStatus ?? ''
    rollbackMessage.textContent = state?.rollbackStatus ?? ''
    const blocked = !!lists?.blocksRepertoireActivation()
    refresh.disabled = !state || state.busy || blocked || !navigator.onLine
    // Keep an explicit action available if a previous exists even with pending:
    // the request reports why it cannot be executed (ratification A).
    rollback.disabled = !state?.localKnown || !state.previous || blocked || state.rollbackQueued
  }
  refresh.onclick = () => { if (!refresh.disabled) void repertoireSession?.refresh(true) }
  rollback.onclick = () => {
    const state = repertoireSession?.status(), expected = state?.previous
    if (rollback.disabled || !expected) return
    if (state.pending) { repertoireSession?.requestRollback(expected); return }
    confirm('Ripristinare la revisione ' + expected.revision + ' al ritorno in libreria?', 'Ripristina', () => {
      if (!lists?.blocksRepertoireActivation()) repertoireSession?.requestRollback(expected)
    })
  }
  drawRepertoireStatus()
}

function showCatalog(activate = true) {
  lists?.show()
  locationInLists = undefined
  stop()
  header.hidden = reader.hidden = true
  if (!lists) document.querySelector('#catalogTop')!.append(statusIndicators,wake)
  catalog.hidden = false
  crdImport?.refresh()
  scrollTo(0,view.position)
  const ref = current
  opening++
  current = undefined
  if (activate) {
    if (repertoireSession) deferPending = false
    activateRepertoireInLibrary()
    if (repertoireSession) {
      void repertoireSession.libraryEntered()
      void repertoireSession.refresh()
    }
  }
  if (ref?.collectionId === view.collection.collectionId)
    rows.find(row=>row.button.value===ref.songId)?.button.focus({preventScroll:true})
}

let returning = false
back.addEventListener('click',returnFromSong)
function returnFromSong(){
  if (locationInLists) return leaveLists()
  if (returning) return
  const ref = history.state?.chordsViewerSong
  if (web && current && ref?.collectionId === current.collectionId && ref?.songId === current.songId) {
    returning = true
    history.back()
  } else showCatalog()
}

function restoreView() {
  returning = false
  if (lists && history.state?.place) {
    visit(history.state.place,false,true,history.state.chordsViewerSong)
    return
  }
  const ref = history.state?.chordsViewerSong
  if (locationInLists) showCatalog(ref === undefined)
  if (ref === undefined) {
    if (!reader.hidden) showCatalog()
    return
  }
  if (typeof ref?.collectionId === 'string' && typeof ref.songId === 'string' &&
      repertoire.resolve(ref)) {
    openSong(ref,true)
    return
  }
  // Nessuna risoluzione per solo UUID, neanche per gli stati precedenti a M02.
  if (views.has(ref?.collectionId)) selectCollection(ref.collectionId)
  showCatalog()
  count.textContent = 'Brano non più disponibile.'
  history.replaceState(null,'')
}

if (!hierarchy) picker.onchange = () => selectCollection(picker.value)
query.oninput = filter
clear.onclick = () => { query.value = ''; filter(); query.focus() }
query.value = ''
filter()
if (web) {
  window.addEventListener('popstate',restoreView)
  restoreView()
}
if (remoteBase) {
  const hooks = {
    safe:safeRepertoireBoundary,
    adopted:rebuildRepertoireLibrary,
    changed:()=>drawRepertoireStatus?.()
  }
  if ('packages' in repertoire) {
    const session = repertoireSession = setupPackageRepertoireSession(repertoire,remoteBase,hooks)
    void session.check().then(() => {
      if (!session.status().pending) deferPending = false
      return session.refresh()
    })
  } else {
    repertoireSession = setupRepertoireSession(repertoire,remoteBase,hooks)
    void repertoireSession.check()
    void repertoireSession.refresh()
  }
}

}

const persistentRepertoireEnabled = typeof PERSISTENT_REPERTOIRE !== 'undefined' &&
  PERSISTENT_REPERTOIRE && (location.protocol === 'https:' || location.protocol === 'http:')
if (persistentRepertoireEnabled) {
  const catalog = document.querySelector<HTMLElement>('#catalog')!
  catalog.inert = true
  catalog.setAttribute('aria-busy','true')
  const startup = typeof PACKAGE_REPERTOIRE !== 'undefined' && PACKAGE_REPERTOIRE
    ? createPersistentPackageRepertoireLoader(new TextEncoder().encode(REPERTOIRE_INITIAL_TEXT), REPERTOIRE_INITIAL_MANIFEST)
    : createPersistentRepertoireLoader(SONG_COLLECTIONS)
  void startup.then(repertoire => {
    const remoteBase = typeof REPERTOIRE_BASE_URL === 'string' && REPERTOIRE_BASE_URL || undefined
    startApplication(repertoire,remoteBase)
  }).catch(error => {
    console.error('Avvio repertorio non riuscito', error)
    document.querySelector('#count')!.textContent = 'Repertorio non disponibile. Ricarica l’applicazione.'
  }).finally(() => {
    catalog.inert = false
    catalog.removeAttribute('aria-busy')
  })
} else startApplication(createRepertoireLoader(SONG_COLLECTIONS))
