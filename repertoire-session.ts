import { openRepertoireDB, readRepertoireStartup, activateRepertoireSnapshot, rollbackRepertoireSnapshot,
  type RepertoireHighWater, type RepertoireStartup, type ActivationResult, type RollbackResult } from './repertoire-store.ts'
import { createRepertoireSync, persistentRepertoireTransport } from './repertoire-sync.ts'
import type { createRepertoireLoader } from './repertoire-loader.ts'

type Loader = ReturnType<typeof createRepertoireLoader>
type SessionLoader<S> = {identity(): RepertoireHighWater | undefined; adoptPersisted(snapshot: S, id: RepertoireHighWater): boolean}
export type RepertoireSessionStorage<S = import('./repertoire.ts').RepertoireSnapshot> = {
  read(): Promise<RepertoireStartup<S>>
  activate(id: RepertoireHighWater, guard: () => boolean): Promise<ActivationResult>
  rollback(id: RepertoireHighWater, guard: () => boolean): Promise<RollbackResult>
}
type Sync = ReturnType<typeof createRepertoireSync>
export type RepertoireSessionHooks = {
  safe(): boolean
  adopted(): void
  changed(): void
  notifyPeers(): void
}

export function nativeRepertoireSessionStorage(): RepertoireSessionStorage {
  async function withDB<T>(task: (db: IDBDatabase) => Promise<T>): Promise<T> {
    const db = await openRepertoireDB()
    try { return await task(db) } finally { db.close() }
  }
  return {
    read: () => withDB(db => readRepertoireStartup(db)),
    activate: (id, guard) => withDB(db => activateRepertoireSnapshot(db, id, guard)),
    rollback: (id, guard) => withDB(db => rollbackRepertoireSnapshot(db, id, guard))
  }
}

