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


## Issue #137 — Analisi CI01–CI06 (24 dicembre 2026)

Proposta AC02 in attesa di accettazione AC00; implementazione rinviata a I04/I05. Baseline di ricognizione: d7549554acd8e0601044fcb3d5531cca15a98986.

CI01: inventario test-pr.yml, pages.yml e preview.yml. CI02: PR #136 (56 commit, 21 run: 2 successi, 2 fallimenti, 17 annullamenti), PR #153 (37 commit, 19 run: 5 successi, 8 fallimenti, 6 annullamenti). Totale 93 commit, 40 run, 23 annullamenti (57,5%). Durata cumulativa da avvio a ultimo aggiornamento: 43m27s, di cui 12m34s per run annullate; non equivale a occupazione runner o consumo fatturabile. Run finali positive 51458304657 (head ebfc34b5fbde18de65e368f113fc64b425c12b53) e 51613477609 (head 3bba22817bdc6aba7e0996097e1a06e187835e0f). CI03: aggiornamenti ravvicinati e trigger automatici; concurrency già attiva; fallimenti intermedi potenzialmente utili. CI04: preferire raggruppamento push e Draft/Ready; mantenere dispatch manuale e concurrency; escludere debounce personalizzato; cache e artefatti da valutare senza presumere risparmi.

CI05: proposta Draft durante sviluppo, regressione automatica completa sospesa in Draft, manuale disponibile, regressione automatica al passaggio Ready e ai successivi aggiornamenti rilevanti. Considerare converted_to_draft per annullamento delle run automatiche. Verificare interazione tra filtri documentali, eventi di transizione e concurrency manuale/automatica. Job saltato non equivale a test positivo. Prima del merge verificare stato Ready, head SHA, baseline main e candidato effettivamente testato; rivalidare se main avanza. Controllo procedurale, nessuna nuova branch protection proposta. D32/D33 preservate; nessuna riduzione della copertura, modifica CRD, trigger JSON condivisi, pubblicazione implicita o costo nuovo. Trigger repertorio invariati.

Criteri di accettazione futuri T01–T14: apertura Draft senza regressione completa; push Draft senza regressione completa; dispatch manuale disponibile; Ready avvia regressione; push Ready riavvia; annullamento run automatiche superate; ritorno Draft interrompe regressione automatica; fallimento impedisce merge procedurale; job saltato non accettato; modifica candidato invalida esito; avanzamento main richiede rivalidazione; esclusione sole modifiche documentali; trigger pubblicazione e dati condivisi invariati; copertura e integrità repertorio preservate. Verificare esplicitamente il candidato di merge anche per dispatch manuale.

CI06: consolidamento documentale. Nessuna implementazione o nuovo test runtime; Issue #137 aperta fino a implementazione, collaudo e misurazione. Nessuna nuova milestone; I04 consolidamento suite, I05 revisione workflow. Nessuna interferenza con I01.3 o PR #101/#153/#156.

### Accettazione AC00 — 24 dicembre 2026

D45: AC00 accetta CI01–CI06 (PR #161, squash 489055a986bd5d1e2a9d92460161afb56ecc6b34) e approva la strategia Draft/Ready: raggruppare gli aggiornamenti, test manuali intermedi disponibili, regressione automatica completa al passaggio Ready e ai successivi aggiornamenti rilevanti, concurrency invariata. Verificare head, baseline main e candidato effettivamente testato prima del merge; job saltati non equivalgono a successo. D32/D33, copertura, repertorio e trigger di pubblicazione/dati invariati. Implementazione in I04/I05 secondo i 14 criteri del piano M02; Issue #137 aperta fino a collaudo e misurazione. Nessuna anticipazione di I02 o modifica ai workflow. Consumo runner non ancora misurato.

## Raccordo audit AC00 · D49 · 25 dicembre 2026

#150 e #151 alta, #154 media; precedenza I01 e PR #153 invariata. #155 e #157 chiuse per superamento architetturale: mantenere versione, identificativo build e data (C12), integrità, rollback e recupero selettivo PR #156. #98 bassa, misurare dopo M02. #137 alta, D45 invariata. #163 alta: run Preview #51672399413 fallita nel confronto D18 index.html, deploy saltato; causa specifica da accertare. AC00 deve decidere prima di I02 se ripristinare i trigger CRD correnti e ottimizzare dopo M02 o valutare distribuzione leggera direttamente in M02. Fino a decisione esplicita, contratto e criteri M02 invariati. Nessun workflow o deploy autorizzato. Riconciliare numerazione candidata D45–D48 di PR #153 con D45 ufficiale e D49 prima del merge. RF12/RF23 accettate nel collaudo utente, #132 resta aperta.
