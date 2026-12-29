// I04 T01: only appended by the LAN test server to its private test shell.
// Never included in the official application or its packaging.
;(() => {
  const panel = document.createElement('output')
  panel.id = 'i04-observer'
  panel.setAttribute('aria-label','Diagnostica T01 (sola lettura)')
  panel.style.cssText = 'position:fixed;bottom:2px;left:2px;right:2px;z-index:2147483647;pointer-events:none;background:#13272b;color:#fff;font:11px/1.3 monospace;white-space:pre-wrap;padding:4px;opacity:.94'
  document.body.append(panel)
  // Volatile identity: a refresh necessarily creates a new token.
  const page = crypto.randomUUID().slice(0,8)
  const expected = 'chords-repertoire'
  let witness = '', lastReader = '', timer, stopped = false
  let previousScroll
  const sha = async bytes => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')
  function read() {
    return new Promise((resolve,reject) => {
      const request = indexedDB.open(expected)
      // No creation, migration, writes, or application API calls.
      request.onupgradeneeded = () => request.transaction.abort()
      let rejected = false
      request.onerror = () => reject(request.error)
      request.onblocked = () => { rejected = true; reject(Error('DB blocked')) }
      request.onsuccess = () => {
        const db = request.result
        if(rejected){db.close();return}
        let tx
        try {
          tx = db.transaction(['snapshots','state'],'readonly')
          const store = tx.objectStore('snapshots')
          const active=store.get('active'),prev=store.get('previous'),pending=store.get('pending')
          const high=tx.objectStore('state').get('highWater')
          tx.oncomplete=()=>{db.close();resolve({active:active.result,prev:prev.result,pending:pending.result,high:high.result})}
          tx.onabort=()=>{db.close();reject(tx.error||Error('Transaction aborted'))}
        } catch(e) { db.close();reject(e) }
      }
    })
  }
  function ui() {
    const main = document.querySelector('main'), article = main?.querySelector('article')
    const ref = history.state?.chordsViewerSong
    const reading = !!main && !main.hidden
    return {reading,library:!document.querySelector('#catalog')?.hidden,
      play:document.querySelector('#play')?.dataset.active==='true',
      transpose:document.querySelector('#reset')?.textContent?.trim()||'?',
      speed:document.querySelector('#speedReset')?.textContent||document.querySelector('input[type=range]')?.value||'?',
      ref:ref && typeof ref.songId==='string' && typeof ref.collectionId==='string'?ref.collectionId+'/'+ref.songId:'',
      article:reading?article?.textContent||'':'',y:Math.round(scrollY)}
  }
  const short = record => record?.manifest?.repertoireRevision ?? '—'
  async function sample() {
    if(stopped)return
    if(document.hidden){timer=setTimeout(sample,1000);return}
    try {
      const before=ui()
      const s=await read()
      const p=s.pending?.manifest
      const valid=!!p && p.repertoireRevision===s.high?.revision && p.snapshot?.sha256===s.high?.sha256 &&
        s.pending.bytes instanceof Uint8Array && s.pending.bytes.byteLength===p.snapshot.bytes &&
        await sha(s.pending.bytes)===p.snapshot.sha256
      const after=ui()
      const text=after.reading?await sha(new TextEncoder().encode(after.article)):''
      // The sampling witness is not a storage operation: it certifies that a
      // complete pending record and matching reader state were seen during one read-only transaction.
      if(valid && before.reading && after.reading && before.ref && before.ref===after.ref &&
         before.article===after.article && before.transpose===after.transpose && before.play && after.play &&
         !document.hidden) {
        witness='STAGING LETTORE OK p='+p.repertoireRevision+' hw='+s.high.revision+' '+p.snapshot.sha256.slice(0,8)
      }
      if(after.reading) lastReader='Lettore '+(after.ref?.slice(-8)||'?')+' T='+after.transpose+' V='+after.speed+
        ' '+(after.play?'PLAY':'PAUSA')+' y='+after.y+(previousScroll!==undefined?' Δ'+(after.y-previousScroll):'')+' testo='+text.slice(0,8)
      previousScroll=after.reading?after.y:undefined
      panel.textContent='T01 pagina '+page+' '+(after.reading?'LETTURA':after.library?'LIBRERIA':'ALTRO')+
        '\nIDB A='+short(s.active)+' Prev='+short(s.prev)+' P='+short(s.pending)+(s.pending?(valid?'✓':'!'):'')+
        ' HW='+(s.high?.revision??'—')+'\n'+lastReader+(witness?'\n'+witness:'')
    } catch { panel.textContent='T01 pagina '+page+' · storage non ancora leggibile' }
    if(!stopped)timer=setTimeout(sample,1000)
  }
  window.addEventListener('pagehide',()=>{stopped=true;clearTimeout(timer)})
  window.addEventListener('pageshow',e=>{if(e.persisted && stopped){stopped=false;void sample()}})
  void sample()
})()
