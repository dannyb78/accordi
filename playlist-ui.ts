import type {SongRef} from './collections.js'
import type {createRepertoireLoader} from './repertoire-loader.ts'
import {defaultNotation,storeNotation} from './music'
import {saveReaderValues,readPreferences,serializePreferences,defaultSpeed,storeDefaultSpeed,speedAt,positionAt,type PreferencesDocument,type ReaderValues} from './preferences'
import {compatiblePlaylistStore} from './playlist-store'
import {createPlaylist} from './playlists'
import {readCompatiblePlaylists as readPlaylists, serializeCompatiblePlaylists as serializePlaylists, playlistCache, createPlaylistV2, moveSetSong, migratePlaylists, type CompatiblePlaylistDocument as PlaylistDocument} from './playlist-sets'

export type AppRelease = {version?:string,buildId?:string,revision?:string,dataRevision?:string,builtAt?:string}
export type Place = {page:'settings'|'lists'|'list', id?:string, setId?:string, index?:number}
type Draft = {data:PlaylistDocument, base:string, id:string}

function element<K extends keyof HTMLElementTagNameMap>(parent:Element, tag:K, text='') {
  const item = document.createElement(tag)
  item.textContent = text
  parent.append(item)
  return item
}
function action(parent:Element, label:string, run:()=>void) {
  const button = element(parent,'button',label)
  button.onclick = run
  return button
}
function bar(parent:Element) {
  const row = element(parent,'div')
  row.className = 'actions'
  return row
}
// Le anteprime incorporate possono bloccare window.confirm.
function ask(question:string, label:string, accept:()=>void) {
  const box = element(document.body,'dialog')
  box.setAttribute('aria-label',question)
  element(box,'p',question)
  const buttons = bar(box)
  action(buttons,'Annulla',()=>box.close())
  action(buttons,label,()=>{box.close(); accept()})
  box.onclose = ()=>box.remove()
  box.showModal()
}

function download(data:PlaylistDocument) {
  const file = document.createElement('a')
  file.href = URL.createObjectURL(new Blob([serializePlaylists(migratePlaylists(data))],{type:'application/json'}))
  file.download = 'playlists.json'
  file.click()
  setTimeout(()=>URL.revokeObjectURL(file.href),1000)
}

