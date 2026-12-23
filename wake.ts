// La scelta resta in memoria. Solo un WakeLockSentinel valido conferma il blocco.
export function setupWakeLock(button: HTMLButtonElement, status: HTMLElement) {
  let wanted = false
  let held: WakeLockSentinel | undefined
  let generation = 0
  let away = false
  let releasing: WakeLockSentinel | undefined
  const visible = () => !away && document.visibilityState === 'visible'

  function show(message: string) {
    button.setAttribute('aria-pressed',String(wanted))
    button.dataset.active = String(message === 'Attivo')
    button.setAttribute('aria-label','Mantieni schermo acceso: '+message)
    button.title = 'Mantieni schermo acceso: '+message
    status.textContent = message
  }
  if (!window.isSecureContext || !navigator.wakeLock?.request) {
    button.disabled = true
    show(window.isSecureContext ? 'Non disponibile' : 'Contesto non sicuro')
    return
  }

  function release(lock: WakeLockSentinel) {
    if (lock.released || releasing === lock) return
    if (held === lock) releasing = lock
    void lock.release().catch(()=>{
      if (releasing === lock) releasing = undefined
      if (held === lock && !lock.released) show('Rilascio fallito')
    })
  }

  async function update() {
    const attempt = ++generation
    if (!wanted || !visible()) {
      if (held && !held.released) {
        show('In rilascio')
        release(held)
      } else show(wanted ? 'Sospeso' : 'Disattivato')
      return
    }
    if (held && !held.released) {
      show(releasing === held ? 'In rilascio' : 'Attivo')
      return
    }
    show('In attesa')
    try {
      const lock = await navigator.wakeLock.request('screen')
      if (attempt !== generation || !wanted || !visible()) {
        release(lock)
        return
      }
      if (lock.released) {
        show('Sospeso')
        return
      }
      held = lock
      lock.addEventListener('release',()=>{
        if (held !== lock) return
        held = undefined
        const manual = releasing === lock
        releasing = undefined
        if (manual && wanted && visible()) {
          void update()
          return
        }
        show(wanted ? 'Sospeso' : 'Disattivato')
      },{once:true})
      show('Attivo')
    } catch {
      if (attempt === generation) show(visible() ? 'Richiesta rifiutata' : 'Sospeso')
    }
  }

  button.onclick = () => {
    wanted = !wanted
    void update()
  }
  document.addEventListener('visibilitychange',update)
  window.addEventListener('pagehide',()=>{ away = true; void update() })
  window.addEventListener('pageshow',()=>{
    if (away) { away = false; void update() }
  })
  show('Disattivato')
}
