import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const SECTION_OPEN = new Map([
  ['soc', 'ritornello'],
  ['sov', 'strofa'],
  ['start_of_verse', 'strofa']
])
const SECTION_CLOSE = new Map([
  ['eoc', 'ritornello'],
  ['eov', 'strofa'],
  ['end_of_verse', 'strofa']
])

function addIssue(issues, line, column, category, code, message) {
  issues.push({ line, column, category, code, message })
}

function inspectDelimiter(line, lineNumber, opening, closing, category, issues) {
  let openAt = -1

  for (let index = 0; index < line.length; index++) {
    const char = line[index]
    if (char === opening) {
      if (openAt !== -1) {
        addIssue(
          issues, lineNumber, index + 1, category, 'nested-opening',
          `Apertura "${opening}" annidata prima della chiusura di quella precedente.`
        )
      } else {
        openAt = index
      }
    } else if (char === closing) {
      if (openAt === -1) {
        addIssue(
          issues, lineNumber, index + 1, category, 'unexpected-closing',
          `Chiusura "${closing}" senza una precedente apertura "${opening}" nella stessa riga.`
        )
      } else {
        openAt = -1
      }
    }
  }

  if (openAt !== -1) {
    addIssue(
      issues, lineNumber, openAt + 1, category, 'unclosed-opening',
      `Apertura "${opening}" senza chiusura "${closing}" nella stessa riga.`
    )
  }
}

/**
 * Controllo strutturale prudenziale di un singolo CRD.
 * Non interpreta né valida la grammatica musicale delle sigle degli accordi.
 */
export function auditText(source) {
  const issues = []
  const openSections = []

  const lines = source.replace(/^\uFEFF/, '').split(/\r\n|\n|\r/)
  lines.forEach((line, index) => {
    const lineNumber = index + 1
    if (line.trimStart().startsWith('#')) return

    inspectDelimiter(line, lineNumber, '[', ']', 'parentesi-accordo', issues)
    inspectDelimiter(line, lineNumber, '{', '}', 'direttiva', issues)

    const section = line.match(/^\s*\{\s*(soc|eoc|sov|eov|start_of_verse|end_of_verse)(?:\s*:\s*[^{}]*)?\s*\}\s*$/i)
    if (!section) return

    const directive = section[1].toLowerCase()
    const openingType = SECTION_OPEN.get(directive)
    const closingType = SECTION_CLOSE.get(directive)

    if (openingType) {
      openSections.push({ type: openingType, directive, line: lineNumber })
      return
    }

    if (closingType) {
      const matchIndex = openSections.findLastIndex(item => item.type === closingType)
      if (matchIndex === -1) {
        addIssue(
          issues, lineNumber, line.indexOf('{') + 1, 'sezione', 'unmatched-section-close',
          `Chiusura ${directive} senza una corrispondente apertura di sezione.`
        )
        return
      }

      if (matchIndex !== openSections.length - 1) {
        const pending = openSections.at(-1)
        addIssue(
          issues, lineNumber, line.indexOf('{') + 1, 'sezione', 'section-order',
          `Chiusura ${directive} fuori ordine: la sezione aperta con { ${pending.directive} } alla riga ${pending.line} non è ancora terminata.`
        )
      }
      openSections.splice(matchIndex, 1)
    }
  })

  for (const section of openSections) {
    addIssue(
      issues, section.line, 1, 'sezione', 'unclosed-section',
      `La sezione ${section.directive} aperta qui non ha una chiusura corrispondente.`
    )
  }

  return issues.sort((a, b) =>
    a.line - b.line || a.column - b.column || a.category.localeCompare(b.category)
  )
}

function listCrdFiles(directory, relativeDirectory = '') {
  const entries = fs.readdirSync(directory, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name, 'it', { numeric: true }))

  const files = []
  for (const entry of entries) {
    const absolute = path.join(directory, entry.name)
    const relative = path.posix.join(relativeDirectory, entry.name)

    if (entry.isSymbolicLink()) {
      if (/\.crd$/i.test(entry.name)) {
        throw new Error(`Link simbolico CRD non supportato: ${relative}`)
      }
      continue
    }
    if (entry.isDirectory()) {
      files.push(...listCrdFiles(absolute, relative))
      continue
    }
    if (entry.isFile() && /\.crd$/i.test(entry.name)) files.push({ absolute, relative })
  }
  return files
}

