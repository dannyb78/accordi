import test from 'node:test'
import assert from 'node:assert/strict'
import {createRepertoireLoader} from './repertoire-loader.ts'
import {createRepertoireSession} from './repertoire-session.ts'
import {createRepertoireSync} from './repertoire-sync.ts'

const coll = n => [{collectionId:'11111111-1111-4111-8111-111111111111',label:'R'+n,catalog:[],sources:{}}]
const fixture = n => ({id:{revision:n,sha256:String(n).repeat(64)},snapshot:{
  schemaVersion:1,repertoireRevision:n,sourceRevision:'a'.repeat(40),collections:coll(n)
}})
const a=fixture(1), b=fixture(2), c=fixture(3)
function harness({active=a,previous,pending,safe=false}={}) {
  const state={active,previous,pending,safe,highWater:pending?.id ?? active?.id,activated:0,rolled:0,
    adopted:0,notified:0,reads:0,online:true,transfer:'unchanged',transferCalls:0}
  const loader=createRepertoireLoader(active?.snapshot.collections ?? coll(0),active?.id)
  const storage={
    async read(){
      state.reads++
      if(state.readError) throw Error('Read failed')
      const snap={source:state.active?'active':'initial',snapshot:state.active?.snapshot,
        selectedIdentity:state.active?.id,previousIdentity:state.previous?.id,
        pending:state.pending?.snapshot,pendingPresent:!!state.pending,highWater:state.highWater,issues:[]}
      await state.afterRead?.()
      return snap
    },
    async activate(id,guard){
      await state.beforeCommit?.()
      if(!state.pending||state.pending.id!==id)return 'superseded'
      if(!guard())return 'deferred'
      state.previous=state.active;state.active=state.pending;state.pending=undefined
      state.activated++
      await state.afterCommit?.()
      return 'activated'
    },
    async rollback(id,guard){
      await state.beforeCommit?.()
      if(state.pending)return 'pending'
      if(!state.previous||state.previous.id.revision!==id.revision||state.previous.id.sha256!==id.sha256)return 'superseded'
      if(!guard())return 'deferred'
      ;[state.active,state.previous]=[state.previous,state.active]
      state.rolled++
      return 'rolled-back'
    }
  }
  const session=createRepertoireSession(loader,storage,createRepertoireSync(async()=>{
    state.transferCalls++
    if(state.transfer==='staged'){state.pending=c;state.highWater=c.id}
    if(state.transfer==='error')throw Error('Network failed')
    return state.transfer
  },()=>state.online,()=>0),{
    safe:()=>state.safe,adopted:()=>state.adopted++,changed:()=>{},notifyPeers:()=>state.notified++
  })
  return {state,loader,session}
}
test('startup/restored song: pending stays persisted; library activates then adopts',async()=>{
  const {state,loader,session}=harness({pending:b})
  await session.refresh()
  assert.equal(state.activated,0);assert.equal(loader.collections()[0].label,'R1')
  state.safe=true;await session.libraryEntered()
  assert.equal(state.activated,1);assert.equal(state.previous,a);assert.equal(state.highWater,b.id)
  assert.equal(loader.collections()[0].label,'R2');assert.equal(state.adopted,1)
  await session.check();assert.equal(state.adopted,1)
})
test('navigation while validation runs: transaction guard defers write',async()=>{
  const {state,loader,session}=harness({pending:b,safe:true})
  state.beforeCommit=()=>{state.safe=false}
  await session.check()
  assert.equal(state.activated,0);assert.equal(state.pending,b);assert.equal(loader.identity().revision,1)
  state.beforeCommit=undefined;state.safe=true;await session.libraryEntered()
  assert.equal(state.activated,1);assert.equal(loader.identity().revision,2)
})
test('navigation after write queued/committed: keep reader pinned until safe',async()=>{
  const {state,loader,session}=harness({pending:b,safe:true})
  state.afterCommit=()=>{state.safe=false}
  await session.check()
  assert.equal(state.activated,1);assert.equal(loader.identity().revision,1)
  state.safe=true;await session.libraryEntered()
  assert.equal(loader.identity().revision,2)
})
test('peer committed or rolled back: no re-render in reader; identity adopted once',async()=>{
  const {state,loader,session}=harness()
  state.active=b;state.previous=a;state.highWater=b.id
  await session.check();assert.equal(loader.identity().revision,1)
  state.safe=true;await session.libraryEntered();assert.equal(loader.identity().revision,2)
  state.active=a;state.previous=b
  await session.check();assert.equal(loader.identity().revision,1);assert.equal(state.notified,0)
})
test('explicit rollback queued in settings; no write until safe, highWater unchanged',async()=>{
  const {state,loader,session}=harness({active:b,previous:a})
  await session.check()
  session.requestRollback(a.id);await session.check()
  assert.equal(state.rolled,0);assert.equal(session.status().rollbackQueued,true)
  state.safe=true;await session.libraryEntered()
  assert.equal(state.rolled,1);assert.equal(loader.identity().revision,1)
  assert.equal(state.highWater,b.id);assert.equal(state.previous,b)
  await session.refresh(true);assert.equal(state.activated,0)
  assert.match(session.status().rollbackStatus,/ripristinato/)
})
test('rollback pending already known: rejected, no write or promotion',async()=>{
  const {state,session}=harness({active:b,previous:a,pending:c})
  await session.check();session.requestRollback(a.id)
  assert.match(session.status().rollbackStatus,/in attesa/)
  assert.equal(state.pending,c);assert.equal(state.rolled,0);assert.equal(state.activated,0)
})
test('pending appears after rollback confirmation: reject without promoting on same boundary',async()=>{
  const {state,loader,session}=harness({active:b,previous:a})
  await session.check();session.requestRollback(a.id);await session.check()
  state.pending=c;state.highWater=c.id;state.safe=true
  await session.libraryEntered()
  assert.equal(state.rolled,0);assert.equal(state.pending,c);assert.equal(state.activated,0)
  assert.match(session.status().rollbackStatus,/non eseguito/)
  await session.check();await session.refresh(true);assert.equal(state.activated,0)
  // Next ordinary library return is independent of the refused rollback.
  await session.libraryEntered()
  assert.equal(loader.identity().revision,3);assert.equal(state.highWater,c.id)
})
test('concurrent change of previous rejects captured rollback target',async()=>{
  const {state,loader,session}=harness({active:b,previous:a})
  await session.check();session.requestRollback(a.id);await session.check()
  state.previous=b;state.active=c;state.highWater=c.id;state.safe=true
  await session.libraryEntered()
  assert.equal(state.rolled,0);assert.equal(loader.identity().revision,3)
  assert.match(session.status().rollbackStatus,/non eseguito/)
})
test('network or storage failure leaves current valid in-memory snapshot',async()=>{
  const {state,loader,session}=harness({safe:true})
  state.transfer='error';await session.refresh()
  assert.match(session.status().remoteStatus,/non riuscito/);assert.equal(loader.identity().revision,1)
  state.readError=true;await session.check()
  assert.match(session.status().localStatus,/non riuscita/);assert.equal(loader.identity().revision,1)
})
test('manual bypass of throttle, offline refresh still reconciles persisted pending',async()=>{
  const {state,loader,session}=harness({pending:b,safe:true})
  state.online=false;await session.refresh()
  assert.equal(state.transferCalls,0);assert.equal(loader.identity().revision,2)
  state.online=true;await session.refresh();await session.refresh()
  assert.equal(state.transferCalls,1);state.transfer='staged';await session.refresh(true)
  assert.equal(state.transferCalls,2);assert.equal(loader.identity().revision,3)
})
