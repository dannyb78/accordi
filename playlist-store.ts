import { playlistTarget, preparePlaylistUpdate, readPlaylistRevision, serializePlaylists,
  type PlaylistDocument } from './playlists'

import {readCompatiblePlaylistRevision, serializeCompatiblePlaylists, prepareCompatiblePlaylistUpdate, type CompatiblePlaylistDocument} from './playlist-sets'

import {preferencesTarget, preparePreferencesUpdate, readPreferencesRevision, serializePreferences,
  type PreferencesDocument} from './preferences'
const {repository, branch} = playlistTarget
const api = 'https://api.github.com'
const contents = api + '/repos/' + repository + '/contents/'
const duration = 8 * 3600_000
const errors: Record<number,string> = {
  401:'Token scaduto o non valido', 403:'Accesso negato o limite API',
  404:'Risorsa non disponibile', 409:'Conflitto di revisione',
  422:'Verifica dati e revisione', 429:'Limite API raggiunto'
}

// Un solo proprietario. Una GET del file pubblico da sola non identifica l’amministratore.
export function playlistStore(snapshot: PlaylistDocument, simulation: boolean, enabled: boolean, preferences?:PreferencesDocument) {
  return createStore(snapshot,simulation,enabled,preferences,readPlaylistRevision,serializePlaylists,preparePlaylistUpdate)
}

export function compatiblePlaylistStore(snapshot: CompatiblePlaylistDocument, simulation: boolean, enabled: boolean, preferences?:PreferencesDocument) {
  return createStore(snapshot,simulation,enabled,preferences,readCompatiblePlaylistRevision,serializeCompatiblePlaylists,prepareCompatiblePlaylistUpdate)
}

