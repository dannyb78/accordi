const status = document.querySelector('#offline')
const connection = document.querySelector('#connectionState')
const update = document.querySelector('#updateState')
const unavailable = 'Offline non disponibile'
const notice = document.createElement('small')
notice.setAttribute('role','status')
notice.className = 'visually-hidden'
status.classList.add('visually-hidden')
status.after(notice)

let offlineReady = false
let offlineChecking = true
let dataSync = 'idle'
let updateInstalling = false
let updateAvailable = false

function renderConnection() {
  let state, label
  if (!navigator.onLine) {
    state = offlineReady ? 'offline-ready' : 'offline-unavailable'
    label = offlineReady
      ? 'Offline: repertorio locale disponibile'
      : 'Offline: repertorio locale non disponibile'
  } else if (dataSync === 'syncing' || updateInstalling || offlineChecking) {
    state = 'syncing'
    label = updateInstalling ? 'Aggiornamento applicazione in corso' :
      offlineChecking ? 'Preparazione della disponibilità offline in corso' :
      'Sincronizzazione dei dati condivisi in corso'
  } else if (dataSync === 'error') {
    state = 'sync-error'
    label = 'Online: sincronizzazione non riuscita, ultima copia locale conservata'
  } else {
    state = 'online'
    label = 'Online: dati aggiornati e sincronizzati'
  }
  connection.dataset.state = state
  connection.setAttribute('aria-label',label)
  connection.title = label
  document.querySelector('#connectionSync').toggleAttribute('hidden',!['syncing','sync-error'].includes(state))
  document.querySelector('#connectionOnline').toggleAttribute('hidden',state !== 'online')
  document.querySelector('#connectionOffline').toggleAttribute('hidden',state !== 'offline-ready')
  document.querySelector('#connectionUnavailable').toggleAttribute('hidden',state !== 'offline-unavailable')
}
function renderUpdate() {
  const available = updateAvailable
  update.dataset.available = String(available)
  const label = available
    ? 'Aggiornamento applicazione disponibile'
    : 'Nessun aggiornamento applicazione disponibile'
  update.setAttribute('aria-label',label)
  update.title = label
}
function setOfflineReady(ready) {
  offlineReady = !!ready
  offlineChecking = false
  status.textContent = offlineReady ? 'Disponibile offline' : unavailable
  renderConnection()
}
function checkOffline(registration) {
  if (!registration.active) {
    offlineChecking = true
    renderConnection()
    return
  }
  offlineChecking = true
  renderConnection()
  const channel = new MessageChannel()
  let settled = false
  const timer = setTimeout(()=>{
    if (settled) return
    settled = true
    channel.port1.close()
    setOfflineReady(false)
  },5000)
  channel.port1.onmessage = ({data})=>{
    if (settled) return
    settled = true
    clearTimeout(timer)
    channel.port1.close()
    setOfflineReady(data === true)
  }
  try { registration.active.postMessage('offline-check',[channel.port2]) }
  catch {
    clearTimeout(timer)
    if (!settled) { settled = true; setOfflineReady(false) }
  }
}

window.addEventListener('accordi:data-sync',event=>{
  const state = event.detail?.state
  if (['syncing','synced','error'].includes(state)) {
    dataSync = state
    renderConnection()
  }
})
window.addEventListener('accordi:offline-cache',event=>{
  setOfflineReady(event.detail?.ready === true)
})
window.addEventListener('online',renderConnection)
window.addEventListener('offline',renderConnection)
renderConnection()
renderUpdate()

function monitor(registration) {
  let updateFailed = false
  function show() {
    updateInstalling = !!registration.installing
    updateAvailable = !!(registration.waiting && registration.active)
    notice.textContent = updateAvailable
      ? 'Aggiornamento pronto. Chiudi tutte le finestre di Chords Viewer e riapri.'
      : updateFailed ? 'Aggiornamento non riuscito. Versione attuale mantenuta.' : ''
    renderConnection()
    renderUpdate()
  }
  function watch() {
    const worker = registration.installing
    if (!worker) { show(); return }
    updateFailed = false
    updateInstalling = true
    renderConnection()
    const upgrading = !!registration.active
    worker.addEventListener('statechange',()=>{
      if (worker.state === 'redundant' && !registration.waiting) {
        if (upgrading) updateFailed = true
        else setOfflineReady(false)
      }
      show()
      if (worker.state === 'activated') checkOffline(registration)
    })
  }
  registration.addEventListener('updatefound',watch)
  watch()
  show()
  async function check() {
    if (!navigator.onLine || document.hidden || !registration.active ||
        registration.installing || registration.waiting) return
    try {
      await registration.update()
      show()
    } catch {
      if (!registration.waiting) notice.textContent = 'Verifica aggiornamenti non riuscita.'
    }
  }
  window.addEventListener('online',()=>{
    void check()
    checkOffline(registration)
  })
  document.addEventListener('visibilitychange',()=>{
    if (!document.hidden) void check()
  })
  window.setInterval(()=>{ if (!document.hidden) void check() },60000)
  if (navigator.onLine && !registration.waiting) void check()
  return check
}

async function prepare() {
  if (!window.isSecureContext || !('serviceWorker' in navigator)) {
    setOfflineReady(false)
    return
  }
  status.textContent = 'Preparazione offline…'
  const timer = setTimeout(()=>setOfflineReady(false),15000)
  try {
    const registration = await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
    if (registration.scope !== new URL('./',location.href).href) throw Error('Ambito inatteso')
    monitor(registration)
    const ready = await navigator.serviceWorker.ready
    if (ready.scope !== registration.scope) throw Error('Ambito inatteso')
    clearTimeout(timer)
    checkOffline(ready)
    navigator.serviceWorker.addEventListener('controllerchange',()=>checkOffline(ready))
  } catch {
    clearTimeout(timer)
    setOfflineReady(false)
  }
}
prepare()
