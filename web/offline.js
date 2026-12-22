const status = document.querySelector('#offline')
const unavailable = 'Offline non disponibile'
const notice = document.createElement('small')
notice.setAttribute('role','status')
notice.style.display = 'block'
status.after(notice)

function monitor(registration) {
  function show() {
    notice.textContent = registration.waiting && registration.active
      ? 'Aggiornamento pronto. Chiudi tutte le finestre di Chords Viewer e riapri.'
      : ''
  }
  function watch() {
    const worker = registration.installing
    if (!worker) return
    const upgrading = !!registration.active
    worker.addEventListener('statechange',()=>{
      if (worker.state === 'redundant' && !registration.waiting) {
        if (upgrading) notice.textContent = 'Aggiornamento non riuscito. Versione attuale mantenuta.'
        else status.textContent = unavailable
      } else show()
    })
  }
  registration.addEventListener('updatefound',watch)
  watch()
  show()
  async function check() {
    if (!registration.active || registration.installing) return
    try {
      await registration.update()
      if (!registration.installing) show()
    } catch {
      if (!registration.waiting) notice.textContent = 'Verifica aggiornamenti non riuscita.'
    }
  }
  window.addEventListener('online',check)
  if (navigator.onLine && !registration.waiting) check()
}

async function prepare() {
  if (!window.isSecureContext || !('serviceWorker' in navigator)) {
    status.textContent = unavailable
    return
  }
  status.textContent = 'Preparazione offline…'
  const timer = setTimeout(()=>{ status.textContent = unavailable },15000)
  try {
    const registration = await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
    if (registration.scope !== new URL('./',location.href).href) throw Error('Ambito inatteso')
    monitor(registration)
    const ready = await navigator.serviceWorker.ready
    if (ready.scope !== registration.scope) throw Error('Ambito inatteso')
    const channel = new MessageChannel()
    channel.port1.onmessage = ({data})=>{
      clearTimeout(timer)
      status.textContent = data ? 'Disponibile offline' : unavailable
      channel.port1.close()
    }
    ready.active.postMessage('offline-check',[channel.port2])
  } catch {
    clearTimeout(timer)
    status.textContent = unavailable
  }
}
prepare()