function createStore<T extends CompatiblePlaylistDocument>(snapshot:T, simulation:boolean, enabled:boolean, preferences:PreferencesDocument|undefined, decode:(text:string,sha:string)=>{document:T,sha:string}, serialize:(data:T)=>string, prepare:(data:T,base:string,current:string)=>unknown) {
  let token = '', deadline = 0, cooldown = 0
  let controller: AbortController | undefined
  const allowed = enabled && location.protocol === 'https:' && window === window.top

  function logout() {
    controller?.abort()
    controller = undefined
    token = ''
    deadline = 0
  }
  function remaining() {
    if (Date.now() >= deadline) logout()
    return Math.max(0,deadline-Date.now())
  }

  async function request(url:string, body?:string, create=false) {
    if (!allowed || !token || !remaining()) throw Error('Sessione non attiva')
    if (!navigator.onLine) throw Error('Offline. Nessun invio in coda')
    if (Date.now() < cooldown) throw Error('Attendi fino alle ' + new Date(cooldown).toLocaleTimeString())
    const handle = new AbortController()
    controller = handle
    const timeout = setTimeout(()=>handle.abort(),20000)
    try {
      const response = await fetch(url,{
        method:body ? 'PUT':'GET', body, cache:'no-store', credentials:'omit', redirect:'error',
        referrerPolicy:'no-referrer', signal:handle.signal,
        headers:{Authorization:'Bearer '+token, Accept:'application/vnd.github+json',
          ...(body ? {'Content-Type':'application/json'} : {})}
      })
      if (controller !== handle || !remaining()) throw Error()
      if (response.status !== 200 && !(create && response.status===201)) {
        const status = response.status
        if (status === 401) logout()
        if (status === 429 || status === 403) {
          const retry = response.headers.get('retry-after')
          const reset = response.headers.get('x-ratelimit-remaining') === '0' &&
            Number(response.headers.get('x-ratelimit-reset'))*1000
          cooldown = Math.max(Number(reset)||0, Date.now() + (Number(retry)||60)*1000)
        }
        throw Error(errors[status] || 'Risposta GitHub inattesa')
      }
      const result = await response.json()
      if (controller !== handle || !remaining()) throw Error()
      return result
    } catch (e) {
      if (e instanceof Error && Object.values(errors).includes(e.message)) throw e
      throw Error('Risposta assente o non valida')
    } finally {
      clearTimeout(timeout)
      if (controller === handle) controller = undefined
    }
  }

  // Due adattatori interni. La sessione è unica, i documenti e le revisioni restano separati.
  function documentStore<T>(initial:T, path:string, decode:(text:string,sha:string)=>{document:T,sha:string},
      serialize:(data:T)=>string, prepare:(data:T,base:string,current:string)=>unknown) {
    const file = contents + path
    let sequence = 0
    const prefix = path===preferencesTarget.path ? 'f' : '0'
    let local = {document:initial,sha:prefix+'0'.repeat(39)}

    function decodeFile(data:any) {
      if (data?.type !== 'file' || data.path !== path || data.encoding !== 'base64' ||
          typeof data.content !== 'string') throw Error('File inatteso')
      try {
        const bytes = Uint8Array.from(atob(data.content),c=>c.charCodeAt(0))
        return decode(new TextDecoder('utf-8',{fatal:true}).decode(bytes),data.sha)
      } catch { throw Error('Documento o SHA non valido') }
    }

    async function read() {
      if (!remaining()) throw Error('Sessione scaduta')
      if (simulation) return local
      return decodeFile(await request(file+'?ref='+branch))
    }
    // Solo GET dei due documenti pubblici. Nessun token, cookie o risposta nel worker.
    async function readPublic() {
      if (!allowed || simulation || !navigator.onLine) throw Error('Dati pubblici non disponibili')
      const response = await fetch(file+'?ref='+branch,{
        cache:'no-store', credentials:'omit', redirect:'error', referrerPolicy:'no-referrer',
        signal:AbortSignal.timeout(15000), headers:{Accept:'application/vnd.github+json'}
      })
      if (!response.ok) throw Error('Lettura pubblica non disponibile')
      return decodeFile(await response.json())
    }

    async function save(draft:T, base:string) {
      const current = await read()
      const text = serialize(draft)
      if (path===playlistTarget.path && (current.document as CompatiblePlaylistDocument).version !== (draft as CompatiblePlaylistDocument).version)
        throw Error('Cambio formato non autorizzato')
      if (path===playlistTarget.path && serialize(current.document) === text) return current
      const update = prepare(draft,base,current.sha)
      if (simulation) {
        local = decode(text,prefix+(++sequence).toString(16).padStart(39,'0'))
        return local
      }
      let failure = 'Esito incerto'
      try {
        const result = await request(file,JSON.stringify(update))
        if (result?.content?.path === path && /^[a-f0-9]{40}$/.test(result.commit?.sha) &&
            result.content.sha !== base) return decode(text,result.content.sha)
      } catch (e) {
        if (e instanceof Error) failure = e.message
        if (path===preferencesTarget.path && (failure===errors[409] || failure===errors[422]))
          throw Error(failure)
      }
      // Risposta persa o conflitto dopo il controllo. Mai ripetere il PUT.
      let check: ReturnType<typeof decode>
      try { check = await read() }
      catch { throw Error(failure + '. Salvataggio non confermato. Verifica prima di riprovare') }
      if (serialize(check.document) === text) return check
      throw Error(check.sha !== base ? 'Conflitto di revisione' : failure)
    }
    return {read,save,readPublic}
  }
  const playlists = documentStore(snapshot,playlistTarget.path,decode,serialize,prepare)
  const music = preferences && documentStore(preferences,preferencesTarget.path,readPreferencesRevision,
    serializePreferences,preparePreferencesUpdate)

  async function login(value:string) {
    logout()
    deadline = Date.now()+duration
    if (simulation) return playlists.read()
    try {
      if (!allowed || !value) throw Error('Accesso non disponibile')
      token = value
      const user = await request(api+'/user')
      if (user?.login !== repository.split('/')[0]) throw Error('Account non amministratore')
      return await playlists.read()
    } catch (e) { logout(); throw e }
  }

  // Lo stesso proprietario D21 autorizza anche l'editor, senza esporre il PAT.
  // Destinazioni rigorosamente limitate a letture di registri e CRD esistenti.
  async function repositoryRequest(endpoint:string,body?:string) {
    const readTree=/^git\/trees\/[a-f0-9]{40}\?recursive=1$/
    const readBlob=/^git\/blobs\/[a-f0-9]{40}$/
    const readConfig=/^contents\/(packages\.json|collections\.json|repertoire-scope\.json)\?ref=[a-f0-9]{40}$/
    const readSong=/^contents\/songs\/(?:[^/?]+\/)*[^/?]+\.(?:crd|CRD)\?ref=[a-f0-9]{40}$/
    const readRegistry=/^contents\/songs\/(?:[^/?]+\/)+song-ids\.json\?ref=[a-f0-9]{40}$/
    const writeSong=/^contents\/songs\/(?:[^/?]+\/)*[^/?]+\.(?:crd|CRD)$/
    const decoded=(()=>{try{return decodeURIComponent(endpoint)}catch{return ''}})()
    if (!decoded || decoded.includes('\\') || decoded.split('/').includes('..') ||
        (body===undefined
          ? !(endpoint==='git/ref/heads/main'||readTree.test(decoded)||readBlob.test(decoded)||readConfig.test(decoded)||readRegistry.test(decoded)||readSong.test(decoded))
          : !writeSong.test(decoded)))
      throw Error('Percorso amministrativo non autorizzato')
    if(body!==undefined){
      let update:any
      try{update=JSON.parse(body)}catch{throw Error('Richiesta CRD non valida')}
      if(!update||typeof update!=='object'||Array.isArray(update)||
          Object.keys(update).sort().join(',')!=='branch,content,message,sha'||
          update.branch!==branch||typeof update.sha!=='string'||!(/^[a-f0-9]{40}$/.test(update.sha))||
          typeof update.message!=='string'||!update.message.trim()||
          typeof update.content!=='string'||update.content.length>Math.ceil(1024*1024/3)*4||
          update.content.length%4!==0||!(/^[A-Za-z0-9+/]*={0,2}$/.test(update.content)))
        throw Error('Richiesta CRD non valida')
      try{if(atob(update.content).length>1024*1024)throw Error()}catch{throw Error('Richiesta CRD non valida')}
    }
    return request(api+'/repos/'+repository+'/'+endpoint,body)
  }
  // #76: create-only separato: lo SHA resta obbligatorio per l'editor D73.
  async function repositoryCreate(endpoint:string,body:string) {
    const decoded=(()=>{try{return decodeURIComponent(endpoint)}catch{return ''}})()
    if(!/^contents\/songs\/(?:[^/?]+\/)+[^/?]+\.crd$/i.test(decoded)||
      decoded.includes('\\')||decoded.split('/').some(s=>s==='.'||s==='..'||!s)||
      /[\u0000-\u001f\u007f]/.test(decoded)||decoded.includes('?'))
      throw Error('Percorso di importazione non autorizzato')
    let value:any
    try {value=JSON.parse(body)}catch{throw Error('Richiesta di creazione non valida')}
    if(!value||typeof value!=='object'||Array.isArray(value)||
      Object.keys(value).sort().join(',')!=='branch,content,message'||
      value.branch!==branch||typeof value.message!=='string'||!value.message.trim()||
      typeof value.content!=='string'||value.content.length>Math.ceil(1024*1024/3)*4||
      value.content.length%4!==0||!/^[A-Za-z0-9+/]*={0,2}$/.test(value.content))
      throw Error('Richiesta di creazione non valida')
    try{if(atob(value.content).length>1024*1024)throw Error()}
    catch{throw Error('Richiesta di creazione non valida')}
    return request(api+'/repos/'+repository+'/'+endpoint,body,true)
  }
  return {login,logout,remaining,...playlists,allowed,music,repositoryRequest,repositoryCreate}
}