export function createRepertoireSession<S>(loader: SessionLoader<S>, storage: RepertoireSessionStorage<S>, sync: Sync, hooks: RepertoireSessionHooks) {
  let previous: RepertoireHighWater | undefined
  let pending = false, localKnown = false
  let localStatus = 'Verifica copia locale…', remoteStatus = 'Verifica remota non ancora eseguita'
  let rollbackTarget: RepertoireHighWater | undefined
  let rollbackStatus = ''
  let suppressPromotion = false
  let queued = false, checking: Promise<void> | undefined
  let refreshing: Promise<void> | undefined

  function describe(state: RepertoireStartup<S>) {
    previous = state.previousIdentity
    pending = !!state.pendingPresent
    localKnown = !state.issues.includes('storage-unavailable')
    const inUse = loader.identity(), rev = inUse?.revision
    const selected = state.selectedIdentity
    const differs = selected && (selected.revision !== rev || selected.sha256 !== inUse?.sha256)
    localStatus = (rev === undefined ? 'Snapshot incorporato in uso' : 'Revisione in uso: ' + rev) +
      (pending ? ' · aggiornamento in attesa della libreria' : differs ?
        ' · revisione ' + selected.revision + ' pronta al ritorno in libreria' : '') +
      (state.issues.length ? ' · verifica locale: ' + state.issues.join(', ') : '')
  }

  // Read before acting and re-read after a transaction. The gate is evaluated
  // both after awaits and synchronously inside the final IDB write callback.
  // Never replace a live reader even if a different tab commits meanwhile.
  async function reconcile() {
    let state = await storage.read()
    describe(state)
    if (!localKnown) {
      if (rollbackTarget) { rollbackTarget = undefined; rollbackStatus = 'Ripristino non riuscito: storage indisponibile' }
      return
    }
    if (!hooks.safe()) return
    const target = rollbackTarget
    if (target) {
      const result = await storage.rollback(target, hooks.safe)
      if (result === 'deferred') return
      rollbackTarget = undefined
      if (result === 'rolled-back') hooks.notifyPeers()
      if (result === 'pending') {
        // A refused rollback must not itself cause promotion. Resume normal
        // promotion only at the next explicit return to the library.
        suppressPromotion = true
        rollbackStatus = 'Ripristino non eseguito: aggiornamento in attesa'
      } else {
        rollbackStatus = result === 'rolled-back' ? 'Repertorio precedente ripristinato' :
          result === 'unchanged' ? 'Repertorio precedente già in uso' : 'Ripristino non eseguito: copia precedente cambiata o assente'
      }
      state = await storage.read()
      describe(state)
    } else if (!suppressPromotion && state.pending && state.highWater) {
      const result = await storage.activate(state.highWater, () => hooks.safe() && !rollbackTarget && !suppressPromotion)
      if (result === 'activated') hooks.notifyPeers()
      if (result === 'deferred') return
      state = await storage.read()
      describe(state)
    }
    // A validated snapshot can remain pinned in another tab or during a
    // newly opened song. Do not adopt on an unsafe view, even after commit.
    if (hooks.safe() && state.snapshot && state.selectedIdentity &&
        loader.adoptPersisted(state.snapshot, state.selectedIdentity)) hooks.adopted()
    describe(state)
  }

  function check(): Promise<void> {
    queued = true
    if (checking) return checking
    checking = Promise.resolve().then(async () => {
      while (queued) {
        queued = false
        try { await reconcile() }
        catch {
          localKnown = false
          if (rollbackTarget) { rollbackTarget = undefined; rollbackStatus = 'Ripristino non riuscito: copia in uso conservata' }
          localStatus = 'Verifica locale non riuscita · copia in uso conservata'
        }
        hooks.changed()
      }
    }).finally(() => {
      checking = undefined
      if (queued) void check()
      hooks.changed()
    })
    hooks.changed()
    return checking
  }

  function refresh(manual = false): Promise<void> {
    if (refreshing) return refreshing
    const attempt = sync.refresh(manual)
    if (sync.busy()) remoteStatus = 'Aggiornamento repertorio in corso…'
    refreshing = attempt.then(async result => {
      if (result === 'staged') {
        remoteStatus = 'Snapshot verificato e scaricato'
        hooks.notifyPeers()
      } else if (result === 'unchanged') remoteStatus = 'Repertorio remoto già acquisito'
      else if (result === 'obsolete') remoteStatus = 'Revisione remota obsoleta ignorata'
      else if (result === 'offline') remoteStatus = 'Offline · copia locale conservata'
      else if (result === 'error') remoteStatus = 'Aggiornamento non riuscito · copia in uso conservata'
      await check()
    }).finally(() => { refreshing = undefined; hooks.changed() })
    hooks.changed()
    return refreshing
  }

  function requestRollback(expected: RepertoireHighWater) {
    if (!localKnown || !previous || previous.revision !== expected.revision || previous.sha256 !== expected.sha256) {
      rollbackStatus = 'Ripristino non eseguito: copia precedente non verificata'
    } else if (pending) {
      rollbackStatus = 'Ripristino non eseguito: aggiornamento in attesa'
    } else if (!rollbackTarget) {
      rollbackTarget = { ...expected }
      rollbackStatus = 'Ripristino richiesto · torna alla libreria'
      void check()
    }
    hooks.changed()
  }

  function libraryEntered() {
    suppressPromotion = false
    return check()
  }

  return { check, refresh, requestRollback, libraryEntered,
    status: () => ({
      localStatus, remoteStatus, rollbackStatus, previous: previous && { ...previous }, pending, localKnown,
      rollbackQueued: !!rollbackTarget, busy: !!refreshing || sync.busy(), checking: !!checking
    })
  }
}

// Browser wiring is only instantiated for an explicitly configured data URL.
export function setupRepertoireSession(loader: Loader, baseUrl: string, hooks: Omit<RepertoireSessionHooks,'notifyPeers'>) {
  return wireRepertoireSession(loader,nativeRepertoireSessionStorage(),persistentRepertoireTransport(baseUrl),hooks,'chords-repertoire-v1')
}

export function wireRepertoireSession<S>(loader: SessionLoader<S>, storage: RepertoireSessionStorage<S>,
    transfer: Parameters<typeof createRepertoireSync>[0], hooks: Omit<RepertoireSessionHooks,'notifyPeers'>, channelName: string) {
  let channel: BroadcastChannel | undefined
  try { channel = new BroadcastChannel(channelName) } catch { /* Event checks remain available. */ }
  const session = createRepertoireSession(loader, storage,
    createRepertoireSync(transfer, () => navigator.onLine), {
      ...hooks, notifyPeers: () => { try { channel?.postMessage('changed') } catch { /* Local state is authoritative. */ } }
    })
  if (channel) channel.onmessage = event => {
    if (event.data === 'changed') void session.check()
  }
  window.addEventListener('online', () => void session.refresh())
  window.addEventListener('offline', () => void session.check())
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) void session.refresh()
  })
  // Closing on pagehide would break a page restored from the back-forward
  // cache. The channel belongs to the document and is released on destruction.
  window.addEventListener('pageshow', event => { if (event.persisted) void session.refresh() })
  return session
}
