# D61 · P04 — Navigazione gerarchica

29 dicembre 2026 · Issue #185 · v0.8.0. Candidato **P04-A, preparazione UI**.
Base P02 #205 `1e94db152e1adb66ae46f0444b0096cd2104eda7`, main
`8f8bd76d7c6c5372db1b18390276a2296e17c98b`, P01 #204
`1cae109539e82ce2c5316681f2b935f75196ae7b`. [Contratto P02](23_p02_schema.md).
Non integrare isolatamente e non rendere Ready prima del raccordo P03/P05.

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
  codice applicativo non lo attiva ancora. Nessun cambiamento al lettore.

## Raccordo preventivo AC02 (P04-B, non implementato)

Dopo il checkpoint stabile P03, concordare le modifiche a `main.ts`:

1. Il loader attivo di P03 deve esporre le API P02 normalizzate, incluse
   `resolve(ref)` e `collections()` globali, anche per fallback schema 1.
   Nessuna duplicazione del lifecycle o gestione IDB in P04.
2. In `startApplication` collegare `bindLibraryPickers` agli elementi
   `#packagePicker/#package`, `#collectionPicker/#collection` e alla callback
   `selectCollection(id)`. Non usare più la precedente `picker.onchange` o
   ricostruzione diretta degli option. `rebuildViews` conserva la mappa
   esistente di filtro/posizione e usa `refresh(preferred)` come unica fonte
   di selezione; `selectCollection` usa il metodo omonimo dei pickers anche
   per apertura diretta da history. Gestire la selezione iniziale nel
   modello attivo. Non aggiungere voci History API per cambio selettore.
3. `rebuildRepertoireLibrary` richiama refresh soltanto dopo l'adozione al
   confine sicuro esistente; preservare query, posizione e focus per
   collectionId, evitando di sovrascrivere la posizione della destinazione.
   `openSong`, `restoreView`, `showCatalog` mantengono SongRef composto,
   stato della playlist e avviso per riferimento non risolvibile. Nessun
   ripiego per UUID del brano/titolo. Se si apre da playlist, non cambiare
   il contesto libreria. Preservare lettore, wake e preferenze.
4. In `playlist-ui.ts` usare il contesto globale `collectionDisplayName`
   per gruppi e righe omonime, anche nel lettore; l'elenco di inserimento
   e `resolve(ref)` restano globali. Non modificare editor dei dati, store,
   formati o regole di sequenza. Verificare che gli optgroup siano
   distinguibili e che tutti gli ID siano invariati.
5. Coordinarsi con P05 per includere il nuovo modulo applicativo nella
   allowlist sorgenti/packaging e aggiungere i test P04 alla sequenza
   `npm test`/D45 senza togliere copertura. `package.json`, pipeline e
   workflow non toccati in P04-A per evitare sovrapposizioni.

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

Candidato congiunto P01/P02/P03/P04-B/P05, test P04 nella regressione D45,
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
