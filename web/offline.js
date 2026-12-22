const status = document.querySelector('#offline')
const unavailable = 'Offline non disponibile'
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
    if (!registration.active && registration.installing) {
      const worker = registration.installing
      worker.addEventListener('statechange',()=>{
        if (worker.state === 'redundant' && !registration.active) status.textContent = unavailable
      })
    }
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
