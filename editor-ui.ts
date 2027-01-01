import type {SongRef} from './collections'
import {metadata,type Song} from './metadata'
import {renderCrd} from './reader-render'
import type {Notation} from './music'
import {acquireGitCrd,saveGitCrd,type GitCrd,type GitRequest} from './editor-github'
import {rebuildCrd,sameCrd} from './editor-source'

type Repertoire={resolve(ref:SongRef):{song:Song;raw:string}|undefined;identity():{revision:number;sha256:string}|undefined}
type Overlay={raw:string;gitSha:string;revision:string}
const identity=(ref:SongRef)=>ref.collectionId+'/'+ref.songId
function button(parent:HTMLElement,label:string,fn:()=>void){
  const element=document.createElement('button')
  element.type='button';element.textContent=label;element.onclick=fn
  parent.append(element)
  return element
}
function messageDialog(question:string,confirm:()=>void){
  if(document.querySelector('.crd-confirm[open]'))return
  const dialog=document.createElement('dialog')
  dialog.className='crd-confirm'
  const text=document.createElement('p');text.textContent=question
  const actions=document.createElement('div');actions.className='crd-toolbar'
  button(actions,'Continua a modificare',()=>dialog.close())
  button(actions,'Esci senza salvare',()=>{dialog.close();confirm()})
  dialog.append(text,actions)
  dialog.onclose=()=>dialog.remove()
  document.body.append(dialog);dialog.showModal()
}
export function setupCrdEditor(options:{
  repertoire:Repertoire;request:GitRequest;allowed:()=>boolean;notation:()=>Notation;
  onSaved:()=>void;reauthenticate?:(token:string)=>Promise<void>
}){
  const overlay=new Map<string,Overlay>()
  const dialog=document.createElement('dialog')
  dialog.id='crdEditor';dialog.setAttribute('aria-label','Editor testuale CRD')
  const header=document.createElement('div');header.className='crd-editor-top'
  const back=button(header,'‹ Lettore',()=>requestClose())
  const heading=document.createElement('h2');heading.textContent='Modifica brano'
  const save=button(header,'Salva',()=>void performSave())
  save.className='crd-primary'
  const status=document.createElement('p');status.className='crd-editor-status'
  status.setAttribute('role','status')
  const tools=document.createElement('div');tools.className='crd-toolbar crd-tabs'
  const textTab=button(tools,'Testo',()=>setTab('text'))
  const previewTab=button(tools,'Anteprima',()=>setTab('preview'))
  const panels=document.createElement('div');panels.className='crd-panels'
  const left=document.createElement('div');left.className='crd-pane'
  const editLabel=document.createElement('label')
  editLabel.textContent='Sorgente CRD';editLabel.htmlFor='crdText'
  const textarea=document.createElement('textarea')
  textarea.id='crdText';textarea.spellcheck=false;textarea.autocapitalize='off'
  textarea.autocomplete='off';textarea.setAttribute('autocorrect','off')
  const integrity=document.createElement('p')
  integrity.id='crdIntegrity';integrity.setAttribute('role','status')
  textarea.setAttribute('aria-describedby',integrity.id)
  left.append(editLabel,textarea)
  const right=document.createElement('div');right.className='crd-pane crd-preview'
  const previewTitle=document.createElement('h3')
  const previewMeta=document.createElement('small')
  const previewWarnings=document.createElement('aside')
  previewWarnings.setAttribute('role','status')
  const previewBody=document.createElement('article')
  right.append(previewTitle,previewMeta,previewWarnings,previewBody)
  panels.append(left,right)
  const actions=document.createElement('div');actions.className='crd-toolbar'
  const load=button(actions,'Apri versione Git corrente',()=>{void reloadGit()})
  const compare=document.createElement('label')
  compare.textContent='Versione Git corrente (sola lettura)'
  const remoteText=document.createElement('textarea')
  remoteText.readOnly=true;remoteText.spellcheck=false
  compare.append(remoteText);compare.hidden=true
  const auth=document.createElement('div');auth.className='crd-toolbar'
  const token=document.createElement('input')
  token.type='password';token.autocomplete='off';token.setAttribute('aria-label','Token GitHub')
  const access=button(auth,'Accedi di nuovo',()=>void reauthenticate())
  auth.hidden=true
  const connection=document.createElement('p');connection.setAttribute('role','status')
  const copy=button(actions,'Copia bozza',()=>{
    if(!navigator.clipboard){textarea.focus();textarea.select();status.textContent='Seleziona e copia il testo della bozza';return}
    void navigator.clipboard.writeText(textarea.value).then(
      ()=>{status.textContent='Bozza copiata negli appunti'},
      ()=>{textarea.focus();textarea.select();status.textContent='Seleziona e copia il testo della bozza'}
    )
  })
  const check=button(actions,'Verifica esito',()=>{void verifyPending()})
  dialog.append(header,status,integrity,tools,panels,actions,compare,connection,auth)
  document.body.append(dialog)
  let base:GitCrd|undefined
  let pending:GitCrd|undefined
  let opened:SongRef|undefined
  let song:Song|undefined
  let busy=false,blocked=false,uncertain=false
  let tab:'text'|'preview'='text'
  let enteredHistory=false, leaving=false
  function dirty(){return !!base && textarea.value!==base.original.text}
  function setTab(value:'text'|'preview'){
    tab=value;dialog.dataset.tab=value
    textTab.setAttribute('aria-pressed',String(value==='text'))
    previewTab.setAttribute('aria-pressed',String(value==='preview'))
  }
  setTab('text')
  // La verifica conservativa può essere costosa: ripeterla solo se cambia
  // la base o il testo, non a ogni evento di focus/rete.
  let checked:{base:GitCrd;text:string;error:string}|undefined
  function integrityError(){
    if(!base||!dirty()){checked=undefined;return ''}
    if(checked?.base===base&&checked.text===textarea.value)return checked.error
    let error=''
    try{rebuildCrd(base.original,textarea.value)}
    catch(cause){error=cause instanceof Error?cause.message:'Ricostruzione non sicura'}
    checked={base,text:textarea.value,error}
    return error
  }
  function refresh(){
    const error=integrityError()
    integrity.hidden=!error
    if(integrity.textContent!==error)integrity.textContent=error
    textarea.setAttribute('aria-invalid',String(!!error))
    save.disabled=!base||!dirty()||!!error||busy||blocked||uncertain||!options.allowed()
    load.hidden=!pending && !blocked
    check.hidden=!uncertain
    load.disabled=busy||!options.allowed()||uncertain
    check.disabled=busy||!options.allowed()
    copy.hidden=!base
    back.disabled=busy||leaving
    compare.hidden=!pending
    remoteText.value=pending?.original.text??''
    load.textContent=pending?'Apri versione Git corrente':'Rileggi versione Git corrente'
    const allowed=options.allowed()
    connection.textContent=allowed?'':navigator.onLine?'Sessione amministrativa non disponibile; la bozza resta locale.':'Offline; la bozza resta locale.'
    auth.hidden=!dialog.open||allowed||!navigator.onLine||!options.reauthenticate
    // Non esporre campi credenziali fuori dalla riattivazione esplicita dell'editor.
    if(auth.hidden){token.value='';token.remove()}
    else if(!token.isConnected)auth.prepend(token)
    token.disabled=access.disabled=busy
    textarea.readOnly=!base||busy||uncertain
  }
  function preview(){
    if(!base||!song)return
    const values=metadata(song.path,textarea.value)
    const display={...song,artist:undefined,key:undefined,...values}
    const result=renderCrd(previewBody,display,textarea.value,0,options.notation())
    previewTitle.textContent=result.title
    previewMeta.textContent=[display.artist,display.key].filter(Boolean).join(' · ')
    previewWarnings.textContent=result.warnings.length?
      'Da verificare (invariati) · '+result.warnings.join(', '):''
    if(!busy&&!blocked&&!uncertain)status.textContent=dirty()?'Modifiche locali non salvate':'Sorgente Git verificato'
    refresh()
  }
  textarea.addEventListener('input',preview)
  window.addEventListener('online',refresh)
  window.addEventListener('offline',refresh)
  document.addEventListener('visibilitychange',refresh)
  dialog.addEventListener('focusin',refresh)
  async function reauthenticate(){
    if(!options.reauthenticate||busy||!token.value.trim())return
    const secret=token.value.trim();token.value=''
    busy=true;refresh()
    try{
      await options.reauthenticate(secret)
      if(!base&&!pending&&opened&&song){
        const resolved=options.repertoire.resolve(opened)
        if(resolved)await loadGit(opened,resolved.raw)
      }
    }catch(error){status.textContent=error instanceof Error?error.message:'Accesso non riuscito'}
    finally{busy=false;refresh()}
  }
  async function loadGit(ref:SongRef,snapshotRaw:string){
    busy=true;base=undefined;pending=undefined;blocked=false;uncertain=false
    status.textContent='Acquisizione sorgente Git e verifica identità…';refresh()
    try{
      const data=await acquireGitCrd(options.request,ref,snapshotRaw)
      if(!opened||identity(opened)!==identity(ref))return
      pending=data
      if(data.snapshotDiffers){
        textarea.value=snapshotRaw
        status.textContent='Il repertorio visualizzato differisce da GitHub (anche nei terminatori di riga). Apri consapevolmente la versione corrente per modificarla.'
      }else await acceptGit()
    }catch(error){blocked=true;status.textContent=error instanceof Error?error.message:'Sorgente Git non disponibile'}
    finally{busy=false;refresh()}
  }
  async function reloadGit(){
    if(busy)return
    if(pending){await acceptGit();return}
    if(!options.allowed())return
    if(!base){
      const resolved=opened&&options.repertoire.resolve(opened)
      if(opened&&resolved)await loadGit(opened,resolved.raw)
      return
    }
    busy=true;refresh()
    try{pending=await acquireGitCrd(options.request,base.ref,textarea.value)}
    catch(error){status.textContent=error instanceof Error?error.message:'GitHub non disponibile'}
    finally{busy=false;refresh()}
    if(pending){status.textContent='Confronta la bozza con la versione Git corrente prima di aprirla.';refresh()}
  }
  async function acceptGit(){
    if(!pending)return
    if(base&&dirty()){
      messageDialog('Abbandonare la bozza e aprire il contenuto attuale di GitHub?',()=>{
        const next=pending;pending=undefined
        if(next){base=next;textarea.value=next.original.text;blocked=false;uncertain=false;preview()}
      })
      return
    }
    const next=pending;pending=undefined;base=next
    textarea.value=next.original.text;blocked=false;uncertain=false
    preview();textarea.focus()
  }
  async function performSave(){
    if(!base||busy||blocked||uncertain||!options.allowed()||!dirty())return
    const selected=base,submitted=textarea.value
    if(integrityError()){refresh();return}
    busy=true;status.textContent='Salvataggio GitHub in corso…';refresh()
    try{
      const result=await saveGitCrd(options.request,selected,submitted)
      if(result.status==='saved'||result.status==='unchanged'){
        base=result.current;textarea.value=result.current.original.text
        overlay.set(identity(selected.ref),{raw:new TextDecoder('utf-8',{fatal:true}).decode(result.current.bytes),gitSha:result.current.blobSha,
          revision:JSON.stringify(options.repertoire.identity())})
        options.onSaved()
        status.textContent='Salvato su GitHub. Aggiornamento del repertorio in attesa.'
      }else{
        uncertain=true
        status.textContent='Esito non confermato: '+result.message+'. Non ripetere il salvataggio.'
      }
    }catch(error){
      blocked=options.allowed()
      status.textContent=error instanceof Error?error.message:'Salvataggio bloccato; bozza conservata'
    }finally{busy=false;refresh()}
  }
  async function verifyPending(){
    if(!base||busy||!uncertain||!options.allowed())return
    const original=base
    busy=true;status.textContent='Verifica della sorgente remota…';refresh()
    try{
      const remote=await acquireGitCrd(options.request,original.ref,textarea.value)
      const desired=rebuildCrd(original.original,textarea.value)
      if(remote.path===original.path && remote.configuration===original.configuration && sameCrd(remote.bytes,desired)){
        uncertain=false;blocked=false;base=remote;textarea.value=remote.original.text
        overlay.set(identity(original.ref),{raw:new TextDecoder('utf-8',{fatal:true}).decode(remote.bytes),gitSha:remote.blobSha,
          revision:JSON.stringify(options.repertoire.identity())})
        options.onSaved()
        status.textContent='Contenuto presente su GitHub e verificato; attribuzione del tentativo non determinabile.'
      }else{
        blocked=true;uncertain=false;pending=remote
        status.textContent='La versione Git corrente è diversa: confronta e riapri esplicitamente.'
      }
    }catch(error){status.textContent='Verifica non riuscita: '+(error instanceof Error?error.message:'riprova la verifica')}
    finally{busy=false;refresh()}
  }
  function close(){
    if(!dialog.open)return
    dialog.close();base=undefined;pending=undefined;opened=undefined;song=undefined;checked=undefined
    busy=false;blocked=false;uncertain=false;enteredHistory=false;leaving=false;token.value='';token.remove();auth.hidden=true;textarea.value='';remoteText.value=''
  }
  function leave(){
    if(enteredHistory&&history.state?.crdEditor){
      // Lasciare aperto il dialogo fino al popstate: il lettore sottostante
      // non deve ripristinare il brano, le preferenze o la posizione.
      leaving=true;refresh();history.back()
    }else close()
  }
  function requestClose(){
    if(busy||leaving)return
    if(dirty())messageDialog('Le modifiche CRD non salvate andranno perse.',leave)
    else leave()
  }
  dialog.addEventListener('cancel',event=>{event.preventDefault();requestClose()})
  window.addEventListener('popstate',event=>{
    if(!dialog.open)return
    event.stopImmediatePropagation()
    if(leaving){close();return}
    if(history.state?.crdEditor)return
    if(busy||dirty()){
      history.pushState({...history.state,crdEditor:true},'',location.href)
      if(!busy)messageDialog('Le modifiche CRD non salvate andranno perse.',()=>{
        leave()
      })
    }else close()
  },true)
  window.addEventListener('beforeunload',event=>{
    if(dialog.open && (dirty()||busy)){event.preventDefault();event.returnValue=true}
  })
  function open(ref:SongRef,resolved:{song:Song;raw:string}){
    if(dialog.open||!options.allowed())return
    opened={...ref};song=resolved.song;textarea.value=''
    dialog.showModal();setTab('text')
    try{
      history.pushState({...history.state,crdEditor:true},'',location.href)
      enteredHistory=true
    }catch{enteredHistory=false}
    void loadGit(ref,resolved.raw)
  }
  function reconcile(){
    const revision=JSON.stringify(options.repertoire.identity())
    for(const [key,data] of overlay)if(data.revision!==revision)overlay.delete(key)
  }
  function hasOverlay(ref:SongRef){
    reconcile()
    return overlay.has(identity(ref))
  }
  function get(ref:SongRef,resolved:{song:Song;raw:string}|undefined){
    if(!resolved)return undefined
    const key=identity(ref),data=overlay.get(key)
    if(!data)return resolved
    const revision=JSON.stringify(options.repertoire.identity())
    if(revision!==data.revision){
      overlay.delete(key)
      return resolved
    }
    if(resolved.raw===data.raw){overlay.delete(key);return resolved}
    return {...resolved,raw:data.raw,song:{...resolved.song,artist:undefined,key:undefined,...metadata(resolved.song.path,data.raw)}}
  }
  return {open,get,hasOverlay,reconcile,refresh,opened:()=>dialog.open,dirty}
}
