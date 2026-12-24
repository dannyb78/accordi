# AC02 — Consolidamento architetturale M02 — Piano operativo
Data: 24 dicembre 2026. Baseline: 160200dd1725788027b2663f4ee9fcc470fa6cb3.
Documento di coordinamento per AC00, da integrare previa revisione. Nessuna implementazione o pubblicazione implicita.

## Decisioni approvate da Daniele
- Unica distribuzione personale Chords Viewer alla radice /accordi/, superamento Demo/Preview.
- Priorità PR #153; recupero selettivo #156 senza merge integrale; #101 indipendente; pulizia branch M03.
- D21–D24 invariati. Nessuna migrazione automatica delle chiavi locali: primo avvio online, recupero JSON pubblici, snapshot fallback. Reinstallazione PWA se necessaria.
- Dopo collaudo positivo, reindirizzare /accordi/preview/ alla radice e gestire disattivazione del worker precedente; non cancellare indiscriminatamente storage dell'origine.
- Tre livelli di rollback, mantenendo il ritorno alla doppia distribuzione fino all'accettazione.
- Piano di collaudo V08 approvato. Impostazioni: versione, identificativo build, data; timestamp deterministico D50 non necessario. Formato identificativo da definire.

## Ricognizione V01–V06
Albero Git completo non troncato: 258 elementi, 252 file, 6 directory, 168 CRD, 17 file *.test.mjs, tre workflow. main coincideva con baseline. Analisi statica, non esecuzione test.
PR #153 aperta, head 3bba22817bdc6aba7e0996097e1a06e187835e0f: collaudo HTML locale parziale, tre righe controlli e Avvia troppo largo; Canta ultimo comando approvato; stato connessione assente e Wake Lock da verificare HTTPS. Nessun merge. #156 aperta, head b7383546329df1d4758cf5f8414e33b81cd9d19d: recuperare singolo artefatto/deploy e verifiche locali, non doppia build né timestamp complesso. #101 aperta, head 9b4e8b82ba28d16cd8f56cbc7188c41155a49896: non mergeable, causa da verificare, nove test non eseguiti secondo descrizione.

## Inventario operativo
Modificare build-web.mjs (generatore parametrico, dati reali o fixture), prepare-release.py (packaging), check-release.mjs, verify-demo.py (adattare e rinominare), package.json, .github/workflows/preview.yml, .github/workflows/test-pr.yml, preview.test.mjs, preview-update.test.mjs. Verificare main.ts, index.html, playlist-ui.ts, web/offline.js, test.mjs, LICENSING.md. Dismettere build-preview.mjs, prepare-preview.py, .github/workflows/pages.yml solo dopo recupero funzionalità e verifica; preservare rollback.
Preservare catalog.mjs, collections.mjs, collections.ts, metadata.ts, music.ts, wake.ts, playlist-store.ts, playlists.ts, preferences.ts, schemi, package-lock.json, LICENSE, vite.config.mjs, inline.mjs, web/manifest.webmanifest, web/sw.js, icone e suite di regressione. Proteggere songs/, song-ids.json, collections.json, playlists.json, preferences.json; unica rinomina raccolta già approvata in #153. Aggiornare README, AGENTS e docs/02_architecture.md, 04_ui_ux.md, 05_decisions.md, 06_roadmap.md, 07_test_plan.md, 15_pages.md, 18_preferenze.md secondo implementazione effettiva; non sovrascrivere decisioni concorrenti.

