import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {cleanupWorktrees} from './release-update-cleanup.mjs'

const git=(cwd,...args)=>execFileSync('git',args,{cwd,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim()
function setup() {
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pk13-cleanup-test-'))
  const repo=path.join(dir,'repo'),tmp=path.join(dir,'worktrees'),deps=path.join(dir,'dependency')
  for(const p of [repo,tmp,deps])fs.mkdirSync(p)
  fs.writeFileSync(path.join(deps,'sentinel'),'preservare')
  git(repo,'init','-q')
  git(repo,'-c','user.name=Test','-c','user.email=test@example.invalid','commit','--allow-empty','-qm','fixture')
  const worktrees=['app-A','app-B','app-A-rollback'].map(n=>path.join(tmp,n))
  for(const cwd of worktrees){
    git(repo,'worktree','add','--detach',cwd,'HEAD')
    fs.symlinkSync(deps,path.join(cwd,'node_modules'),'junction')
  }
  return {dir,repo,tmp,deps,worktrees}
}
const noWait=async()=>{}
test('PK13 cleanup: retry simulato dopo Permission denied, tutti i worktree rimossi',async()=>{
  const {dir,repo,tmp,deps,worktrees}=setup()
  try {
    let calls=0
    await cleanupWorktrees(tmp,worktrees,cwd=>{
      if(++calls===1)throw Error('Permission denied (simulato)')
      git(repo,'worktree','remove','--force',cwd)
    },noWait)
    assert.equal(calls,4)
    assert.equal(fs.existsSync(tmp),false)
    assert.equal(git(repo,'worktree','list','--porcelain').split('\n').filter(l=>l.startsWith('worktree ')).length,1)
    assert.equal(fs.readFileSync(path.join(deps,'sentinel'),'utf8'),'preservare')
  }finally {fs.rmSync(dir,{recursive:true,force:true,maxRetries:2})}
})
test('PK13 cleanup: contesa persistente segnalata, altri worktree rimossi e dipendenze intatte',async()=>{
  const {dir,repo,tmp,deps,worktrees}=setup()
  try {
    let failures=0
    await assert.rejects(cleanupWorktrees(tmp,worktrees,cwd=>{
      if(cwd===worktrees[2]){failures++;throw Error('Permission denied (simulato)')}
      git(repo,'worktree','remove','--force',cwd)
    },noWait),error=>error instanceof AggregateError && error.errors.length===1)
    assert.equal(failures,5)
    assert.ok(fs.existsSync(tmp))
    assert.ok(fs.existsSync(worktrees[2]))
    assert.ok(!fs.existsSync(worktrees[0])&&!fs.existsSync(worktrees[1]))
    assert.equal(fs.readFileSync(path.join(deps,'sentinel'),'utf8'),'preservare')
    await cleanupWorktrees(tmp,[worktrees[2]],cwd=>git(repo,'worktree','remove','--force',cwd),noWait)
    assert.equal(fs.existsSync(tmp),false)
  }finally {fs.rmSync(dir,{recursive:true,force:true,maxRetries:2})}
})
test('PK13 cleanup: percorso esterno rifiutato prima di qualsiasi rimozione',async()=>{
  const {dir,repo,tmp,worktrees}=setup()
  try {
    let calls=0
    await assert.rejects(cleanupWorktrees(tmp,[worktrees[0],repo],()=>{calls++},noWait),/fuori perimetro/)
    assert.equal(calls,0)
    await cleanupWorktrees(tmp,worktrees,cwd=>git(repo,'worktree','remove','--force',cwd),noWait)
  }finally {fs.rmSync(dir,{recursive:true,force:true,maxRetries:2})}
})
