# D61 – P02: schema 2 e loader normalizzato

Checkpoint tecnico P02 (29 dicembre 2026), Issue #185. Base: main
`8f8bd76d7c6c5372db1b18390276a2296e17c98b`, repertorio schema 1 rev. 6.
Contratto architetturale: [23_pacchetti.md](23_pacchetti.md).

## Confini e contratti

- `repertoire.ts` e gli schemi 1 rimangono invariati. `repertoire-v2.ts`
  aggiunge validatori e lettori esplicitamente versionati, controllo
  schema/revisione/SHA sorgente/dimensione/SHA-256 dei byte/UTF-8 e vincoli
  referenziali. Gli schemi JSON separati documentano la struttura; il
  validatore runtime è autorevole per i vincoli tra record.
- Il manifest mantiene gli stessi campi, con schemaVersion 2. Lo snapshot
  aggiunge packages ordinato e packageId in ciascuna collection. Catalogo e
  sources conservano il contratto schema 1: path logico `songs/<relativo alla
  radice della raccolta>.crd`, non il percorso fisico dell'archivio.
- P01 fornisce `{packages, collections}`: package `{packageId,label}`,
  collection `{packageId,collectionId,label,catalog,sources}`, nell'ordine
  stabilito dai registri. Esclude record ritirati e pacchetti senza raccolte
  attive; una raccolta attiva con zero brani è valida. Scansione, registri,
  verifica dei percorsi fisici e preservazione delle identità spettano a P01.
- `encodeRepertoireV2(snapshot, previousRevision, allowedCollectionIds)`
  produce in memoria manifest e byte verificati; controlla la revisione
  successiva e lo scope esatto esplicitamente autorizzato dal chiamante.
  Non scansiona, genera UUID, scrive file o pubblica. L'allowlist ufficiale e
  la verifica dei dati provenienti dai registri spettano a P05.
- `repertoire-legacy.ts`: mapping esplicito, immutabile, unico. Palazzaccio:
  package `e1e5c56e-8d4a-4659-bce3-55fc64b788ea`, collection
  `e30de93f-54af-498e-9038-b7e550426937`. Nessun mapping per nome o percorso.
  Un ID legacy sconosciuto rende non adottabile l'intero candidato. Mapping
  sintetici iniettati esplicitamente solo nelle prove.
- `repertoire-model.ts` normalizza senza alterare snapshot o byte originali.
  Array, oggetti e mappatura sono copie congelate. SongRef rimane
  collectionId + songId, risolto sull'intero modello, non sul package attivo.
- `repertoire-loader-v2.ts`: nuovo loader in memoria con packages(),
  collections(), collectionsForPackage(id), packageForCollection(id),
  resolve(ref), identity(), hasPending(). La preparazione valida l'intero
  candidato prima di cambiare pending; l'attivazione scambia un solo modello
  coerente. Identità e byte devono essere verificati dal chiamante mediante
  verifySupportedSnapshot prima di stage/adoptPersisted. L'adozione di un
  rollback già verificato e committato non gestisce highWater: responsabilità
  dello storage P03. Il chiamante impone il confine sicuro esistente.
- Il loader schema 1 in produzione, store IndexedDB, sync, main.ts e
  pipeline non vengono modificati. P03 dovrà collegare i nuovi componenti
  alle transazioni e al fallback verificato senza riscrivere gli snapshot
  schema 1; P04 userà le API normalizzate; P05 integrerà generazione, scope,
  packaging e pubblicazione compatibile. Nessuno schema 2 remoto prima del
  client compatibile.

## Fixture e verifiche

`repertoire-p02-fixtures.mjs`: F01–F15, dati sintetici, identificativi e
contenuti condivisi con P01 (#204) per A/A1 e B/B1/B2/B3; F01 usa gli ID
legacy ufficiali con un contenuto sintetico. Nessun dato Scout.
F14 verifica che il modello distribuito rifiuti metadati di ritiro: la
conservazione dei tombstone e la loro esclusione avvengono in P01.
P02-T01–T12: validazione schema 1 e 2, adattamento, rifiuto legacy ignoto,
integrità, appartenenza, ordine, collisioni, riferimenti playlist/preferenze,
attivazione in memoria, fallback/rollback del modello e identità dei byte.

`npm run test:repertoire:p02` esegue TypeScript strict e i 12 test.
Incluso in npm test e quindi nella regressione CI D45 esistente, senza
modificare workflow. Le prove transazionali IndexedDB e browser integrate
restano P03/P04; non equivalgono alle prove in memoria di P02.

## Evidenze del candidato

Esecuzione locale: P02 12/12, TypeScript strict positivo; regressioni
repertoire, session, sync, collections, catalog, playlists, preferences:
112/112. Ricostruzione dalla baseline main: schema 1 rev. 6, 175 brani,
SHA-256 `a4b4386bd8171edb4572425e2dbe2877ebe959fe4d62dcbf751960b134872872`,
identico al ripristino R1. Proiezione schema 2 rev. 7 in sola memoria:
cataloghi, identificativi e sorgenti normalizzati identici; nessuna
scrittura sui branch dati. Nessuna prova CI remota o su dispositivi
rivendicata per questo blocco.
