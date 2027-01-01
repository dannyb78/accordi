// D73: formato originale byte-preserving per l'editor CRD. Nessuna scrittura.
export type SourceLine = Readonly<{ text:string; eol:string }>
export type OriginalCrd = Readonly<{ bytes:Uint8Array; bom:boolean; text:string; lines:readonly SourceLine[] }>

export function linesOf(text:string):SourceLine[] {
  const lines:SourceLine[] = []
  const matcher = /([^\r\n]*)(\r\n|\r|\n|$)/g
  for (const match of text.matchAll(matcher)) {
    if (!match[0] && match.index === text.length) break
    lines.push({text:match[1],eol:match[2]})
  }
  return lines
}
export function normalizeEditorText(text:string) { return text.replace(/\r\n?|\n/g,'\n') }
export function originalCrd(bytes:Uint8Array):OriginalCrd {
  const bom = bytes.length >= 3 && bytes[0]===0xef && bytes[1]===0xbb && bytes[2]===0xbf
  const body = bytes.subarray(bom ? 3 : 0)
  const raw = new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(body)
  if (raw.includes('\u0000')) throw Error('CRD con byte nullo: modifica non sicura')
  return {bytes:new Uint8Array(bytes),bom,text:normalizeEditorText(raw),lines:linesOf(raw)}
}
function equalBytes(a:Uint8Array,b:Uint8Array) {
  return a.length===b.length && a.every((byte,i)=>byte===b[i])
}
function validUnicode(text:string) {
  // TextEncoder sostituirebbe silenziosamente surrogati isolati.
  return !/(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])/.test(text)
}
export function rebuildCrd(base:OriginalCrd,draft:string):Uint8Array {
  if (!validUnicode(draft) || draft.includes('\u0000')) throw Error('Caratteri non validi nella bozza')
  if (draft!==normalizeEditorText(draft)) throw Error('Testo editor non normalizzato')
  if (draft===base.text) return new Uint8Array(base.bytes)
  const before=base.lines, after=linesOf(draft)
  if (before.length>1600 || after.length>1600 || draft.length>1024*1024)
    throw Error('CRD troppo lungo per il confronto conservativo')
  // LCS delle righe esatte. Solo le righe abbinate mantengono il proprio EOL.
  const n=before.length,m=after.length
  const dp=new Uint16Array((n+1)*(m+1))
  const offset=(i:number,j:number)=>i*(m+1)+j
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)
    dp[offset(i,j)]=before[i].text===after[j].text
      ? 1+dp[offset(i+1,j+1)]
      : Math.max(dp[offset(i+1,j)],dp[offset(i,j+1)])
  const matched=new Map<number,number>()
  let i=0,j=0
  while(i<n && j<m) {
    if(before[i].text===after[j].text && dp[offset(i,j)]===1+dp[offset(i+1,j+1)]){
      matched.set(j,i);i++;j++
    }else if(dp[offset(i+1,j)]>=dp[offset(i,j+1)])i++
    else j++
  }
  // Se una riga duplicata ha terminatori diversi e cambia la sua molteplicità,
  // non è possibile attribuire con certezza il terminatore originale.
  const groups=new Map<string,Set<string>>()
  for(const row of before){
    const group=groups.get(row.text)??new Set<string>()
    group.add(row.eol);groups.set(row.text,group)
  }
  for(const [text,ends] of groups){
    if(ends.size>1 && before.filter(row=>row.text===text).length!==after.filter(row=>row.text===text).length)
      throw Error('Righe duplicate con terminatori ambigui: bozza conservata')
  }
  const distribution=new Map<string,number>()
  for(const item of before) if(item.eol) distribution.set(item.eol,(distribution.get(item.eol)??0)+1)
  const preferred=[...distribution].sort((a,b)=>b[1]-a[1])[0]?.[0]??'\n'
  // Nei segmenti sostituiti 1:1, non trattare i terminatori come testo
  // modificato: a ogni riga corrisponde il terminatore della riga originale.
  // Se il segmento ha cardinalità diversa e contiene terminatori eterogenei,
  // non attribuire arbitrariamente l'identità delle righe riscritte.
  const substitutions=new Map<number,number>()
  let oldStart=0,newStart=0
  for(const [newEnd,oldEnd] of [...matched,[m,n] as [number,number]]){
    const oldCount=oldEnd-oldStart,newCount=newEnd-newStart
    if(oldCount===newCount){
      for(let k=0;k<newCount;k++)substitutions.set(newStart+k,oldStart+k)
    }else if(oldCount&&newCount){
      const distinct=new Set(before.slice(oldStart,oldEnd).map(row=>row.eol).filter(Boolean))
      if(distinct.size>1)throw Error('Sostituzione con terminatori ambigui: bozza conservata')
      for(let k=0;k<Math.min(oldCount,newCount);k++)substitutions.set(newStart+k,oldStart+k)
    }
    oldStart=oldEnd+1;newStart=newEnd+1
  }
  const matchedBefore=new Set(matched.values())
  if(before.some((row,index)=>(groups.get(row.text)?.size??0)>1&&!matchedBefore.has(index)))
    throw Error('Righe duplicate con terminatori ambigui: bozza conservata')
  const output:SourceLine[]=[]
  for(let next=0;next<m;next++){
    const source=matched.get(next)??substitutions.get(next)
    const eol=after[next].eol?(source===undefined?preferred:before[source].eol||preferred):''
    output.push({text:after[next].text,eol})
  }
  // Nessun aggiustamento implicito di spazi, commenti, direttive o BOM.
  const encoded=new TextEncoder().encode(output.map(row=>row.text+row.eol).join(''))
  if(encoded.length+(base.bom?3:0)>1024*1024)throw Error('CRD troppo grande per la verifica Git')
  const result=new Uint8Array(encoded.length+(base.bom?3:0))
  if(base.bom)result.set([0xef,0xbb,0xbf])
  result.set(encoded,base.bom?3:0)
  if(equalBytes(result,base.bytes) && draft!==base.text) throw Error('Confronto sorgente ambiguo')
  return result
}
export function sameCrd(a:Uint8Array,b:Uint8Array) { return equalBytes(a,b) }
