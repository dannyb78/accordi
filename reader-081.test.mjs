import test from 'node:test'
import assert from 'node:assert/strict'
import {displayChord,shift,defaultNotation,storeNotation} from './music.ts'

test('RF16 · fondamentali, bassi, alterazioni, suffissi e trasposizioni',()=>{
  const names={A:'La',B:'Si',C:'Do',D:'Re',E:'Mi',F:'Fa',G:'Sol'}
  for(const [letter,name] of Object.entries(names))for(const accidental of ['','#','b']){
    const root=letter+accidental
    assert.equal(displayChord(root+'m7/'+root,0,'IT'),name+accidental+'m7/'+name+accidental)
    for(const suffix of ['','m','7+','add9','sus4','maj7','m7/5','/F#','7/Bb']){
      for(let steps=-12;steps<=12;steps++){
        const symbol=root+suffix, expected=shift(symbol,steps)
        assert.equal(displayChord(symbol,steps,'INTL'),expected)
        const parts=expected.split('/')
        const convert=s=>names[s[0]]?names[s[0]]+s.slice(1):s
        assert.equal(displayChord(symbol,steps,'IT'),parts.map(convert).join('/'))
      }
    }
  }
  assert.equal(displayChord('Cadd9/E',2,'IT'),'Readd9/Fa#')
  assert.equal(displayChord('G7/9',0,'IT'),'Sol7/9')
  assert.equal(displayChord('C???',0,'IT'),null)
})
test('RF16 · default locale, storage bloccato e valori inattesi',()=>{
  const previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  const map=new Map()
  try {
    Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)}})
    assert.equal(defaultNotation(),'INTL')
    assert.ok(storeNotation('IT'))
    assert.equal(defaultNotation(),'IT')
    map.set('chords-viewer:notation','unknown')
    assert.equal(defaultNotation(),'INTL')
    Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw Error('Storage bloccato')}})
    assert.equal(defaultNotation(),'INTL')
    assert.equal(storeNotation('IT'),false)
  } finally {
    if(previous)Object.defineProperty(globalThis,'localStorage',previous)
    else delete globalThis.localStorage
  }
})

import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
test('B06 · aggiornamento applicativo, errore, attesa e sincronizzazione indipendente',()=>{
  const elements=new Map()
  class Item extends EventTarget {
    dataset={}
    classList={add(){}}
    after(){}
    setAttribute(k,v){this[k]=v}
    removeAttribute(k){delete this[k==='tabindex'?'tabIndex':k]}
    toggleAttribute(){}
  }
  const querySelector=key=>{
    if(!elements.has(key))elements.set(key,new Item())
    return elements.get(key)
  }
  const window=Object.assign(new EventTarget(),{setInterval(){}})
  const document={querySelector,createElement:()=>new Item(),addEventListener(){}}
  const navigator={onLine:false,serviceWorker:new EventTarget()}
  const reg=Object.assign(new EventTarget(),{active:{}})
  const source=readFileSync(new URL('./web/offline.js',import.meta.url),'utf8')
  runInNewContext(source+'\nmonitor(reg)',{window,document,navigator,reg,setTimeout,clearTimeout})
  const icon=querySelector('#updateState')
  assert.equal(icon.dataset.state,'idle')
  function install(){
    const worker=reg.installing=Object.assign(new EventTarget(),{state:'installing'})
    reg.dispatchEvent(new Event('updatefound'))
    assert.equal(icon.dataset.state,'installing')
    assert.equal(icon.role,'img')
    assert.equal(icon.tabIndex,undefined)
    return worker
  }
  const bad=install()
  reg.installing=null
  bad.state='redundant'
  bad.dispatchEvent(new Event('statechange'))
  assert.equal(icon.dataset.state,'error')
  const good=install()
  reg.installing=null
  reg.waiting=good
  good.state='installed'
  good.dispatchEvent(new Event('statechange'))
  assert.equal(icon.dataset.state,'ready')
  assert.equal(icon.tabIndex,0)
  assert.equal(icon.role,'button')
  navigator.onLine=true
  window.dispatchEvent(new CustomEvent('accordi:data-sync',{detail:{state:'syncing'}}))
  assert.equal(querySelector('#connectionState').dataset.state,'syncing')
  assert.equal(icon.dataset.state,'ready')
  reg.waiting=null
  navigator.serviceWorker.dispatchEvent(new Event('controllerchange'))
  assert.equal(icon.dataset.state,'idle')
  assert.equal(icon.tabIndex,undefined)
})