## Architettura target
Un generatore web, una build pubblicabile, un pacchetto Pages con integrità, avvisi e sorgenti conformi alle licenze. Fixture sintetiche per test non pubblicate; HTML autonomo preservato. Registrazione UUID conservativa; revisioni app e dati distinte; snapshot coerenti e rollback storico senza live. Trigger automatici songs/** e song-ids.json invariati; nessun trigger playlists.json/preferences.json; dispatch manuale per codice e rollback. Daniele avvia le pubblicazioni manuali. Nessun nuovo permesso, costo o servizio.
D24: GET pubbliche Contents API su main per i due JSON, PUT amministrativi D21 con SHA indipendenti, ultima copia valida locale, fallback incorporato, intervallo automatico minimo cinque minuti, sync manuale, nessun token persistente o scrittura offline. Nessun aggiornamento invasivo durante lettura. Le chiavi accordi:shared:v1: dipendono da location.pathname; il worker separa cache per scope. Il vecchio worker Preview può sopravvivere al deploy: verificare strategia di disattivazione e redirect anche con client già installato.

## Sequenza
I01 completare #153; I02 generatore unico; I03 packaging/licenze; I04 suite test; I05 workflow unico; I06 collaudo e migrazione; I07 dismissione componenti; I08 accettazione AC00. #101 parallela non bloccante. Non pubblicare prima di autorizzazione. 

## V07 Migrazione e rollback
Registrare SHA app/dati e ultima distribuzione funzionante; verificare dati condivisi remoti, integrità e test, predisporre e provare rollback. Dopo autorizzazione Daniele avvia workflow; verificare deploy, aprire radice online, attendere sync/cache, verificare catalogo, playlist, preferenze, installazione e offline su Motorola e tablet; dismettere vecchie installazioni e verificare redirect solo dopo esito positivo. Nessuna cancellazione globale storage.
R1: build con revisione dati storica compatibile, snapshot senza live. R2: ripristino codice funzionante via PR e pubblicazione. R3: ritorno temporaneo Demo/Preview via PR e pubblicazione; mantenere disponibile fino ad accettazione. Nessun force push, nessuna riscrittura main o ripristino automatico JSON correnti. Bloccare deploy se build o pacchetto non validi. Procedure R2/R3 da implementare e provare.

## V08 Criteri di accettazione
A01–A12: CRD invariati, UUID invariati, tutti i brani, parsing/trasposizione, playlist, preferenze, responsive nove larghezze #153, PWA install/cache/update, D24, packaging/licenze/sorgenti, HTML autonomo, rollback simulato.
B01–B08: una build pubblicabile, un artefatto completo, trigger archivio preservati, nessuna build per JSON condivisi, dispatch funzionante, deploy bloccato su errore, permessi invariati, nessun costo/servizio nuovo.
C01–C14: catalogo coro Palazzaccio e ricerca; lettore; responsive max due righe; Canta e stop scroll; A−/A+; Wake Lock e icone; playlist; preferenze; sync due dispositivi senza build; offline modalità aereo; aggiornamenti; versione/build/data; migrazione radice; redirect vecchio URL. C14 dopo collaudo positivo delle altre funzioni.
Bloccante: sospendere pubblicazione o rollback. Significativa: correggere prima di accettazione. Minore: issue programmata. AC00 accetta dopo test obbligatori positivi e assenza di anomalie bloccanti/significative.
 
## Stato e limiti
V01–V06 completati in sola lettura; V07–V08 approvati; V09 documentale. Nessuna nuova build, test runtime o migrazione eseguiti in questa ricognizione. Il workflow temporaneo di collaudo HTML #153 (branch ac02/m021b-collaudo-artifact, commit b40c83ac5e1cdf96ba775a950b0e147af20cca67, run 51646063645) è precedente a V01–V09 e non ha pubblicato Pages. Conservare vincolo Instant per preparazione; fermarsi se implementazione non verificabile. AC00 deve coordinare integrazione documentale e aggiornamento roadmap evitando conflitti con #153/#156/#101.


## Avanzamento I01 — 24 dicembre 2026
AC00 accetta il resoconto parziale AC02: I01.1 ricognizione e I01.2 recupero collaudi completate; I01.3 analisi completata, implementazione sospesa per vincolo Instant; I01.4 e successive non avviate. Baseline e2da8f90b0907ea6d36cff323fee888ee91d7ca5; PR #153 aperta, head 3bba22817bdc6aba7e0996097e1a06e187835e0f; CI precedente positiva run 51613477609 secondo resoconto AC02, non riverificata da AC00. Cause individuate: Canta separata, righe griglia non esplicite, Avvia espansivo, test incompleto dei controlli visibili. Proposta accettata per implementazione futura: prima riga traspositore e A−/A+; seconda Avvia/Pausa compatto, velocità (120 CSS px), ripristino velocità, Canta ultimo; mantenere identificativi e logica. Verificare effettivo ingombro anche a 320 CSS px. File previsti index.html, style.css, web.test.mjs sul branch #153. Nessuna modifica applicativa o nuovo test. Ripresa: implementazione, regressione, collaudo HTTPS autorizzato (Wake Lock e indicatori inclusi), coordinamento roadmap con #159 preservando entrambe le integrazioni documentali, resoconto AC00 e accettazione prima del merge #153. Non avviare I02; modifiche applicative sospese fino al ripristino dei limiti settimanali. Nessuna pubblicazione implicita.


## Aggiornamento RF21 · 24 dicembre 2026
RF21 (#12): priorità bassa, milestone da definire. Strumento permanente per elencare i CRD non conformi del repertorio effettivo, indicare file, riga e motivo, distinguere anomalie sintattiche da dubbi musicali, consentire la scelta progressiva del prossimo brano da correggere manualmente e aggiornare l'elenco dopo le correzioni. Nessuna correzione automatica, nessun blocco della consultazione. Sede e modalità da decidere (strumento autonomo o integrato, eventualmente con editor CRD). Nessun audit del repertorio di prova richiesto. PR #101 conservata aperta e sospesa, senza merge o workflow; mandato AC01 revocato. Nessun impatto su M02. La precedente indicazione di prosecuzione parallela #101 è superata.
