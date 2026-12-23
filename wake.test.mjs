import assert from 'node:assert/strict'
import fs from 'node:fs'

const url=new URL('./dist/ChordsViewer.html',import.meta.url).href
const local='http://localhost/'
const state=async(page,wanted,text)=>{
  await page.waitForFunction(t=>document.querySelector('#wakeState').textContent===t,text,{timeout:3000})
  assert.equal(await page.getAttribute('#wake','aria-pressed'),String(wanted))
}
const visibility=(page,visible)=>page.evaluate(value=>{
  Object.defineProperty(document,'visibilityState',{configurable:true,value:value?'visible':'hidden'})
  document.dispatchEvent(new Event('visibilitychange'))
},visible)

export function fake(){
  window.calls=0
  window.locks=[]
  Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{
    async request(type){
      if(type!=='screen')throw Error('Tipo errato')
      window.calls++
      if(window.deny)throw new DOMException('Denied','NotAllowedError')
      if(window.delay)await new Promise(resolve=>{window.finish=resolve})
      const lock=Object.assign(new EventTarget(),{released:false,async release(){
        if(this.released)return
        this.released=true
        this.dispatchEvent(new Event('release'))
      }})
      window.locks.push(lock)
      return lock
    }
  }})
}

export async function testWake(browser,width,longestId){
  const page=await browser.newPage({viewport:{width,height:800},isMobile:width<1000,hasTouch:width<1000})
  page.on('pageerror',err=>{throw err})
  page.setDefaultTimeout(4000)
  // Origine loopback intercettata prima della rete, senza avviare un server.
  await page.route(local,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(new URL(url))}))
  for(const origin of [url,local]){
    await page.goto(origin)
    const secure=await page.evaluate(()=>isSecureContext)
    assert.equal(await page.locator('#wake svg').count(),1)
    assert.equal(await page.locator('#wake').innerText(),'')
    if(await page.isEnabled('#wake')){
      await page.click('#wake')
      await page.waitForFunction(()=>['Attivo','Richiesta rifiutata'].includes(document.querySelector('#wakeState').textContent))
      console.log(width,origin===url?'file':'localhost',secure,await page.textContent('#wakeState'))
      await page.click('#wake')
      await state(page,false,'Disattivato')
    } else await state(page,false,secure?'Non disponibile':'Contesto non sicuro')
  }

  await page.addInitScript(fake)
  await page.goto(url)
  await state(page,false,'Disattivato')
  const toggle=()=>page.click('#wake')
  const open=()=>page.evaluate(id=>Array.from(document.querySelectorAll('#results button')).find(b=>b.value===id).click(),longestId)
  const calls=()=>page.evaluate(()=>window.calls)
  const active=()=>page.evaluate(()=>window.locks.filter(lock=>!lock.released).length)
  await toggle()
  await state(page,true,'Attivo')
  await page.fill('#query','abc')
  await page.click('#clear')
  await open()
  await state(page,true,'Attivo')
  await page.click('#up')
  await page.click('#play')
  await page.waitForTimeout(300)
  assert.ok(await page.evaluate(()=>scrollY>0 && document.documentElement.scrollWidth<=innerWidth))
  assert.equal(await page.textContent('#reset'),'+1')
  await toggle()
  await state(page,false,'Disattivato')
  assert.equal(await active(),0)
  await toggle()
  await page.click('#library')
  await state(page,true,'Attivo')
  assert.equal(await calls(),2)
  await open()
  await state(page,true,'Attivo')
  await visibility(page,false)
  await state(page,true,'Sospeso')
  assert.equal(await active(),0)
  await visibility(page,true)
  await state(page,true,'Attivo')
  assert.equal(await calls(),3)
  await page.evaluate(()=>window.locks.at(-1).release())
  await state(page,true,'Sospeso')
  assert.equal(await calls(),3)
  await visibility(page,false)
  await visibility(page,true)
  await state(page,true,'Attivo')
  await page.click('#library')
  await toggle()
  await visibility(page,false)
  await visibility(page,true)
  await state(page,false,'Disattivato')
  assert.equal(await calls(),4)
  await page.evaluate(()=>{window.deny=true})
  await toggle()
  await state(page,true,'Richiesta rifiutata')
  await open()
  await page.click('#down')
  assert.equal(await page.textContent('#reset'),'-1')
  await toggle()
  await page.evaluate(()=>{window.deny=false;window.delay=true})
  await toggle()
  await state(page,true,'In attesa')
  await toggle()
  await page.evaluate(()=>window.finish())
  assert.equal(await active(),0)
  await page.evaluate(()=>{window.delay=false})
  await toggle()
  await state(page,true,'Attivo')
  await page.reload()
  await state(page,false,'Disattivato')
  assert.equal(await calls(),0)
  // Le inizializzazioni multiple non hanno ordine garantito. Pagina separata per assenza API.
  await page.close()
  const unsupported=await browser.newPage({viewport:{width,height:800}})
  await unsupported.addInitScript(()=>Object.defineProperty(navigator,'wakeLock',{value:undefined}))
  await unsupported.goto(url)
  await state(unsupported,false,'Non disponibile')
  assert.ok(await unsupported.isDisabled('#wake'))
  await unsupported.locator('#results button').first().click()
  assert.ok(await unsupported.isVisible('article'))
  await unsupported.close()
}
