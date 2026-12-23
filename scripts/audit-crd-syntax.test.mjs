import assert from 'node:assert/strict'
import test from 'node:test'
import { auditText, buildReport } from './audit-crd-syntax.mjs'

test('non interpreta la grammatica degli accordi e accetta le sigle note', () => {
  const source = [
    '# [accordo { direttiva non valida',
    '[F#m+] [Caug] [D/F#] [F6/9] [B7/4]',
    'D/F#m e Mm-4/7'
  ].join('\r\n')

  assert.deepEqual(auditText(source), [])
})

test('segnala una parentesi di accordo aperta alla riga corretta', () => {
  const lines = Array(23).fill('Testo senza anomalie')
  lines.push('[F#m+')

  const issues = auditText(lines.join('\n'))
  assert.equal(issues.length, 1)
  assert.equal(issues[0].line, 24)
  assert.equal(issues[0].category, 'parentesi-accordo')
  assert.match(issues[0].message, /senza chiusura/)
})

test('segnala una parentesi di accordo chiusa senza apertura', () => {
  const issues = auditText('Testo ]')
  assert.equal(issues.length, 1)
  assert.equal(issues[0].code, 'unexpected-closing')
  assert.equal(issues[0].column, 7)
})

test('segnala la direttiva incompleta del caso Altissimo e ignora i commenti', () => {
  const issues = auditText([
    '{title:ALTISSIMO (Cantico delle creature di S. Francesco)',
    '  # {questa riga è un commento'
  ].join('\n'))

  assert.equal(issues.length, 1)
  assert.equal(issues[0].line, 1)
  assert.equal(issues[0].category, 'direttiva')
})

test('accetta sezioni bilanciate e alias della strofa', () => {
  const source = [
    '{sov}',
    'Strofa',
    '{eov}',
    '{start_of_verse: label="Ritornello"}',
    'Altra strofa',
    '{end_of_verse}',
    '{soc}',
    'Ritornello',
    '{eoc}'
  ].join('\n')

  assert.deepEqual(auditText(source), [])
})

test('segnala chiusure di sezione senza apertura e sezioni lasciate aperte', () => {
  const issues = auditText([
    '{eoc}',
    '{sov}',
    'Strofa non chiusa'
  ].join('\n'))

  assert.equal(issues.length, 2)
  assert.equal(issues[0].code, 'unmatched-section-close')
  assert.equal(issues[1].code, 'unclosed-section')
  assert.equal(issues[1].line, 2)
})

test('segnala sezioni chiuse fuori ordine', () => {
  const issues = auditText([
    '{soc}',
    '{sov}',
    '{eoc}',
    '{eov}'
  ].join('\n'))

  assert.ok(issues.some(issue => issue.code === 'section-order'))
})

test('il rapporto Markdown include conteggi e messaggio quando non trova errori', () => {
  const report = buildReport([
    { file: 'songs/Canto.crd', issues: [] }
  ], 'abc123')

  assert.match(report, /File CRD analizzati: \*\*1\*\*/)
  assert.match(report, /Nessuna anomalia sintattica strutturale rilevata/)
  assert.match(report, /abc123/)
})

test('il rapporto Markdown elenca percorso, riga e diagnostica senza riportare il testo del brano', () => {
  const report = buildReport([
    {
      file: 'songs/Il Signore è vivo.crd',
      issues: [{
        line: 24,
        column: 1,
        category: 'parentesi-accordo',
        code: 'unclosed-opening',
        message: 'Apertura "[" senza chiusura "]" nella stessa riga.'
      }]
    }
  ], 'deadbeef')

  assert.match(report, /Il Signore è vivo\.crd/)
  assert.match(report, /\| 24 \| 1 \| parentesi-accordo \|/)
  assert.doesNotMatch(report, /parole del testo musicale/)
})
