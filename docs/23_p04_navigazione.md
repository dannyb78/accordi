# D61 · P04 — Navigazione gerarchica

29 dicembre 2026 · Issue #185 · v0.8.0. Candidato **P04-B, integrazione runtime**.
Base P02 #205 `1e94db152e1adb66ae46f0444b0096cd2104eda7`, main
`8f8bd76d7c6c5372db1b18390276a2296e17c98b`, P01 #204
`1cae109539e82ce2c5316681f2b935f75196ae7b`. [Contratto P02](23_p02_schema.md).
PR Draft #207 su P02. Integrare solo nel candidato unitario con P01, P03 e P05.

## Componente indipendente

- `repertoire-navigation.ts` consuma soltanto le API normalizzate P02
  `packages()`, `collections()`, `collectionsForPackage(id)`,
  `packageForCollection(id)`. Non legge percorsi fisici, storage o snapshot
  pending e non attiva il repertorio. Non modifica `SongRef`.
- Due selettori nativi in libreria, nell'ordine Pacchetto, Raccolta, Ricerca.
  Un solo pacchetto implica il livello pacchetto; una sola raccolta nel
  pacchetto implica il livello raccolta. I selettori impliciti sono nascosti
  e disabilitati. Una raccolta vuota rimane selezionabile. Ordine P02.
- Selezione per UUID, ultima raccolta per pacchetto in memoria di sessione.
  Alla ricostruzione preservare collectionId anche se cambia appartenenza;
  se manca, preferire una raccolta rimanente del pacchetto precedente, poi
  la prima del primo pacchetto disponibile. Non ripristinare in automatico
  una raccolta scomparsa alla sua ricomparsa se l'utente ne ha selezionata
  un'altra. Il modello P02 valido contiene almeno un pacchetto e ogni
  pacchetto almeno una raccolta attiva.
- Omonimie di etichette nello stesso selettore: aggiunta dell'UUID solo ai
  nomi ambigui (confronto senza distinzione di maiuscole). Testo inerte,
  valori UUID; `collectionDisplayName` include il contesto del pacchetto
  quando più pacchetti sono disponibili. Non aggiunge packageId a playlist
  o preferenze; la risoluzione di un brano resta globale via `resolve(ref)`.
- `bindLibraryPickers` collega i due select; `refresh(preferred?)` e
  `selectCollection(id)` aggiornano selezione e UI senza generare callback.
  Soltanto un cambio utente valido invoca `onSelect(collectionId)`; gli
  eventi obsoleti non commutano a un'altra raccolta fuori dal pacchetto.
  Il chiamante usa il risultato di refresh/selectCollection e mantiene
  l'unica mappa esistente di filtro/posizione per collectionId.
- `index.html` e `style.css` includono il selettore pacchetto, inizialmente
  nascosto, e adeguano scroll-margin al numero di livelli visibili. Il
  runtime lo attiva con il loader gerarchico. Il lettore mostra il contesto della raccolta.

## P04-B · integrazione eseguita

Raccordo AC02 in #185. Dipendenze della copia congiunta di prova:
[P03](23_p03_persistenza.md) #206 `5ed027e4bbac07fd08bf31329fbc5693081ac389`
e [P05](23_p05_pipeline.md) #208 `2a371576637a298ce37b20f01bb9fc0805586bb6`.
I moduli di questi due branch non sono duplicati in #207. La PR da sola
non è compilabile sulla base P02. Mantenere Draft fino al candidato unitario.

- `main.ts` usa il flag PACKAGE_REPERTOIRE di P05. Il testo incorporato
  viene codificato in UTF-8 senza ricostruire il JSON e passato con il
  manifest originale a createPersistentPackageRepertoireLoader. I test
  legacy senza flag mantengono il loader precedente.
- setupPackageRepertoireSession collega gli hook safe/adopted/changed di
  P03 solo dopo il ripristino della cronologia. Il primo controllo legge lo
  stato col confine chiuso. Se esiste già un pending, la promozione attende
  il rientro esplicito in libreria. P03 conserva la gestione dello storage,
  delle transazioni e degli aggiornamenti. Il lettore aperto resta protetto.
