// Una sola implementazione di rendering per lettore ed editor CRD (D73).
import {readTitle,type Song} from './metadata'
import {parseLine,displayChord,type Notation} from './music'
function span(parent:HTMLElement,name:string){
  const node=document.createElement('span')
  node.className=name
  parent.append(node)
  return node
}
export function renderCrd(article:HTMLElement,song:Song,raw:string,steps:number,notation:Notation,
    showChords=true){
  article.replaceChildren()
  article.classList.toggle('chords-hidden',!showChords)
  let chorus=false
  const warnings=new Set<string>()
  raw.split(/\r\n?|\n/).forEach((original,index)=>{
    let source=original
    if(source.startsWith('#'))return
    const tag=source.match(/^\s*\{(artist|key)\s*:([^{}]+)\}\s*$/i)
    if(tag && tag[2].trim()===song[tag[1].toLowerCase() as 'artist'|'key'])return
    const heading=readTitle(source)
    if(heading){
      if(heading.incomplete)warnings.add('titolo incompleto, riga '+(index+1))
      if(!heading.rest)return
      source=heading.rest
    }
    if(/^\{(end_of_verse|eov|start_of_verse|sov|verse: *|start_of_verse: *label="")\}\s*$/i.test(source))return
    const row=span(article,'line'+(chorus?' chorus':''))
    if(/^\{(soc|eoc)\}\s*$/i.test(source)){
      chorus=source.trim().toLowerCase()==='{soc}'
      row.remove();return
    }
    if(/[\[{]/.test(source.replace(/\[[^\]]*\]|\{[^}]*\}/g,'')))
      warnings.add('riga incompleta '+(index+1))
    let word:HTMLElement|undefined
    for(const segment of source.split(/(\{[^}]*\})/)){
      if(!segment)continue
      if(/^\{.*\}$/.test(segment)){
        const directive=segment.slice(1,-1)
        const verse=directive.match(/^(verse|start_of_verse|sov)\s*:\s*(.*)$/i)
        const label=verse?verse[2].replace(/^label\s*=\s*"([^"]*)"$/i,'$1'):
          directive.replace(/^(comment|c):/i,'')
        if(label)span(row,'note').textContent=label
        word=undefined
        continue
      }
      for(const {chord,text} of parseLine(segment).pairs){
        const chunks=text.match(/\s+|\S+/g)||['']
        chunks.forEach((chunk,i)=>{
          word??=span(row,'word')
          const part=span(word,'part')
          if(!i && chord){
            const b=document.createElement('b')
            const result=displayChord(chord,steps,notation)
            if(!result)warnings.add(chord)
            b.textContent=result??chord
            part.append(b)
          }
          const lyric=document.createElement('i')
          lyric.textContent=chunk
          part.append(lyric)
          if(/\s$/.test(chunk))word=undefined
        })
      }
    }
    if(row.querySelector('b')&&!row.querySelector('.note')&&
       !Array.from(row.querySelectorAll('i')).some(lyric=>lyric.textContent?.trim()))
      row.classList.add('chord-only')
  })
  return {title:song.title,warnings:[...warnings]}
}
