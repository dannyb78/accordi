import {resolveSong, type Collection, type SongRef} from './collections.js'
import {updatePreference,type PreferencesDocument,type MusicalValues} from './preferences'
import {playlistStore} from './playlist-store'
import {createPlaylist, playlistRows, readPlaylists, serializePlaylists, type PlaylistDocument} from './playlists'

export type Place = {page:'settings'|'lists'|'list', id?:string, index?:number}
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
  file.href = URL.createObjectURL(new Blob([serializePlaylists(data)],{type:'application/json'}))
  file.download = 'playlists.json'
  file.click()
  setTimeout(()=>URL.revokeObjectURL(file.href),1000)
}

export function setupLists(collections:readonly Collection[], snapshot:string, simulation:boolean, enabled:boolean,
    visit:(place:Place,replace?:boolean)=>void, back:()=>void, library:()=>void,
    preferences:PreferencesDocument|undefined, onSession:()=>void) {
  let data = readPlaylists(snapshot)
  const store = playlistStore(data,simulation,enabled,preferences)
  let musicSha = ''
  let musicData = preferences
  let sha = '', message = '', busy = false
  let draft:Draft|undefined, place:Place|undefined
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
  const label = (ref:SongRef)=>collections.find(c=>c.collectionId===ref.collectionId)?.label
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
  window.addEventListener('online',()=>{ if (place?.page==='settings') draw() })
  function logout() {
    store.logout()
    onSession()
    sha = ''
    message = 'Sessione terminata'
    draw()
  }
  window.addEventListener('pagehide',logout)
  if (!simulation) window.addEventListener('offline',logout)
  window.addEventListener('beforeunload',event=>{
    if (draft) { event.preventDefault(); event.returnValue = true }
  })

  async function run(task:()=>Promise<void>) {
    if (busy) return
    busy = true
    message = 'Operazione in corso…'
    draw()
    try { await task() }
    catch (e) {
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
    run(async()=>{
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
    })
  }
  function begin(id?:string) {
    if (!active() || draft) return
    const copy = structuredClone(data)
    if (!id) {
      const item = createPlaylist('Nuova playlist')
      id = item.id
      copy.playlists.push(item)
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
    for (const collection of collections) {
      const group = element(select,'optgroup')
      group.label = collection.label
      for (const song of collection.catalog) {
        choices.push({collectionId:collection.collectionId,songId:song.id})
        group.append(new Option([collection.label,song.title,song.path].join(' · ')))
      }
    }
    function change(fn:()=>void) {
      if (!active()) return
      fn()
      comparison = undefined
      message = ''
      draw()
    }
    action(panel,'Aggiungi brano',()=>change(()=>{
      list.songs.push(choices[select.selectedIndex])
    })).disabled = !choices.length
    display(list.id,edit.data,(index,delta)=>change(()=>{
      const [ref] = list.songs.splice(index,1)
      if (delta) list.songs.splice(index+delta,0,ref)
    }))
    action(panel,'Elimina playlist',()=>{
      ask('Eliminare questa playlist al prossimo salvataggio?', 'Conferma eliminazione',()=>{
        change(()=>edit.data.playlists.splice(edit.data.playlists.indexOf(list),1))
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
    if (!list.songs.length) element(panel,'p','Playlist vuota')
    for (const {index,ref,resolved} of playlistRows(list,r=>resolveSong(collections,r))) {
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
        action(row,'Rimuovi',()=>move(index,0))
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
      const button = action(bar(panel),item.title+' · '+item.songs.length,()=>visit({page:'list',id:item.id}))
      if (duplicates.has(item.title))
        element(button,'span',item.id).className = 'detail'
    }
  }

  function show(next?:Place,expected?:SongRef) {
    if (editing && draft && !busy) message = 'Bozza conservata fino alla chiusura o ricarica'
    editing = false
    highlight(!next ? 'library' : next.page==='settings' ? 'settings' : 'playlists')
    place = next
    panel.hidden = !next
    sequence.hidden = true
    sequence.replaceChildren()
    draw()
    if (!next || next.index===undefined) return
    const list = data.playlists.find(l=>l.id===next.id)
    const index = next.index
    const ref = list?.songs[index]
    if (!list || !ref || !resolveSong(collections,ref) ||
        (expected && (expected.collectionId!==ref.collectionId || expected.songId!==ref.songId))) {
      message = 'Brano non più disponibile in questa posizione'
      return
    }
    panel.hidden = true
    sequence.hidden = false
    const songs = list.songs
    const step = (delta:number,title:string)=>{
      let i = index+delta
      while (songs[i] && !resolveSong(collections,songs[i])) i+=delta
      action(sequence,title,()=>visit({page:'list',id:list.id,index:i},true)).disabled = !songs[i]
    }
    step(-1,'‹ Precedente')
    element(sequence,'span',(index+1)+' / '+list.songs.length)
    step(1,'Successivo ›')
    return ref
  }
  async function saveMusic(ref:SongRef,values:MusicalValues) {
    if (!active() || busy || !store.music || !musicData || !musicSha)
      throw Error('Riaccedi per verificare le preferenze')
    busy = true
    try {
      const copy = updatePreference(musicData,ref,values)
      const revision = await store.music.save(copy,musicSha)
      if (!active()) throw Error('Sessione terminata. Verifica prima di riprovare')
      musicData = revision.document
      musicSha = revision.sha
    } finally {
      busy = false
      draw()
      onSession()
    }
  }
  return {show,active,saveMusic,simulation,preferences:()=>musicData,ready:()=>!!musicSha && !busy}
}