type PlaylistRepertoire = Pick<ReturnType<typeof createRepertoireLoader>, 'collections' | 'resolve'> & {
  collectionLabel(id: string): string | undefined
}
export function setupLists(repertoire:PlaylistRepertoire, snapshot:string, simulation:boolean, enabled:boolean,
    visit:(place:Place,replace?:boolean)=>void, back:()=>void, library:()=>void,
    preferences:PreferencesDocument|undefined, onSession:()=>void, independent=false,
    release:AppRelease={},
    repertoireSettings?: (panel: HTMLElement, confirm: typeof ask) => void) {
  let data = readPlaylists(snapshot)
  const store = compatiblePlaylistStore(data,simulation,enabled,preferences)
  let musicSha = ''
  let musicData = preferences
  // Il flag è presente solo nella nuova Preview. HTML, demo e rollback a snapshot ne sono esclusi.
  const live = independent && store.allowed && !simulation && !!preferences
  const cacheKey = 'accordi:shared:v1:'+location.pathname.replace(/index\.html$/,'')
  type PublicCopy = {lists:PlaylistDocument,music:PreferencesDocument}
  let syncStatus = 'Snapshot iniziale', pending:PublicCopy|undefined, pendingVersion = '', epoch = 0, fetching = false, lastAttempt = 0
  const syncIndicator = (state:'syncing'|'synced'|'error') =>
    window.dispatchEvent(new CustomEvent('accordi:data-sync',{detail:{state}}))
  if (live) syncIndicator('syncing')
  const keys = {lists:cacheKey+':playlists',music:cacheKey+':preferences'}
  const cache = playlistCache({getItem:key=>localStorage.getItem(key),setItem:(key,value)=>localStorage.setItem(key,value)},keys.lists)
  function cachedVersion() {
    try { return JSON.stringify([cache.fingerprint(),localStorage.getItem(keys.music)]) }
    catch { return '' }
  }
  if (live) {
    try {
      const raw = cache.read()
      if (raw) { data = raw; syncStatus = 'Ultima copia locale' }
    } catch { syncStatus = 'Copia playlist non disponibile · snapshot iniziale' }
    try {
      const raw = localStorage.getItem(keys.music)
      if (raw) { musicData = readPreferences(raw); syncStatus = 'Ultima copia locale' }
    } catch { syncStatus = 'Copia preferenze non disponibile · snapshot iniziale' }
  }
  function persist(which:'both'|'lists'|'music'='both') {
    if (!live || !musicData) return
    try {
      // Soltanto JSON musicali validati, mai SHA amministrativi, token o risposte API.
      if (which!=='music') cache.write(data)
      if (which!=='lists') localStorage.setItem(keys.music,serializePreferences(musicData))
      syncStatus = 'Dati condivisi aggiornati · copia locale disponibile'
    } catch { syncStatus = 'Dati in memoria · copia locale non disponibile' }
  }
  function applyPublic(copy:PublicCopy) {
    data = copy.lists
    musicData = copy.music
    persist()
    syncIndicator('synced')
  }
  async function refreshPublic(manual=false) {
    if (!live || !store.music || fetching || busy || draft || active() || !navigator.onLine ||
        (!manual && Date.now()-lastAttempt<300000)) return
    const generation = epoch, before = cachedVersion()
    fetching = true
    lastAttempt = Date.now()
    syncIndicator('syncing')
    let syncResult:'synced'|'error'|'syncing' = 'synced'
    try {
      const [lists,music] = await Promise.all([store.readPublic(),store.music.readPublic()])
      if (generation!==epoch || busy || draft || active() || before!==cachedVersion()) {
        syncResult = 'error'
        return
      }
      const copy = {lists:lists.document,music:music.document}
      // Non cambiare il brano o la sequenza mentre si sta leggendo.
      if (!document.querySelector('main')?.hidden) {
        pending = copy
        pendingVersion = before
        syncResult = 'syncing'
        syncStatus = 'Dati aggiornati disponibili alla prossima navigazione'
      } else {
        applyPublic(copy)
        pending = undefined
        if (manual || place?.page!=='settings') draw()
      }
    } catch {
      syncResult = 'error'
      syncStatus = 'Aggiornamento dati non riuscito · ultima copia conservata'
    }
    finally {
      fetching = false
      syncIndicator(syncResult)
      if (manual && place?.page==='settings') draw()
    }
  }
  function syncNow() {
    if (busy || draft || fetching || !navigator.onLine) return
    if (!active()) { void refreshPublic(true); return }
    run(async()=>{
      if (!store.music) return
      const lists = await store.read()
      const music = await store.music.read()
      if (!active()) throw Error('Sessione terminata')
      data = lists.document
      sha = lists.sha
      musicData = music.document
      musicSha = music.sha
      persist()
      message = 'Dati condivisi aggiornati'
    },true)
  }

  let sha = '', message = '', busy = false
  let draft:Draft|undefined, place:Place|undefined
  let returnSet: {playlistId:string,setId:string}|undefined
  let editing = false, needsCheck = false
  let comparison:typeof data|undefined
  const panel = document.querySelector<HTMLElement>('#lists')!
  const sequence = document.querySelector<HTMLElement>('#sequence')!
  const links = document.querySelector<HTMLElement>('#links')!
  links.hidden = false
  const tabs = links.querySelectorAll('button')
  for (const tab of tabs) {
    tab.setAttribute('aria-label',tab.title)
    tab.onclick = ()=>{
      if (tab.id==='library') library()
      else visit({page:tab.id==='settings'?'settings':'lists'})
    }
  }
  function highlight(id:string) {
    for (const tab of tabs) {
      if (tab.id===id) tab.setAttribute('aria-current','page')
      else tab.removeAttribute('aria-current')
    }
  }
  let timer:HTMLElement|undefined
  const label = (ref:SongRef)=>repertoire.collectionLabel(ref.collectionId)
  const active = ()=>!!sha && store.remaining()>0

  function tick() {
    const seconds = Math.ceil(store.remaining()/1000)
    if (sha && !seconds) {
      sha = ''
      onSession()
      message = 'Sessione terminata'
      draw()
    }
    if (timer) timer.textContent = active() ?
      'Sessione attiva · '+new Date(seconds*1000).toISOString().slice(11,19)+' rimanenti' : 'Sessione inattiva'
  }
  setInterval(tick,1000)
  document.addEventListener('visibilitychange',tick)
  window.addEventListener('online',()=>{ if (place?.page==='settings') draw(); void refreshPublic() })
  if (live) {
    queueMicrotask(()=>void refreshPublic())
    document.addEventListener('visibilitychange',()=>{
      if (!document.hidden && document.querySelector('main')?.hidden) void refreshPublic()
    })
  }
  function logout() {
    epoch++
    pending = undefined
    store.logout()
    sha = ''
    musicSha = ''
    onSession()
    message = 'Sessione terminata'
    draw()
  }
  window.addEventListener('pagehide',logout)
  if (!simulation) window.addEventListener('offline',logout)
  window.addEventListener('beforeunload',event=>{
    if (draft) { event.preventDefault(); event.returnValue = true }
  })

  async function run(task:()=>Promise<void>,syncing=false) {
    if (busy) return
    epoch++
    pending = undefined
    busy = true
    message = 'Operazione in corso…'
    if (syncing) syncIndicator('syncing')
    draw()
    try {
      await task()
      if (syncing) syncIndicator('synced')
    }
    catch (e) {
      if (syncing) syncIndicator('error')
      message = (e instanceof Error ? e.message : 'Errore') + '. Copia precedente conservata.'
    } finally {
      busy = false
      if (!store.remaining()) sha = ''
      onSession()
      draw()
    }
  }
  function settings() {
    element(panel,'h2','Impostazioni')
    const notation = element(element(panel,'label','Notazione all’apertura su questo dispositivo'),'select')
    notation.id = 'defaultNotation'
    notation.add(new Option('Internazionale (C)','INTL'))
    notation.add(new Option('Italiana (Do)','IT'))
    notation.value = defaultNotation()
    const result = element(panel,'small')
    result.role = 'status'
    notation.onchange = () => {
      const saved = storeNotation(notation.value==='IT' ? 'IT' : 'INTL')
      if (!saved) notation.value = defaultNotation()
      result.textContent = saved ? 'Salvata per la prossima apertura' : 'Salvataggio locale non disponibile'
    }
    const speedLabel = element(panel,'label','Velocità predefinita su questo dispositivo')
    const speedValue = element(speedLabel,'span')
    const speedSlider = element(speedLabel,'input')
    speedSlider.id = 'defaultSpeed'
    speedSlider.type = 'range'
    speedSlider.min = '0'
    speedSlider.max = '100'
    speedSlider.step = '1'
    speedSlider.setAttribute('aria-label','Velocità predefinita in pixel al secondo')
    const speedStatus = element(panel,'small')
    speedStatus.role = 'status'
    function showSpeed(value:number) {
      speedSlider.valueAsNumber = positionAt(value)
      speedSlider.setAttribute('aria-valuetext',value+' px/s')
      speedValue.textContent = ' · '+value+' px/s'
    }
    function selectSpeed(value:number) {
      const saved = storeDefaultSpeed(value)
      showSpeed(defaultSpeed())
      speedStatus.textContent = saved ? 'Salvata su questo dispositivo' : 'Salvataggio locale non disponibile'
    }
    showSpeed(defaultSpeed())
    speedSlider.oninput = () => selectSpeed(speedAt(speedSlider.valueAsNumber))
    speedSlider.onkeydown = event => {
      const delta = ['ArrowUp','ArrowRight'].includes(event.key) ? 1 :
        ['ArrowDown','ArrowLeft'].includes(event.key) ? -1 : 0
      if (!delta && event.key!=='End' && event.key!=='Home') return
      event.preventDefault()
      selectSpeed(event.key==='End'?60:event.key==='Home'?1:Math.max(1,Math.min(60,defaultSpeed()+delta)))
    }
    element(panel,'h3','Release applicativa')
    if (typeof release.version === 'string' && release.version)
      element(panel,'p','Versione: '+release.version)
    if (typeof release.buildId === 'string' && release.buildId)
      element(panel,'p','Identificativo build: '+release.buildId)
    const revision = typeof release.revision === 'string' && release.revision ? release.revision : 'non disponibile'
    element(panel,'p','Revisione app: '+revision.slice(0,7))
    if (typeof release.dataRevision === 'string' && release.dataRevision)
      element(panel,'p','Snapshot dati (fallback): '+release.dataRevision.slice(0,7))
    if (typeof release.builtAt === 'string' && Number.isFinite(Date.parse(release.builtAt)))
      element(panel,'p','Build (UTC): '+release.builtAt.replace('T',' ').replace(/\.\d+Z$/,' UTC'))
    if (live) {
      element(panel,'h3','Dati condivisi')
      element(panel,'p',syncStatus).role = 'status'
      action(panel,'Aggiorna dati condivisi',syncNow).disabled = !!draft || !navigator.onLine
    }
    repertoireSettings?.(panel,ask)
    element(panel,'h3','Amministrazione')
    timer = element(panel,'p')
    tick()
    if (active()) {
      action(panel,'Logout',logout)
    } else if (simulation) {
      action(panel,'Simula accesso',()=>login(''))
    } else if (store.allowed && navigator.onLine) {
      element(panel,'p','Il token resta in memoria fino al logout, alla ricarica o alla scadenza. Il logout non revoca il token su GitHub.')
      const field = element(panel,'label','Token GitHub · massimo 8 ore')
      const input = element(field,'input')
      input.type = 'password'
      input.autocomplete = 'off'
      action(panel,'Accedi',()=>{
        const value = input.value.trim()
        input.value = ''
        if (value) login(value)
      })
    } else element(panel,'p','Sola lettura. Accesso disponibile solo nella versione HTTPS autorizzata online.')
  }
  function login(value:string) {
    return run(async()=>{
      const remote = await store.login(value)
      data = remote.document
      sha = remote.sha
      message = 'Accesso effettuato'
      musicSha = ''
      if (store.music) {
        const revision = await store.music.read()
        musicData = revision.document
        musicSha = revision.sha
      }
      persist()
    })
  }
  function begin(id?:string) {
    if (!active() || draft) return
    const copy = structuredClone(data)
    if (!id) {
      if (copy.version===1) { const item=createPlaylist('Nuova playlist'); id=item.id; copy.playlists.push(item) }
      else { const item=createPlaylistV2('Nuova playlist'); id=item.id; copy.playlists.push(item) }
    }
    editing = true
    needsCheck = false
    draft = {data:copy,id,base:sha}
    message = ''
    draw()
    panel.querySelector('input')?.select()
  }
  function editor(edit:Draft) {
    const list = edit.data.playlists.find(l=>l.id===edit.id)
    const tools = bar(panel)
    function save() {
      if (!active() || draft!==edit) return
      scrollTo(0,0)
      run(async()=>{
        serializePlaylists(edit.data)
        needsCheck = true
        const revision = await store.save(edit.data,edit.base)
        needsCheck = false
        data = revision.document
        sha = revision.sha
        persist('lists')
        draft = comparison = undefined
        message = simulation ? 'Salvato in memoria' : 'Salvataggio confermato'
        if (place?.page==='list' && place.id===edit.id && !data.playlists.some(l=>l.id===edit.id))
          back()
      })
    }
    action(tools,'Salva',()=>{
      if (simulation) save()
      else ask('Salvare le modifiche alle playlist pubbliche su GitHub?', 'Conferma salvataggio', save)
    }).className = 'primary'
    action(tools,'Scarta',()=>ask('Scartare la bozza non salvata?', 'Scarta bozza',()=>{
      draft = comparison = undefined
      message = ''
      draw()
    }))
    if (needsCheck || sha!==edit.base) action(tools,'Confronta',()=>run(async()=>{
      const revision = await store.read()
      data = comparison = revision.document
      sha = revision.sha
      message = sha === edit.base ? 'Revisione invariata' : 'Revisione cambiata. Esporta la bozza prima di scartarla e riaprire la versione aggiornata.'
    }))
    if (comparison) {
      for (const [title,value] of [['Bozza',edit.data],['Versione corrente',comparison]] as const) {
        const details = element(panel,'details')
        element(details,'summary',title)
        element(details,'pre',JSON.stringify(value,null,2))
      }
    }
    if (!list) {
      element(panel,'p','Eliminazione in attesa di salvataggio')
      return
    }
    const input = element(element(panel,'label','Nome playlist'),'input')
    input.value = list.title
    input.oninput = ()=>{
      list.title = input.value
      comparison = undefined
      panel.querySelectorAll('details').forEach(node=>node.remove())
    }
    const select = element(element(panel,'label','Brano da inserire'),'select')
    const choices:SongRef[] = []
    for (const collection of repertoire.collections()) {
      const group = element(select,'optgroup')
      group.label = repertoire.collectionLabel(collection.collectionId) ?? collection.label
      for (const song of collection.catalog) {
        choices.push({collectionId:collection.collectionId,songId:song.id})
        group.append(new Option([group.label,song.title,song.path].join(' · ')))
      }
    }
    function change(fn:()=>void) {
      if (!active()) return
      try { fn() } catch(e) { message=e instanceof Error?e.message:'Operazione non valida'; draw(); return }
      comparison = undefined
      message = ''
      draw()
    }
    if ('sets' in list) {
      const sets = list.sets
      action(panel,'Nuovo Set',()=>change(()=>sets.push({id:crypto.randomUUID(),title:'Nuovo Set',songs:[]})))
      for (const [si,set] of sets.entries()) {
        const section=element(panel,'section')
        const heading=element(section,'h3')
        heading.hidden=true
        heading.id='editor-set-'+set.id
        section.setAttribute('aria-labelledby',heading.id)
        const context=()=> 'Set '+(si+1)+' · '+set.title
        const names: Array<()=>void> = []
        const named=(button:HTMLButtonElement,description:()=>string)=>{
          const update=()=>button.setAttribute('aria-label',description())
          names.push(update)
          update()
          return button
        }
        const updateHeading=()=>{heading.textContent=context()}
        updateHeading()
        const name=element(element(section,'label','Nome Set'),'input')
        name.value=set.title
        name.setAttribute('aria-label','Nome Set '+(si+1))
        name.oninput=()=>{set.title=name.value; comparison=undefined; updateHeading(); names.forEach(update=>update())}
        named(action(section,'Set ↑',()=>change(()=>{[sets[si-1],sets[si]]=[sets[si],sets[si-1]]})),()=> 'Sposta in alto '+context()).disabled=si===0
        named(action(section,'Set ↓',()=>change(()=>{[sets[si+1],sets[si]]=[sets[si],sets[si+1]]})),()=> 'Sposta in basso '+context()).disabled=si===sets.length-1
        named(action(section,'Elimina Set',()=>ask('Eliminare il Set e '+set.songs.length+' riferimenti?', 'Conferma eliminazione',()=>change(()=>sets.splice(si,1)))),()=> 'Elimina '+context())
        named(action(section,'Aggiungi brano',()=>change(()=>set.songs.push(choices[select.selectedIndex]))),()=> 'Aggiungi brano a '+context()).disabled=!choices.length
        for (const [i,ref] of set.songs.entries()) {
          const row=bar(section)
          const title=repertoire.resolve(ref)?.song.title ?? 'Non disponibile · '+ref.songId
          element(row,'span',title)
          const occurrence=()=> 'brano '+(i+1)+' · '+title+' · '+context()
          for (const delta of [-1,1] as const) {
            named(action(row,delta===-1?'↑':'↓',()=>change(()=>{
              if(edit.data.version!==2)return
              edit.data=moveSetSong(edit.data,list.id,set.id,i,delta)
            })),()=> (delta===-1?'Sposta in alto ':'Sposta in basso ')+occurrence()).disabled=delta===-1?si===0&&i===0:si===sets.length-1&&i===set.songs.length-1
          }
          named(action(row,'Rimuovi',()=>change(()=>set.songs.splice(i,1))),()=> 'Rimuovi '+occurrence())
        }
      }
    } else {
    action(panel,'Aggiungi brano',()=>change(()=>{
      list.songs.push(choices[select.selectedIndex])
    })).disabled = !choices.length
    display(list.id,edit.data,(index,delta)=>change(()=>{
      const [ref] = list.songs.splice(index,1)
      if (delta) list.songs.splice(index+delta,0,ref)
    }))
    }
    action(panel,'Elimina playlist',()=>{
      ask('Eliminare questa playlist al prossimo salvataggio?', 'Conferma eliminazione',()=>{
        change(()=>{const i=edit.data.playlists.findIndex(p=>p.id===list.id); if(i>=0)edit.data.playlists.splice(i,1)})
        scrollTo(0,0)
      })
    })
  }

  function display(id:string,doc:PlaylistDocument,move?:(i:number,d:number)=>void) {
    const list = doc.playlists.find(l=>l.id===id)
    if (!list) { element(panel,'p','Playlist non disponibile'); return }
    if (!move) {
      element(panel,'h2',list.title)
      if (active() && !draft) action(panel,'Modifica',()=>begin(id))
    }
    action(panel,'Esporta playlist',()=>download('sets' in list?{version:2,playlists:[list]}:{version:1,playlists:[list]}))
    if ('sets' in list) {
      let offset=0
      for (const set of list.sets) {
        const heading = element(panel,'h3',set.title+' · '+set.songs.length+' brani')
        heading.dataset.setId = set.id
        heading.tabIndex = -1
        for (const [index,ref] of set.songs.entries()) {
          offset++
          const resolved=repertoire.resolve(ref)
          action(bar(panel),resolved?[resolved.song.title,label(ref),resolved.song.path].join(' · '):'Non disponibile · '+ref.songId,()=>visit({page:'list',id,setId:set.id,index})).disabled=!resolved
        }
      }
      if(!offset)element(panel,'p','Playlist vuota')
      return
    }
    if (!list.songs.length) element(panel,'p','Playlist vuota')
    for (const {index,ref,resolved} of list.songs.map((ref,index)=>({ref,index,resolved:repertoire.resolve(ref)}))) {
      const row = bar(panel)
      const title = (index+1)+'. '+(resolved ?
        [resolved.song.title,label(ref),resolved.song.path].join(' · ') :
        'Non disponibile · '+ref.collectionId+' / '+ref.songId)
      if (move) {
        element(row,'span',title)
        const up = action(row,'↑',()=>move(index,-1))
        up.setAttribute('aria-label','Sposta in alto il brano '+(index+1))
        up.disabled = !index
        const down = action(row,'↓',()=>move(index,1))
        down.setAttribute('aria-label','Sposta in basso il brano '+(index+1))
        down.disabled = index===list.songs.length-1
        action(row,'Rimuovi',()=>move(index,0)).setAttribute('aria-label','Rimuovi brano '+title)
      } else {
        action(row,title,()=>visit({page:'list',id,index})).disabled = !resolved
      }
    }
  }
  function draw() {
    timer = undefined
    panel.replaceChildren()
    if (!place || place.index !== undefined) return
    if (place.page==='list') action(panel,'‹ Playlist',back)
    if (simulation) element(panel,'p','Collaudo locale · le modifiche si perdono alla ricarica')
    else if (!navigator.onLine) element(panel,'p','Offline · copia disponibile in questa pagina')
    if (message) element(panel,'p',message).role = 'status'
    if (draft && !busy && place.page!=='settings') {
      element(panel,'p','Bozza non salvata · conservata solo in questa pagina')
      action(panel,'Esporta bozza',()=>{
        try { download(draft!.data) } catch { message = 'Controlla titolo e dimensioni'; draw() }
      })
    }
    if (busy) {
      // Permette di terminare la sessione anche durante GET/PUT. Un PUT già
      // ricevuto dal server può essere riuscito: la bozza resta da verificare.
      if (place.page === 'settings' && store.remaining()) action(panel,'Logout',logout)
      return
    }
    if (place.page === 'settings') return settings()
    if (draft && active()) {
      if (editing) return editor(draft)
      action(panel,'Riprendi bozza',()=>{editing = true; draw()})
    }
    if (place.page === 'list') return display(place.id!,data)
    element(panel,'h2','Playlist')
    const tools = bar(panel)
    if (!draft && active()) action(tools,'Nuova playlist',()=>begin())
    action(tools,'Esporta JSON',()=>download(data))
    if (!data.playlists.length) element(panel,'p','Nessuna playlist disponibile')
    const titles = new Set<string>(), duplicates = new Set<string>()
    for (const {title} of data.playlists) {
      if (titles.has(title)) duplicates.add(title)
      titles.add(title)
    }
    for (const item of data.playlists) {
      const button = action(bar(panel),item.title+' · '+('sets' in item?item.sets.reduce((n,s)=>n+s.songs.length,0):item.songs.length),()=>visit({page:'list',id:item.id}))
      if (duplicates.has(item.title))
        element(button,'span',item.id).className = 'detail'
    }
  }

  function show(next?:Place,expected?:SongRef) {
    if (editing && draft && !busy) message = 'Bozza conservata fino alla chiusura o ricarica'
    editing = false
    highlight(!next ? 'library' : next.page==='settings' ? 'settings' : 'playlists')
    if (next?.index!==undefined && next.id && next.setId) returnSet = {playlistId:next.id,setId:next.setId}
    else if (next?.page!=='list' || next.id!==returnSet?.playlistId) returnSet = undefined
    place = next
    if (pending && next?.index===undefined && !busy && !draft && !active()) {
      if (pendingVersion===cachedVersion()) applyPublic(pending)
      pending = undefined
    }
    panel.hidden = !next
    sequence.hidden = true
    sequence.replaceChildren()
    draw()
    if (!next || next.index===undefined) {
      if (next?.page==='list' && returnSet) {
        const heading = Array.from(panel.querySelectorAll<HTMLElement>('[data-set-id]')).find(h=>h.dataset.setId===returnSet?.setId)
        heading?.focus({preventScroll:true})
        heading?.scrollIntoView({block:'start'})
      }
      return
    }
    const list = data.playlists.find(l=>l.id===next.id)
    const rows = !list ? [] : 'sets' in list
      ? list.sets.flatMap(set=>set.songs.map((ref,index)=>({ref,index,setId:set.id})))
      : list.songs.map((ref,index)=>({ref,index,setId:undefined}))
    const index = rows.findIndex(row=>row.index===next.index && row.setId===next.setId)
    const ref = rows[index]?.ref
    if (!list || !ref || !repertoire.resolve(ref) ||
        (expected && (expected.collectionId!==ref.collectionId || expected.songId!==ref.songId))) {
      message = 'Brano non più disponibile in questa posizione'
      return
    }
    panel.hidden = true
    sequence.hidden = false
    const step = (delta:number,title:string)=>{
      let i = index+delta
      while (rows[i] && !repertoire.resolve(rows[i].ref)) i+=delta
      action(sequence,title,()=>visit({page:'list',id:list.id,setId:rows[i].setId,index:rows[i].index},true)).disabled = !rows[i]
    }
    step(-1,'‹ Precedente')
    element(sequence,'span',(index+1)+' / '+rows.length)
    step(1,'Successivo ›')
    return ref
  }
  async function saveMusic(ref:SongRef,values:ReaderValues) {
    if (!active() || busy || !store.music || !musicData || !musicSha)
      throw Error('Riaccedi per verificare le preferenze')
    epoch++
    pending = undefined
    busy = true
    try {
      const copy = saveReaderValues(musicData,ref,values)
      const revision = await store.music.save(copy,musicSha)
      if (!active()) throw Error('Sessione terminata. Verifica prima di riprovare')
      musicData = revision.document
      musicSha = revision.sha
      persist('music')
    } finally {
      busy = false
      draw()
      onSession()
    }
  }
  const editorAllowed=()=>live && active() && !busy && navigator.onLine
  async function reauthenticateCrd(value:string) {
    if(!live||!navigator.onLine||busy||!store.allowed)throw Error('Accesso non disponibile')
    await login(value)
    if(!editorAllowed())throw Error('Accesso non riuscito')
  }
  async function requestCrd(endpoint:string,body?:string) {
    if(!editorAllowed())throw Error('Sessione amministrativa non disponibile')
    return store.repositoryRequest(endpoint,body)
  }
  async function requestImport(endpoint:string,body:string) {
    if(!editorAllowed())throw Error('Sessione amministrativa non disponibile')
    return store.repositoryCreate(endpoint,body)
  }
  return {show,active,saveMusic,simulation,requestCrd,requestImport,editorAllowed,reauthenticateCrd,
    blocksRepertoireActivation:()=>!!draft || busy,preferences:()=>musicData,ready:()=>!!musicSha && !busy}
}
