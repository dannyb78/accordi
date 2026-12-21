/// <reference types="vite/client" />
import './style.css'
import { parseLine, shift } from './music'
import paths from './sample.json'

declare const SAMPLE_CRDS: Record<string,string>
const demo = `{title:Prova di lettura}
{c:Strofa}
[D/F#]Una [G/B]nota sul sen[B7/D#]tiero
[F6/9]due  [B7/4]passi nel [A]blu.

{soc}
[G]Ri[Am]torna il [D]sole, [G]qui con me
[C][D][Em]   [D/F#]   [G]
{eoc}

[C]<em>Testo letterale</em>`
const select = document.querySelector('select')!
const article = document.querySelector('article')!
const play = document.querySelector('#play')!
const speed = document.querySelector('input')!
const reset = document.querySelector('#reset')!
for (const path of paths) select.add(new Option(path.slice(6,-4), path))
select.add(new Option('Prova sintetica','demo'))
let steps = 0
let frame = 0

function stop(){
  cancelAnimationFrame(frame)
  frame = 0
  play.textContent = 'Avvia'
}

play.addEventListener('click', () => {
  if (frame) return stop()
  let last = performance.now(), fraction = 0
  function move(now:number){
    fraction += Math.max(0, Math.min(now-last,100)) * speed.valueAsNumber / 1000
    last = now
    window.scrollBy(0, Math.floor(fraction))
    fraction %= 1
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 1) return stop()
    frame = requestAnimationFrame(move)
  }
  play.textContent = 'Pausa'
  frame = requestAnimationFrame(move)
})
document.addEventListener('visibilitychange',stop)

function span(parent:HTMLElement, name:string){
  const node = document.createElement('span')
  node.className = name
  parent.append(node)
  return node
}

function render(){
  const raw = select.value === 'demo' ? demo : SAMPLE_CRDS['./'+select.value]
  article.replaceChildren()
  let chorus = false, title = select.selectedOptions[0].text
  const warnings = new Set<string>()
  raw.split(/\r\n?|\n/).forEach((source, index) => {
    const row = span(article,'line' + (chorus ? ' chorus' : ''))
    const heading = source.match(/^\{title:([^}]+)\}\s*$/i)
    if (heading) { title = heading[1]; row.remove(); return }
    if (/^\{(soc|eoc)\}\s*$/i.test(source)) {
      chorus = source.trim().toLowerCase() === '{soc}'
      row.remove()
      return
    }
    if (/[\[{]/.test(source.replace(/\[[^\]]*\]|\{[^}]*\}/g,'')))
      warnings.add('riga incompleta ' + (index+1))
    let word:HTMLElement | undefined
    for (const segment of source.split(/(\{[^}]*\})/)) {
      if (!segment) continue
      if (/^\{.*\}$/.test(segment)) {
        span(row,'note').textContent = segment.slice(1,-1).replace(/^(comment|c):/i,'')
        word = undefined
        continue
      }
      for (const {chord,text} of parseLine(segment).pairs) {
        const chunks = text.match(/\s+|\S+/g) || ['']
        chunks.forEach((chunk,i) => {
          word ??= span(row,'word')
          const part = span(word,'part')
          if (!i && chord) {
            const b = document.createElement('b')
            const result = shift(chord, steps)
            if (!result) warnings.add(chord)
            b.textContent = result ?? chord
            part.append(b)
          }
          const lyric = document.createElement('i')
          lyric.textContent = chunk
          part.append(lyric)
          if (/\s$/.test(chunk)) word = undefined
        })
      }
    }
  })
  document.querySelector('h1')!.textContent = title
  document.querySelector('aside')!.textContent = warnings.size ?
    'Da verificare (invariati) · ' + [...warnings].join(', ') : ''
  reset.textContent = (steps>0?'+':'') + steps
  reset.setAttribute('aria-label', steps + ' semitoni. Ripristina originale')
}
select.onchange = () => { stop(); steps = 0; render(); scrollTo(0,0) }
document.querySelector('#up')!.addEventListener('click',()=>{steps=Math.min(12,steps+1);render()})
document.querySelector('#down')!.addEventListener('click',()=>{steps=Math.max(-12,steps-1);render()})
reset.addEventListener('click',()=>{steps=0;render()})
render()
