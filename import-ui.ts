// #76 v0.8.5 — Sottovista importazione singola; dati esclusivamente in memoria.
import {metadata,type Song} from './metadata.ts'
import {renderCrd} from './reader-render.ts'
import type {Notation} from './music'
import type {GitRequest} from './editor-github'
import {canonicalImportName,inspectImport,checkImport,createImport,verifyImport,
  type ImportFile,type ImportCheck,type ImportOutcome} from './import-crd.ts'

type Collection={collectionId:string;label:string;catalog:readonly Song[]}
type Repertoire={collections():readonly Collection[]}
function action(parent:HTMLElement,label:string,fn:()=>void) {
  const button=document.createElement('button');button.type='button';button.textContent=label
  button.onclick=fn;parent.append(button);return button
}
function field(parent:HTMLElement,label:string,input:HTMLElement){
  const node=document.createElement('label')
  const description=document.createElement('span');description.textContent=label
  node.append(description,input);parent.append(node);return node
}
export function setupCrdImport(options:{
  anchor:HTMLElement;repertoire:Repertoire;selected:()=>string;
  allowed:()=>boolean;request:GitRequest;reauthenticate?:(token:string)=>Promise<void>;
  displayCollection?:(id:string)=>string|undefined;
  notation:()=>Notation;inLibrary:()=>boolean
}) {
  const entry=action(options.anchor,'Importa brano',()=>open())
  entry.id='importCrd';entry.hidden=true
  const dialog=document.createElement('dialog');dialog.id='crdImport'
  dialog.setAttribute('aria-label','Importazione singolo brano')
  const heading=document.createElement('h2');heading.textContent='Importa brano'
  const controls=document.createElement('div');controls.className='crd-import-actions'
  const exit=action(controls,'‹ Libreria',()=>requestClose())
  const select=document.createElement('input');select.type='file'
  select.accept='.crd,.cho,.chopro,.chordpro'
  select.setAttribute('aria-label','Seleziona file ChordPro o CRD')
  const sourceName=document.createElement('p');sourceName.setAttribute('role','status')
  const filename=document.createElement('input');filename.type='text'
  filename.autocomplete='off';filename.spellcheck=false
  const nameLabel=field(dialog,'Nome file di destinazione',filename)
  const target=document.createElement('select');target.setAttribute('aria-label','Raccolta di destinazione')
  const destLabel=field(dialog,'Raccolta di destinazione',target)
  const preview=document.createElement('section');preview.className='crd-import-preview'
  const title=document.createElement('h3')
  const details=document.createElement('small')
  const body=document.createElement('article')
  const musical=document.createElement('p');musical.setAttribute('role','status')
  preview.append(title,details,musical,body)
  const notice=document.createElement('p');notice.className='crd-import-notice'
  notice.setAttribute('role','status');notice.setAttribute('aria-live','polite')
  const duplicates=document.createElement('div');duplicates.className='crd-import-confirm'
  const acknowledge=document.createElement('input');acknowledge.type='checkbox'
  acknowledge.setAttribute('aria-label','Confermo di importare nonostante gli omonimi')
  field(duplicates,'Confermo di importare nonostante gli omonimi',acknowledge)
  const rights=document.createElement('input');rights.type='checkbox'
  rights.setAttribute('aria-label','Confermo diritti di caricamento utilizzo e distribuzione')
  const consent=field(dialog,'Confermo di disporre dei diritti per caricamento, utilizzo e distribuzione di questo file nella raccolta selezionata.',rights)
  const buttons=document.createElement('div');buttons.className='crd-import-actions'
  const verify=action(buttons,'Verifica file e destinazione',()=>void verifySelected())
  const submit=action(buttons,'Importa e distribuisci',()=>void importSelected())
  submit.className='crd-import-submit'
  const check=action(buttons,'Verifica esito',()=>void verifyUncertain())
  const availability=action(buttons,'Verifica disponibilità',()=>verifyAvailability())
  const next=action(buttons,'Nuova importazione',()=>{reset();refresh();select.focus()})
  const auth=document.createElement('div');auth.className='crd-import-auth'
  const password=document.createElement('input');password.type='password'
  password.autocomplete='off';password.setAttribute('aria-label','Token GitHub importazione')
  const login=action(auth,'Accedi di nuovo',()=>void reauthenticate())
  dialog.append(heading,controls,field(document.createElement('div'),'File locale',select),
    sourceName,nameLabel,destLabel,preview,notice,duplicates,consent,buttons,auth)
  document.body.append(dialog)

  let selected:ImportFile|undefined,verified:ImportCheck|undefined
  let outcome:ImportOutcome|undefined
  let busy=false,uncertain=false,finished=false,entered=false,leaving=false
  let pendingConfirmation=false
  let priorIds=new Set<string>()
  const describe=(message:string)=>{notice.textContent=message}
  function invalidate(){
    if(busy||uncertain)return
    verified=undefined;outcome=undefined;uncertain=false
    rights.checked=false;acknowledge.checked=false
    describe(selected?'File selezionato. Verifica nuovamente file, nome e raccolta.':'Seleziona un file locale.')
    refresh()
  }
  function refresh(){
    entry.hidden=!options.allowed()||!options.inLibrary()
    if(!dialog.open)return
    const allowed=options.allowed()
    verify.disabled=busy||!selected||!allowed||finished||uncertain
    submit.disabled=busy||!allowed||!verified||!rights.checked||
      (!!verified.warnings.length&&!acknowledge.checked)||uncertain||finished
    check.hidden=!uncertain;check.disabled=busy||!allowed
    availability.hidden=!finished;availability.disabled=busy
    next.hidden=!finished;next.disabled=busy||!allowed
    duplicates.hidden=!verified?.warnings.length
    auth.hidden=allowed||!navigator.onLine||!options.reauthenticate
    if(auth.hidden){password.value='';password.remove()}
    else if(!password.isConnected)auth.prepend(password)
    login.disabled=busy
    exit.disabled=busy
    select.disabled=busy||finished||uncertain
    filename.disabled=busy||finished||uncertain
    target.disabled=busy||finished||uncertain
    rights.disabled=busy||finished||uncertain
    acknowledge.disabled=busy||finished||uncertain
  }
  function showPreview(){
    preview.hidden=!selected
    if(!selected)return
    const name=canonicalImportName(filename.value)
    const value=metadata('songs/'+name,selected.text)
    const result=renderCrd(body,{id:'',...value},selected.text,0,options.notation())
    title.textContent=result.title
    details.textContent=[value.artist,value.key].filter(Boolean).join(' · ')
    musical.textContent=result.warnings.length?
      'Da verificare (non bloccante): '+result.warnings.join(', '):''
  }
  function reset(){
    selected=undefined;verified=undefined;outcome=undefined;busy=false
    uncertain=false;finished=false;pendingConfirmation=false;leaving=false;priorIds.clear()
    select.value='';filename.value='';sourceName.textContent=''
    target.replaceChildren()
    const rows=options.repertoire.collections()
    for(const item of rows)target.add(new Option(options.displayCollection?.(item.collectionId)??item.label,item.collectionId))
    target.value=options.selected()
    if(!target.value&&rows.length)target.value=rows[0].collectionId
    rights.checked=acknowledge.checked=false;preview.hidden=true
    describe('Seleziona un file locale. Nessuna scrittura prima della conferma.')
  }
  function open(){
    if(!options.allowed()||!options.inLibrary()||dialog.open)return
    if(!uncertain&&!finished)reset();dialog.showModal()
    if(history.state?.crdImport!==true){
      try{history.pushState({...history.state,crdImport:true},'');entered=true}
      catch{entered=false}
    }
    refresh();if(finished)verifyAvailability();(uncertain?check:finished?availability:select).focus()
  }
  select.onchange=async()=>{
    if(busy||finished||uncertain)return
    selected=undefined;invalidate()
    const file=select.files?.[0]
    if(!file){sourceName.textContent='';preview.hidden=true;return}
    busy=true;refresh()
    try {
      if(file.size>1024*1024)throw Error('Dimensione superiore a 1 MiB')
      const bytes=new Uint8Array(await file.arrayBuffer())
      const next=inspectImport(bytes,file.name)
      selected=next;filename.value=canonicalImportName(file.name)
      sourceName.textContent='File originale: '+file.name+' · '+bytes.length+' byte'
      showPreview();describe('Contenuto acquisito soltanto in memoria. Scegli la destinazione e verifica.')
    }catch(error){preview.hidden=true;sourceName.textContent='';describe(error instanceof Error?error.message:'File non valido')}
    busy=false;refresh()
  }
  filename.addEventListener('input',()=>{
    invalidate()
    if(selected){try{showPreview()}catch{preview.hidden=true}}
  })
  target.addEventListener('change',invalidate)
  rights.addEventListener('change',refresh)
  acknowledge.addEventListener('change',refresh)
  async function verifySelected(){
    if(busy||!selected||!options.allowed()||!target.value||finished||uncertain)return
    busy=true;verified=undefined
    describe('Verifica registri e inventario Git completo…');refresh()
    try {
      const current=await checkImport(options.request,selected,target.value,filename.value)
      if(!options.allowed())throw Error('Sessione amministrativa terminata')
      verified=current
      const warnings=current.warnings
      describe('Destinazione: '+current.path+'. '+(warnings.length?
        warnings.join('; ')+'. Conferma esplicitamente gli omonimi.':'Nessun duplicato bloccante rilevato.')+
        ' La pubblicazione del repertorio sarà automatica.')
      if(warnings.length)acknowledge.checked=false
    }catch(error){describe(error instanceof Error?error.message:'Verifica non completata')}
    finally{busy=false;refresh()}
  }
  async function importSelected(){
    if(!verified||busy||uncertain||finished||!options.allowed()||!rights.checked||
       (!!verified.warnings.length&&!acknowledge.checked))return
    const before=verified
    priorIds=new Set(options.repertoire.collections().find(x=>x.collectionId===before.inventory.collectionId)?.catalog
      .filter(song=>song.path==='songs/'+before.name).map(song=>song.id)??[])
    busy=true;describe('Creazione GitHub in corso. Non chiudere la schermata.');refresh()
    try{
      const answer=await createImport(options.request,before)
      outcome=answer
      if(answer.status==='created'){
        finished=true
        describe('Caricato su GitHub (commit '+answer.commit.slice(0,8)+'). Registrazione UUID e distribuzione in attesa.')
      }else{
        uncertain=true
        describe('Esito non confermato: '+answer.reason+'. Non ripetere l’importazione.')
      }
    }catch(error){
      verified=undefined;rights.checked=false;acknowledge.checked=false
      describe(error instanceof Error?error.message:'Importazione non riuscita; ripetere la verifica prima di tentare.')
    }finally{busy=false;refresh()}
  }
  async function verifyUncertain(){
    if(!verified||!uncertain||busy||!options.allowed())return
    busy=true;refresh()
    try{
      outcome=await verifyImport(options.request,verified)
      describe('Esito non confermato: '+outcome.reason)
    }catch(error){describe(error instanceof Error?error.message:'Verifica remota non disponibile')}
    finally{busy=false;refresh()}
  }
  async function reauthenticate(){
    if(!options.reauthenticate||!password.value.trim()||busy)return
    const value=password.value.trim();password.value=''
    busy=true;refresh()
    try{await options.reauthenticate(value);describe(uncertain?'Sessione ripristinata. Verifica l’esito remoto; non ripetere il PUT.':'Sessione ripristinata. Verifica prima di importare.')}
    catch(error){describe(error instanceof Error?error.message:'Accesso non riuscito')}
    finally{busy=false;refresh()}
  }
  function closeNow(){
    leaving=true;dialog.close();if(!uncertain&&!finished){selected=undefined;verified=undefined;outcome=undefined}
    if(entered){entered=false;try{history.replaceState(null,'')}catch{}}
    leaving=false;refresh();entry.focus({preventScroll:true})
  }
  function requestClose(){
    if(busy||leaving)return
    if(selected&&!finished&&!pendingConfirmation){
      pendingConfirmation=true
      const ok=window.confirm(uncertain?'Esito remoto incerto. Tornare alla Libreria mantenendo il blocco e la verifica in questa sessione?':'Abbandonare il file selezionato senza importarlo?')
      pendingConfirmation=false
      if(!ok)return
    }
    closeNow()
  }
  dialog.addEventListener('cancel',event=>{event.preventDefault();requestClose()})
  window.addEventListener('beforeunload',event=>{
    if(dialog.open&&selected&&!finished){event.preventDefault()}
  })
  window.addEventListener('popstate',event=>{
    if(!dialog.open||leaving)return
    event.stopImmediatePropagation()
    try{history.pushState({...history.state,crdImport:true},'');entered=true}catch{}
    requestClose()
  },true)
  window.addEventListener('online',refresh)
  window.addEventListener('offline',refresh)
  document.addEventListener('visibilitychange',refresh)
  function available(){
    if(!verified)return false
    const collection=options.repertoire.collections().find(x=>x.collectionId===verified?.inventory.collectionId)
    return !!collection?.catalog.some(song=>song.path==='songs/'+verified?.name&&!!song.id&&!priorIds.has(song.id))
  }
  function verifyAvailability(){
    if(!finished)return
    describe(available()?
      'Disponibile nel repertorio aggiornato. UUID assegnato dalla pipeline.':
      'Distribuzione non confermata nel repertorio attivo. Torna alla Libreria per consentire l’attivazione sicura dello snapshot; verifica gli aggiornamenti senza ripetere il PUT.')
  }
  function reconcile(){
    refresh()
    if(finished&&available())
      describe('Disponibile nel repertorio aggiornato. UUID assegnato dalla pipeline.')
  }
  return {refresh,reconcile,opened:()=>dialog.open}
}