function markdownCell(value) {
  return String(value).replaceAll('|', '\\|').replaceAll('\n', ' ').replaceAll('`', '\\`')
}

export function buildReport(results, revision = 'non disponibile') {
  const filesWithIssues = new Set(results.flatMap(result =>
    result.issues.length ? [result.file] : []
  ))
  const issueCount = results.reduce((sum, result) => sum + result.issues.length, 0)
  const lines = [
    '# Rapporto controllo sintassi CRD',
    '',
    `- Revisione analizzata: \`${markdownCell(revision)}\``,
    `- File CRD analizzati: **${results.length}**`,
    `- File con anomalie: **${filesWithIssues.size}**`,
    `- Anomalie rilevate: **${issueCount}**`,
    '',
    'Il controllo è strutturale: individua delimitatori e marcatori di sezione non bilanciati. Non giudica la correttezza musicale delle sigle degli accordi.',
    ''
  ]

  if (!issueCount) {
    lines.push('**Nessuna anomalia sintattica strutturale rilevata.**', '')
  } else {
    lines.push(
      '## Anomalie',
      '',
      '| File | Riga | Colonna | Categoria | Diagnostica |',
      '|---|---:|---:|---|---|'
    )
    for (const result of results) {
      for (const issue of result.issues) {
        lines.push(
          `| \`${markdownCell(result.file)}\` | ${issue.line} | ${issue.column} | ${markdownCell(issue.category)} | ${markdownCell(issue.message)} |`
        )
      }
    }
    lines.push('')
  }

  lines.push(
    '## Ambito e limiti',
    '',
    '- Sono ignorate le righe di commento che iniziano con `#` (anche se precedute da spazi).',
    '- Le sigle tra parentesi quadre sono controllate solo per l’equilibrio delle parentesi: non viene applicata una grammatica restrittiva agli accordi.',
    '- Sono controllati i marcatori `{soc}` / `{eoc}` e `{sov}` o `{start_of_verse}` con `{eov}` o `{end_of_verse}`.',
    '- Il rapporto non modifica i file sorgente e non propone correzioni automatiche.',
    ''
  )

  return lines.join('\n')
}

function readOption(args, name, fallback) {
  const index = args.indexOf(name)
  if (index === -1) return fallback
  const value = args[index + 1]
  if (!value || value.startsWith('--')) throw new Error(`Valore mancante per ${name}`)
  return value
}

function run() {
  const args = process.argv.slice(2)
  const unknown = args.filter((arg, index) =>
    arg.startsWith('--') && !['--root', '--output'].includes(arg)
  )
  if (unknown.length) throw new Error(`Opzione non riconosciuta: ${unknown.join(', ')}`)

  const rootArg = readOption(args, '--root', 'songs')
  const outputArg = readOption(args, '--output', 'crd-syntax-report.md')
  const root = path.resolve(process.cwd(), rootArg)
  const output = path.resolve(process.cwd(), outputArg)
  const relativeRoot = path.relative(process.cwd(), root)

  if (!relativeRoot || relativeRoot.startsWith('..') || path.isAbsolute(relativeRoot)) {
    throw new Error('La cartella da analizzare deve trovarsi dentro il repository.')
  }
  if (!fs.lstatSync(root).isDirectory()) throw new Error(`Cartella non valida: ${root}`)

  const files = listCrdFiles(root)
  if (!files.length) throw new Error(`Nessun file .crd trovato in ${root}`)

  const results = files.map(file => {
    const source = fs.readFileSync(file.absolute, 'utf8')
    return { file: `songs/${file.relative}`, issues: auditText(source) }
  })
  const report = buildReport(results, process.env.GITHUB_SHA ?? 'locale')

  fs.writeFileSync(output, report + '\n', 'utf8')
  const totalIssues = results.reduce((sum, result) => sum + result.issues.length, 0)
  const filesWithIssues = results.filter(result => result.issues.length).length

  console.log(`File CRD analizzati: ${results.length}`)
  console.log(`File con anomalie: ${filesWithIssues}`)
  console.log(`Anomalie rilevate: ${totalIssues}`)
  console.log(`Rapporto: ${path.relative(process.cwd(), output)}`)
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  try {
    run()
  } catch (error) {
    console.error(error instanceof Error ? error.message : error)
    process.exitCode = 1
  }
}