- Il selettore aggiorna la mappa esistente di filtro e posizione per
  collectionId. Nessun nuovo stato history per il cambio di selettore.
  L'adozione aggiorna i selettori e conserva il focus per brano disponibile.
  Cronologia e playlist continuano a usare i due ID originali. Le playlist
  usano la vista globale readonly, incluse le etichette contestuali per
  righe e inserimento. Nessun cambio a salvataggi o formati.
- build-release.mjs e prepare-official.py includono repertoire-navigation.ts.
  Le copie temporanee di test importano l'elenco dei moduli da
  repertoire-p04-files.mjs. Nessuna fixture entra tra le sorgenti di release.
  D45 esegue P04-A, P04-B e browser tramite npm run test:web.

## Prove P04-B sulla composizione locale

- TypeScript strict e build della fixture legacy con npm run build:web positivi.
- Node 24, `node --test repertoire-p04-runtime.test.mjs`, 3/3 positivi.
  Allineamento delle due liste sorgenti e fallback integrato schemi 1 e 2
  con storage indisponibile, testo UTF-8, selezione, playlist e preferenze.
- Build isolate sintetiche v0.8.0 con buildRelease e i due schemi positive.
  Verificati clientSchemaVersion 2, impronta incorporata e marker DB v2.
  Per schema 2 usare `node repertoire-p04-browser.test.mjs --build-only`.
  La modalità ordinaria aggiunge Chromium a 360/768/1280 px per filtri,
  raccolta vuota, cronologia, preferenze, playlist trasversale e riferimenti
  mancanti. Chromium e IndexedDB nativo restano da eseguire in P06/P07.
- Verificata la composizione a tre vie dei file condivisi package.json,
  build-release.mjs e prepare-official.py con P03/P05. Nessun merge Git,
  modifica ai workflow, pubblicazione o caricamento reale. Per annullare
  il blocco prima dell'integrazione escludere la PR dal candidato.

## Verifiche P04-A effettive

Su copia locale dei moduli al commit P02 (nessun CRD reale):

```sh
node --test repertoire-p04.test.mjs repertoire-p02.test.mjs
./node_modules/.bin/tsc --noEmit --target es2022 --moduleResolution bundler --module esnext --strict --skipLibCheck --allowImportingTsExtensions repertoire-navigation.ts
```

22/22 positivi (P04-T01–T10 + P02-T01–T12) e TypeScript strict positivo.
Fixture P02 F01–F07, più variazioni sintetiche di ordine, etichette e ritiri.
P04-T01–T10 coprono schema 1 singolo, 2/4, raccolta vuota, memoria,
selettori impliciti, omonimie, rinomina/spostamento, ritiro/ripristino,
pending non visibile, eventi obsoleti e risoluzione globale playlist.
Il DOM dei test è un double minimo, non un browser. Chromium non eseguibile
nell'ambiente (binario `/usr/lib/chromium/chromium` assente). Nessun test
browser, offline fisico o regressione completa dichiarato. Nessuna CI Ready.

## P06 · condizioni e verifiche residue

Candidato congiunto P01/P02/P03/P04-B/P05, regressione D45,
fixture sintetica 2 pacchetti/4 raccolte (una vuota, titoli/UUID collidenti),
poi repertorio reale Palazzaccio + Scout (2 pacchetti, 4 raccolte, locale
fino alle autorizzazioni operative distinte). Verificare 360/768/1280 px,
Windows e dispositivi Android, tastiera/focus/accessibilità dei selettori,
assenza overflow e occlusione delle righe, ricerca/posizione per raccolta,
ritorno/avanti, cronologia obsoleta, apertura/avanti/indietro playlist
multiraccolta, preferenze, trasposizione, autoscroll, Wake Lock, avvio
freddo offline, aggiornamenti al confine sicuro, rinomina/ritiro/ripristino
senza perdita dei riferimenti, regressione lettore e collaudo D45.
Nessun merge, pubblicazione, migrazione, cambiamento CRD o dati remoti.
