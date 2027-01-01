import test from 'node:test'
import assert from 'node:assert/strict'
import {originalCrd,rebuildCrd,sameCrd,linesOf} from './editor-source.ts'
const encoder=new TextEncoder()
const str=bytes=>new TextDecoder().decode(bytes)
test('E02 CP04: BOM, CRLF e CR invariati se non si modifica il sorgente',()=>{
  const bytes=Uint8Array.from([0xef,0xbb,0xbf,...encoder.encode('A\r\nB\rC\n')])
  const base=originalCrd(bytes)
  assert.equal(base.text,'A\nB\nC\n')
  assert.deepEqual(rebuildCrd(base,base.text),bytes)
})
test('E02 CE14: cambia una riga e preserva terminatori eterogenei delle altre',()=>{
  const raw='Prima\r\nSeconda\rTerza\nQuarta'
  const base=originalCrd(encoder.encode(raw))
  const rebuilt=rebuildCrd(base,'Prima\nSeconda cambiata\nTerza\nQuarta')
  assert.equal(str(rebuilt),'Prima\r\nSeconda cambiata\rTerza\nQuarta')
})
test('E02 CP04: conserva UTF-8, spazi, commenti e assenza newline finale',()=>{
  const original='# notà  \r\n{title: Città}\r\n[C]Òra'
  const base=originalCrd(encoder.encode(original))
  const next=str(rebuildCrd(base,'# notà  \n{title: Città}\n[D]Òra'))
  assert.equal(next,'# notà  \r\n{title: Città}\r\n[D]Òra')
})
test('E02 CE13: aggiunta di riga mantiene BOM e usa convenzione sorgente',()=>{
  const base=originalCrd(Uint8Array.from([0xef,0xbb,0xbf,...encoder.encode('A\r\nB\r\n')]))
  const next=rebuildCrd(base,'A\nB\nC\n')
  assert.deepEqual(Array.from(next.slice(0,3)),[0xef,0xbb,0xbf])
  assert.equal(str(next.slice(3)),'A\r\nB\r\nC\r\n')
})
test('E02 CP04: righe duplicate non sono eliminate né riordinate',()=>{
  const base=originalCrd(encoder.encode('A\r\nA\nB\r'))
  const next=str(rebuildCrd(base,'A\nA\nC'))
  assert.equal(next,'A\r\nA\nC')
})
test('E02 CE15: UTF-8 non valido e surrogati isolati vengono rifiutati',()=>{
  assert.throws(()=>originalCrd(Uint8Array.from([0xff])))
  const base=originalCrd(encoder.encode('A'))
  assert.throws(()=>rebuildCrd(base,'A\uD800'))
  assert.throws(()=>rebuildCrd(base,'A\u0000'))
})
test('E02: splitting deterministico di righe e fine file',()=>{
  assert.deepEqual(linesOf('A\r\nB\rC\n').map(l=>l.eol),['\r\n','\r','\n'])
  assert.equal(linesOf('').length,0)
  assert.equal(sameCrd(encoder.encode('a'),encoder.encode('b')),false)
})

test('CP04: blocca eliminazione ambigua di duplicati con EOL diversi',()=>{
  const base=originalCrd(encoder.encode('A\r\nA\nB'))
  assert.throws(()=>rebuildCrd(base,'A\nB'),/ambigui/)
})

test('CP04: più righe adiacenti modificate conservano i rispettivi EOL',()=>{
  const base=originalCrd(encoder.encode('A\r\nB\rC\nD'))
  assert.equal(str(rebuildCrd(base,'A\nB2\nC2\nD')),'A\r\nB2\rC2\nD')
})
test('CP04: inserimento usa il terminatore prevalente senza cambiare quelli esistenti',()=>{
  const base=originalCrd(encoder.encode('A\r\nB\nC\r\nD'))
  assert.equal(str(rebuildCrd(base,'A\nB\nX\nC\nD')),'A\r\nB\nX\r\nC\r\nD')
})
test('CP04: sostituzione di più righe ambigua con EOL misti è bloccata',()=>{
  const base=originalCrd(encoder.encode('A\r\nB\rC\nD'))
  assert.throws(()=>rebuildCrd(base,'A\nX\nD'),/ambigui/)
})

test('CP04: limite in byte UTF-8 prima della scrittura, non solo in caratteri',()=>{
  const base=originalCrd(encoder.encode('A'))
  assert.throws(()=>rebuildCrd(base,'è'.repeat(600000)),/troppo grande/)
})

test('CP04: modifiche non contigue, Unicode, duplicati e BOM conservano i byte',()=>{
  const base=originalCrd(Uint8Array.from([0xef,0xbb,0xbf,...encoder.encode('A\r\n# già  \rRipeti\nB\r\nRipeti\nFine')]))
  const expected=Uint8Array.from([0xef,0xbb,0xbf,...encoder.encode('A2\r\n# già  \rRipeti\nB2\r\nRipeti\nFine')])
  assert.deepEqual(rebuildCrd(base,'A2\n# già  \nRipeti\nB2\nRipeti\nFine'),expected)
})
