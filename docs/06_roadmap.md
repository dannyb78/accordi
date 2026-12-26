# 06 · Roadmap

Le milestone seguenti sono documentali. Lo stato delle singole attività è nelle Issue.

| Tappa | Condizione di uscita |
|---|---|
| M01 Avvio | Documentazione e struttura integrate con tutti i CRD invariati |
| v0.1 Prototipo · accettato | [Campione](https://github.com/dannyb78/accordi/issues/1), [parser e trasposizione](https://github.com/dannyb78/accordi/issues/2), [resa multidispositivo](https://github.com/dannyb78/accordi/issues/3) accettati |
| v0.2 Visualizzatore · chiusa tecnicamente | [Comandi e trasposizione](https://github.com/dannyb78/accordi/issues/10) verificati in Chromium |
| v0.3 Catalogo · chiusa e accettata | [Ricerca e apertura](https://github.com/dannyb78/accordi/issues/14) completate e [collaudo locale di Daniele](10_catalogo.md) superato. Prima di pubblicare verificare archivio, licenze, diritti e dati personali e chiedere autorizzazione |
| v0.4 chiusa | RF13 locale e RF14 tecnico accettati. RF12 ripianificato |
| v0.5 HTTPS e PWA · accettata (demo D18) | [Demo pubblicata](https://github.com/dannyb78/accordi/issues/28) con due esercizi sintetici. [Installazione, RF13 e RF14 su Android](15_pages.md) confermati da Daniele |
| v0.6a · accettata (M01–M03) [Raccolte](https://github.com/dannyb78/accordi/issues/43) | Cartelle, registri e indici indipendenti, selezione e isolamento offline. Compatibilità con raccolta singola. Collaudo HTML multiraccolta di Daniele e prove PWA multiraccolta M03 superati. Collaudo fisico Android alla prossima distribuzione autorizzata, separato dalla chiusura. [Piano operativo](16_raccolte.md) |
| v0.6b [Playlist](https://github.com/dannyb78/accordi/issues/55) · accettata (M01–M04) | Preview v0.6b pubblicata e collaudata: salvataggio reale, propagazione automatica e secondo dispositivo offline verificati. [Piano operativo](17_playlist.md) |
| v0.7 RF12 · M01–M04.4 accettate | M04.4 accettata da AC00 il 23 dicembre 2026: PR #99 rimuove i trigger push dei soli JSON; verificati due commit consecutivi su preferences.json senza workflow associati, sincronizzazione online tra dispositivi e Preview manuale riuscita. La prova dinamica songs/** è riuscita: aggiunta/rimozione di un file temporaneo hanno avviato due Preview push concluse con successo (#51448779158 e #51448975471); il file è stato rimosso. song-ids.json resta configurato ma senza prova dinamica dedicata. Il comportamento offline corrente resta invariato; la persistenza esplicita delle bozze offline è demandata alla #132. RF12 (#22) e RF23 (#67) accettate e chiuse il 25 dicembre 2026 (D49). [Piano operativo](18_preferenze.md) |
| v0.8 Gestione repertorio | Editor CRD (#164), gestione conflitti, importazione singolo CRD (#76); RF21 rinviata senza milestone |
| v0.9 Interfaccia | Modalità scura (#166), notazione (#165), fullscreen (#168), diagrammi (#167); collaudo multidispositivo. RF19 caratteri e RF22 solo testo già completate |
| v1.0 Consolidamento | Import/export playlist (#75), import/export archivio musicale (#95), regressione e collaudo reale |
| Evoluzioni | Multiutente, ruoli e accesso riservato |

## Dopo v1.0 · [Repository separati e accessi](https://github.com/dannyb78/accordi/issues/41)

AC02 approfondirà la fattibilità prima di proporre lo sviluppo. Su fc19ed8 generate(root) ha prodotto due indici separati con UUID distinti e stabili alla rigenerazione per file sintetici omonimi in radici diverse. Dopo la base realizzata in v0.6a restano da verificare repository distinti e accesso per login. Proteggere anche sorgenti, indici e cache.

La correzione Indietro Android [#46](https://github.com/dannyb78/accordi/issues/46) è integrata e collaudata sul Motorola nella Preview. Issue chiusa. D18 resta invariata; il perimetro di prova pubblico D20 non equivale a protezione degli accessi. Restano da valutare separazione e riservatezza del repertorio definitivo.

## Attività parallela · v0.6a Preview personale (#57) · accettata

Preview pubblica di prova autorizzata, automazione di dati e UUID collaudata (#57). Registro 168 attivi e un ritirato al momento dell’accettazione. Codice applicativo fissato e D18 invariata. Nessun aggiornamento applicativo automatico; per una nuova revisione occorre consenso.

## Correzioni non bloccanti

- [#120 CI · Saltare la suite applicativa nelle PR esclusivamente documentali](https://github.com/dannyb78/accordi/issues/120): PR [#121](https://github.com/dannyb78/accordi/pull/121) integrata; regressione completa superata dal run [#51431358107](https://github.com/dannyb78/accordi/actions/runs/51431358107). Verificato il percorso leggero con PR [#122](https://github.com/dannyb78/accordi/pull/122) e run [#51431776192](https://github.com/dannyb78/accordi/actions/runs/51431776192): check `test` verde, installazione Node/Chromium e suite applicative saltate. PR [#123](https://github.com/dannyb78/accordi/pull/123) integrata per rendere esplicito il fallback a regressione completa se `git diff` fallisce; run [#51432177430](https://github.com/dannyb78/accordi/actions/runs/51432177430) verde. Verifica finale del percorso solo documentale sulla versione aggiornata prevista con PR #124.

- [#98 Ottimizzazione tempi pipeline Preview](https://github.com/dannyb78/accordi/issues/98): attività tecnica non bloccante, in corso. Dopo PR #115, run #51425958385 (cache miss) 5 min 38 s; run #51428640823 (cache hit npm e Playwright) 6 min 15 s, con step di generazione/verifica di 5 min 05 s. Rispetto alla baseline #51422137909 (6 min 50 s) il run cache-hit è −35 s, ma è 37 s più lento del precedente cache-miss: dati variabili, beneficio stabile non dimostrato. Copertura invariata.
- [#117 RF19 · Includere il titolo del brano nel ridimensionamento](https://github.com/dannyb78/accordi/issues/117): rifinitura approvata; A−/A+ ridimensiona anche il titolo mantenendo la gerarchia tipografica.
- [#128 UI · Allineare verticalmente Modalità canta](https://github.com/dannyb78/accordi/issues/128): piccola correzione esclusivamente grafica, implementabile nella stessa PR RF19 ma tracciata separatamente.

- #61 AC03 · Correzione add/sus inclusa e collaudata nella Preview v0.6b; chiusa.
- #65 AC03: intestazione lettore rimossa funzionalmente con M03; verificata M04 e chiusa.
- #64 AC02: controllo periodico aggiornamenti PWA aggregato alla review grafica PR #136.

Nessuna anticipazione delle altre funzioni o pubblicazione implicita.

## Funzionalità aggiuntive · priorità aggiornate D25

- Priorità molto bassa · [#75 Importare una playlist o tutte le playlist](https://github.com/dannyb78/accordi/issues/75). Prevedere anche l’esportazione singola. Esporta JSON ed Esporta bozza producono oggi il documento completo.
- Priorità media · [#76 Importare un brano da file](https://github.com/dannyb78/accordi/issues/76).
- Suggestione, priorità molto bassa · [#77 Accordatore](https://github.com/dannyb78/accordi/issues/77).

Priorità bassa: RF16 notazione, RF18 diagrammi, RF19 dimensione del testo e [#95 import/export archivio musicale](https://github.com/dannyb78/accordi/issues/95). RF22 solo testo passa a media, RF20 fullscreen a molto bassa. Nessuno di questi interventi condiziona v0.7.

D22: preferenze condivise pubbliche in v0.7; login, ruoli e personalizzazione individuale da valutare successivamente, senza anticiparne lo sviluppo.

## Review grafica AC00 · PR #136
Le rifiniture in coda sono accorpate in un'unica PR, con Issue distinte: #64 controllo aggiornamenti PWA; #85 valutazione menu (etichette dei tab mantenute); #86 icona monitor/lucchetto; #100 etichetta «Aggiorna dati condivisi»; #131 informazioni release; #134 indicatori globali e barra icon-only. Decisione D37 e specifica in docs/04_ui_ux.md.

## v0.7 · D24 e M04.4
M04.2 ha evidenziato il ritorno allo snapshot precedente dopo salvataggio e riapertura; il conflitto reale resta da approfondire. M04.3 (PR #93, ab48c86) accettata tecnicamente. M04.4 è stata accettata da AC00 il 23 dicembre 2026: PR [#99](https://github.com/dannyb78/accordi/pull/99) integrata con merge commit `7c81467bd440d987249004e10c14265b0df4378b`; rimossi esclusivamente i trigger push per `playlists.json` e `preferences.json`, mantenendo `songs/**`, `song-ids.json` e `workflow_dispatch`. La prova dinamica songs/** è riuscita con le Preview push #51448779158 e #51448975471; il file temporaneo è stato rimosso e verificato assente. I trigger song-ids.json e workflow_dispatch restano configurati; non è stata eseguita una prova dinamica dedicata a song-ids.json. Le bozze offline persistenti restano demandate alla #132. RF12 (#22) e RF23 (#67) accettate e chiuse il 25 dicembre 2026 (D49). v0.8 invariata.

D25: accordatore senza milestone; dopo v1.0 login, ruoli, accessi per raccolta e preferenze individuali. Le funzioni a priorità molto bassa non bloccano le release.

## RF22 · completata e pubblicata

L'Issue [#40](https://github.com/dannyb78/accordi/issues/40) è stata accettata da AC00 il 23 dicembre 2026. PR [#104](https://github.com/dannyb78/accordi/pull/104) integrata in main; test PR #51404861255 superati; Preview pubblicata con run #51408408574 su https://dannyb78.github.io/accordi/preview/. L'utente ha verificato il funzionamento della modalità canta e la persistenza della scelta per sessione. RF22 completata senza spostare le altre milestone.

## Rifinitura lettore · #105 · implementata e collaudata

PR [#106](https://github.com/dannyb78/accordi/pull/106) integrata il 23 dicembre 2026 con commit `c0cfce4af48a5e0a7fa15598b3cd4c7c1e0296ed`. Test [#51411787732](https://github.com/dannyb78/accordi/actions/runs/51411787732) superati: npm test 15/15, npm run test:web superato e verifiche Chromium a 360/768/1280 px. Issue #105 chiusa. Le cinque revisioni estetiche sono integrate in main e l'utente ha confermato che la nuova Preview è stata pubblicata e che le modifiche grafiche sono visibili e corrette.


## Pulizia tentativo RF22 · 23 dicembre 2026

La PR iniziale [#102](https://github.com/dannyb78/accordi/pull/102) (`ac03/rf22-hide-chords-20261223`) è stata chiusa senza merge perché superata dalla PR [#104](https://github.com/dannyb78/accordi/pull/104), già integrata e collaudata. Nessuna modifica esclusiva del tentativo iniziale è da recuperare. L'utente ha confermato l'eliminazione del branch remoto `ac03/rf22-hide-chords-20261223`; la pulizia è completata.


## RF19 · Dimensione caratteri nel lettore · #110 · completata e pubblicata

I controlli A− / A+ sono presenti nella barra strumenti del lettore e ridimensionano insieme testo e accordi. La scelta resta temporanea per sessione della scheda (sessionStorage), con default 100%, passo 10% e limiti 70–150%. Non è stata introdotta una preferenza persistente: la dimensione predefinita salvabile in Impostazioni sarà valutata successivamente. Nessuna modifica alle preferenze musicali condivise. Specifica in [Issue #110](https://github.com/dannyb78/accordi/issues/110). PR #111 e #112 integrate; test e pubblicazione Preview completati con esito positivo (run #51422137909).


## CI · Nessuna run per PR solo documentali · #125

D32 è stata raffinata con D33: il trigger `pull_request` di `test-pr.yml` ignora i soli file Markdown in `docs/` (cartella e sottocartelle). Le PR esclusivamente documentali non generano più workflow run né log; le PR miste continuano ad attivare la regressione completa. `workflow_dispatch` resta invariato e sempre completo. Il controllo interno D32 è mantenuto come ulteriore fail-safe. Tracciamento: [Issue #125](https://github.com/dannyb78/accordi/issues/125).


### Esito D33 · PR #126 · 23 dicembre 2026

PR [#126](https://github.com/dannyb78/accordi/pull/126) integrata in `main` (squash `153a5716a466fad32f4d24a4826725f27e11a279`). Run completa [#51433779138](https://github.com/dannyb78/accordi/actions/runs/51433779138) superata: regressione applicativa, web/PWA e controllo integrità repertorio. Le PR composte solo da Markdown sotto `docs/` non avviano più il workflow; le PR miste restano soggette alla suite completa. `workflow_dispatch` resta sempre completo. La verifica operativa è stata completata con la PR solo documentale [#127](https://github.com/dannyb78/accordi/pull/127): nessuna run del workflow è stata generata per il commit della PR.


## Rifiniture lettore approvate · #117 e #128

RF19 #117: estendere la scala temporanea A−/A+ anche al titolo del brano, mantenendo la gerarchia responsive. Issue #128: allineare verticalmente il pulsante Modalità canta agli altri comandi senza cambiare la logica RF22. Le due attività restano distinte per tracciabilità e sono accorpate nell'unica PR [#129](https://github.com/dannyb78/accordi/pull/129).

**Esito automatico:** PR #129 ha superato la regressione completa nella run [#51437464689](https://github.com/dannyb78/accordi/actions/runs/51437464689); il controllo aggiuntivo per titoli lunghi alla scala 150% è stato aggiunto e superato nella run finale [#51437993472](https://github.com/dannyb78/accordi/actions/runs/51437993472). La documentazione aggiornata è stata ricollaudata nella run [#51439310585](https://github.com/dannyb78/accordi/actions/runs/51439310585). npm test 15/15, build web, npm run test:web, Chromium 360/768/1280 px, offline/PWA e integrità repertorio superati. **Integrazione completata:** PR [#129](https://github.com/dannyb78/accordi/pull/129) integrata in main con squash commit `5dba2f79047cf2bf4c89e1e73c527fb5b18dea81`; run finale [#51440017373](https://github.com/dannyb78/accordi/actions/runs/51440017373) superata, inclusi test applicativi, web/PWA, tre viewport e integrità archivio. Il workflow Preview usa il commit applicativo collaudato `7f1f39114560d0c3fca17e2e22911e2dfab2e807` in entrambi i checkout `app`. Issue #117 e #128 chiuse. **Distribuzione Preview ancora da avviare manualmente** con `publish=true` e `revision` vuota; fino a quel momento l'app Preview pubblica conserva la versione precedente.


## M04.4 · accettata da AC00 · 23 dicembre 2026

La PR [#99](https://github.com/dannyb78/accordi/pull/99) è integrata. I commit che modificano soltanto `preferences.json` (due salvataggi consecutivi osservati) e `playlists.json` non hanno generato run push; la sincronizzazione online tra dispositivi è stata confermata e la Preview manuale [#51441121741](https://github.com/dannyb78/accordi/actions/runs/51441121741) è riuscita. I trigger musicali `songs/**` e `song-ids.json` restano configurati, ma la loro attivazione effettiva tramite push non è stata riprovata: controllo operativo non bloccante. Le bozze offline persistenti sono fuori dal perimetro M04.4 e demandate alla [#132](https://github.com/dannyb78/accordi/issues/132).

### Esito review grafica · PR #136 · completata

La PR [#136](https://github.com/dannyb78/accordi/pull/136) è stata integrata in main il 23 dicembre 2026 con squash commit `8ba291ed56c4e51dc2bc58e8be8c927fa1db00d1`. La run finale [#51458304657](https://github.com/dannyb78/accordi/actions/runs/51458304657) sul commit candidato `ebfc34b5fbde18de65e368f113fc64b425c12b53` è riuscita: regressione applicativa, web/PWA, viewport 360/768/1280 px e integrità del repertorio. Tutte le sei Issue #64, #85, #86, #100, #131 e #134 sono state aggiornate e chiuse come completate.

La Preview non è stata pubblicata dopo la review grafica: il workflow resta manuale e richiede avvio esplicito. I due checkout `app` di `.github/workflows/preview.yml` sono fissati al commit applicativo verificato `f7558c90a09d9f07536c74ec13b1b991312b7810`. Il test non è più prelevato da uno snapshot storico: dopo la correzione PR [#140](https://github.com/dannyb78/accordi/pull/140) viene recuperato dalla revisione del workflow (`github.sha`). La regressione PR [#51460715826](https://github.com/dannyb78/accordi/actions/runs/51460715826) è riuscita; il successivo workflow Preview resta da eseguire per collaudare la pipeline fino al deploy.

Durante la lavorazione si sono osservate numerose attivazioni ravvicinate di `Test automatici PR`. La nuova Issue [#137](https://github.com/dannyb78/accordi/issues/137), priorità alta, è dedicata alla revisione della strategia dei trigger e al coordinamento delle esecuzioni. Non sono state apportate modifiche ai workflow nell'ambito della review grafica.

## Correzione CI Preview · Issue #139 · 24 dicembre 2026

La verifica Preview [#51459371861](https://github.com/dannyb78/accordi/actions/runs/51459371861) ha evidenziato un errore nel test di pubblicazione, non nell'app: il selettore di stato della Preview veniva applicato anche alla demo D18, che usa un indicatore testuale diverso. La correzione separa i due criteri di readiness e fa prelevare il test dalla revisione del workflow (`github.sha`), così il ref dei dati o il pin della app non possono riportare il test a uno snapshot storico. Nessuna modifica ai trigger o al processo manuale di pubblicazione; Issue #137 resta separata. Tracciamento e criteri in [Issue #139](https://github.com/dannyb78/accordi/issues/139).


## Preview · timestamp deterministico nel test update/rollback · Issue #141 · 24 dicembre 2026

La run [#51461571698](https://github.com/dannyb78/accordi/actions/runs/51461571698) ha superato demo e Preview sui tre viewport, ma il test A/B/rollback falliva perché il timestamp release incorporato nel bundle cambiava a ogni build sintetica. La correzione mantiene intatto il confronto binario e fissa `APP_BUILD_TIME` soltanto per le build di prova; il ripristino finale e le build reali usano il timestamp corrente. Il workflow Preview punta alla nuova revisione applicativa in entrambi i checkout. Issue [#141](https://github.com/dannyb78/accordi/issues/141); il successivo workflow end-to-end deve confermare suite completa e deploy.


### Esito implementazione #141 · PR #142

 Esito implementazione: PR [#142](https://github.com/dannyb78/accordi/pull/142) integrata in main con squash commit `4786dd71d1e9b737cb82099be6f6794b2441a4c8`. La regressione PR [#51462446975](https://github.com/dannyb78/accordi/actions/runs/51462446975) è riuscita: installazione dipendenze/Chromium, regressione applicativa, regressione web/PWA e integrità del repertorio. La CI PR non esegue il test specifico Preview A/B/rollback; occorre confermarlo nella successiva esecuzione manuale del workflow Preview. I due checkout `app` del workflow Preview sono fissati alla revisione applicativa `ff8c476e8cd925e21c9bb7979572624825f8da0f`, che contiene il timestamp configurabile e il test deterministico. La Preview non è stata avviata automaticamente.


## CI Preview · allineamento sorgenti demo D18 · Issue #143 · 24 dicembre 2026

La run Preview [#51463206995](https://github.com/dannyb78/accordi/actions/runs/51463206995) si è arrestata nella verifica dello ZIP della demo: il checkout demo era fissato a `8ca66a1`, mentre il deploy D18 appena completato [#51462828669](https://github.com/dannyb78/accordi/actions/runs/51462828669) proveniva da `5767ceb`. Il pacchetto sorgenti pubblicato include file aggiunti dopo il vecchio pin. La correzione aggiorna il solo pin demo a `5767ceb0b639689793f28cf6e0216a00b5e33a71`; la verifica online di tutti i membri e contenuti dello ZIP resta invariata. Nessuna modifica a dati, app, permessi, trigger o deploy automatico. Issue [#143](https://github.com/dannyb78/accordi/issues/143). Il workflow Preview dovrà essere riavviato manualmente dopo il merge e superare tutte le suite prima del deploy.

### Esito implementazione · PR #144 · 24 dicembre 2026

PR [#144](https://github.com/dannyb78/accordi/pull/144) integrata in `main` con squash commit `e43faf718566547a8b72772ebf434db40cd96d7d`; Issue [#143](https://github.com/dannyb78/accordi/issues/143) chiusa. La regressione PR [#51463739360](https://github.com/dannyb78/accordi/actions/runs/51463739360) è riuscita: regressione applicativa, web/PWA e controllo d'integrità del repertorio tutti verdi. Il workflow Preview non è stato avviato dal merge perché i trigger push restano limitati a `songs/**` e `song-ids.json`. **Resta la verifica end-to-end manuale**: avviare Preview con `publish=true` e `revision` vuota e confermare la corrispondenza ZIP D18, tutte le suite, A/B/rollback e deploy. Nessuna pubblicazione è stata avviata dalla PR.


## Correzione riproducibilità D18 · #145

La Preview [run #51464179116](https://github.com/dannyb78/accordi/actions/runs/51464179116) ha superato la generazione dei 168 brani, ma il confronto con D18 online si è fermato su `sw.js`: il bundle incorporava `APP_BUILD_TIME` generato con `new Date()`, variabile tra ricostruzioni identiche. La correzione #145 rende il timestamp deterministico sulla data di commit e usa lo stesso `github.sha` per ricostruire D18 nei workflow Demo e Preview. I controlli integrali non vengono allentati. Dopo il merge, pubblicazione Demo manuale e poi Preview manuale sul medesimo commit; la correzione è considerata conclusa soltanto con tutte le suite Preview e il deploy riusciti.


### Esito implementazione #145 · PR #146 · 24 dicembre 2026

PR [#146](https://github.com/dannyb78/accordi/pull/146) integrata con squash `b78848d9a38e76e93ec57d442255a085cbc18df0`. CI [#51465293457](https://github.com/dannyb78/accordi/actions/runs/51465293457) verde (regressione applicativa, web/PWA e integrità archivio); Issue #145 chiusa. La soluzione è integrata ma la correzione di riproducibilità D18 non è ancora accettata end-to-end: occorre pubblicare Demo e poi Preview sul medesimo commit main, senza commit intermedi, e controllare tutte le verifiche prima del deploy Preview.


## CI · Test dati condivisi e label UI · #147

Preview [#32](https://github.com/dannyb78/accordi/actions/runs/51466160728) ha superato la ricostruzione e il confronto byte-per-byte dei 10 file D18 (compreso `sw.js`), la Preview con 168 brani a 360/768/1280 px, il test A/B/rollback e la suite playlist. L'ultimo step `shared-data-pwa.test.mjs` è fallito perché il selettore cercava «Sincronizza ora», nome superato dalla label accessibile «Aggiorna dati condivisi» approvata nella review #136. Correzione: allineare i due selettori del test, eseguire il test anche nella CI PR e far usare al workflow Preview lo SHA della run per entrambi i checkout app, tenendo separato `DATA_REF`. Issue [#147](https://github.com/dannyb78/accordi/issues/147). Nessuna modifica funzionale o deploy automatico.


### Esito correzione #147 · PR #148 · 24 dicembre 2026

PR [#148](https://github.com/dannyb78/accordi/pull/148) integrata con squash `c45b3d7d2b778202366897880736994c2d53eff8`; Issue #147 chiusa. CI [#51467709782](https://github.com/dannyb78/accordi/actions/runs/51467709782) completata con successo: regressione applicativa, web/PWA, nuovo test dati condivisi a 360/768/1280 px e integrità archivio. I selettori usano «Aggiorna dati condivisi»; i checkout app del workflow Preview usano la revisione della run, indipendente da `DATA_REF`. Il test dati condivisi è ora incluso nella CI PR. La pubblicazione Preview resta da eseguire manualmente dopo il deploy Demo sul medesimo commit.


## Chiusura pipeline Preview · 24 dicembre 2026

La pubblicazione end-to-end è stata completata sul commit `e5002d9a0b0840790b7ce6832616248e94ed90db`, con Demo manuale [#51531181700](https://github.com/dannyb78/accordi/actions/runs/51531181700) e Preview manuale [#51531470396](https://github.com/dannyb78/accordi/actions/runs/51531470396), senza commit intermedi. Tutti i job Preview (`register`, `build`, `deploy`) sono riusciti. Verificati ricostruzione D18 e ZIP sorgenti, Preview con 168 brani offline ai viewport 360/768/1280 px, aggiornamento testo/nuovo UUID, rollback/cache, suite playlist e dati condivisi. Le Issue #139, #141, #143, #145 e #147 risultano risolte dalle rispettive correzioni già integrate; D40–D42 sono ora verificate end-to-end.

**Stato del lavoro UI:** la revisione grafica è pubblicata e tecnicamente disponibile, ma non ancora accettata dall'utente. L'utente ha anticipato che occorrono correzioni e fornirà le specifiche. Non avviare modifiche per supposizione: raccogliere le richieste, formalizzarle in Issue distinte con criteri di accettazione, quindi raggruppare le modifiche compatibili nella prossima review UI. Issue #131 (informazioni release nelle Impostazioni) resta tracciata separatamente e va inclusa nella ricognizione quando si definirà il prossimo pacchetto grafico.

## Prossima review UI · Issue #150 e #151 · 24 dicembre 2026

Review grafica pianificata, senza implementazione anticipata. Due issue separate saranno raccolte in un'unica PR:

- [#150](https://github.com/dannyb78/accordi/issues/150): uniformare dimensione percepita, allineamento e centratura delle tre icone di stato della barra principale; correzione valida anche su desktop, con area Wake Lock eventualmente più ampia ma icona centrata.
- [#151](https://github.com/dannyb78/accordi/issues/151): layout lettore responsive rispetto allo spazio disponibile e alla modalità funzionale. In Modalità Canta nascondere traspositore e controlli autoscroll, fermando un eventuale scorrimento attivo; in Modalità accordi mantenere i comandi e garantire al massimo due righe nei viewport stretti. Ridurre l'ingombro della barra velocità/autoscroll; mantenere A−/A+ nella posizione attuale.

Non creare breakpoint o regole per marche/modelli specifici. Non spostare A−/A+ in questa fase. Verificare su viewport stretti, intermedi e ampi, in orientamenti differenti, senza regressioni desktop. La review richiede branch e PR dedicati, regressione completa e aggiornamenti documentali; l'eventuale pubblicazione Preview resta subordinata ad autorizzazione esplicita.

**Nota di perimetro:** le informazioni di release nelle Impostazioni (#131) erano già incluse nella precedente review PR #136 e l'issue risulta chiusa; non costituiscono un'attività aperta di questo pacchetto. Il perimetro corrente della prossima PR grafica è quindi #150 + #151.



## Consolidamento architetturale AC02 · 24 dicembre 2026

M01 accettata con riserve; preparazione tecnica M02 V01–V09 accettata da AC00 e integrata tramite PR #158 (squash `e2da8f90b0907ea6d36cff323fee888ee91d7ca5`). Riferimento operativo: [piano M02](20_consolidamento_m02.md). La destinazione approvata è una sola distribuzione personale alla radice `/accordi/`, con redirect del vecchio URL Preview soltanto dopo collaudo; questa scelta supera la precedente conservazione dell'URL Preview come destinazione definitiva. D21–D24 conservate. Nessuna migrazione automatica delle chiavi locali. La doppia distribuzione resta operativa fino alla migrazione autorizzata.

| Blocco | Stato |
|---|---|
| M01 Ricognizione | Accettata con riserve |
| V01–V09 Preparazione M02 | Accettata |
| I01 Completamento PR #153 | I01.1–I01.2 completate; I01.3 analizzata, implementazione sospesa |
| I02 Generatore unico | In attesa |
| I03 Packaging e licenze | In attesa |
| I04 Suite di test | In attesa |
| I05 Workflow unico | In attesa |
| I06 Collaudo e migrazione | In attesa |
| I07 Dismissione componenti obsoleti | In attesa |
| I08 Accettazione AC00 | In attesa |
| M03 Pulizia branch | Rinviata dopo stabilizzazione |

Recupero selettivo #156 senza merge integrale; #101 indipendente. Issue #137 da affrontare senza ridurre copertura. Migrazione PWA, rollback su tre livelli e disattivazione worker precedente ancora da verificare. Nessun nuovo test runtime durante la preparazione documentale. Priorità funzionali invariate. Proseguire I01 con modello base Instant; nessuna pubblicazione implicita.

Aggiornamento I01: analisi e punto di ripresa consolidati nel [piano M02](20_consolidamento_m02.md#avanzamento-i01--24-dicembre-2026). Riprendere dall’implementazione I01.3 dopo ripristino dei limiti; I02 non avviata. Coordinare la roadmap concorrente della PR #153 senza perdere le registrazioni AC00.

## Issue #137 · Preparazione CI accettata

D45: AC00 accetta CI01–CI06 (PR #161, squash 489055a986bd5d1e2a9d92460161afb56ecc6b34) e approva la strategia Draft/Ready: raggruppare gli aggiornamenti, test manuali intermedi disponibili, regressione automatica completa al passaggio Ready e ai successivi aggiornamenti rilevanti, concurrency invariata. Verificare head, baseline main e candidato effettivamente testato prima del merge; job saltati non equivalgono a successo. D32/D33, copertura, repertorio e trigger di pubblicazione/dati invariati. Implementazione in I04/I05 secondo i 14 criteri del piano M02; Issue #137 aperta fino a collaudo e misurazione. Nessuna anticipazione di I02 o modifica ai workflow. Consumo runner non ancora misurato.

## Audit AC00 · 25 dicembre 2026 · D49

Backlog atteso dopo consolidamento: 18 Issue. Alta: #137, #150, #151, #163. Media: #76, #154, #164, #165, #166. Bassa: #12, #95, #98, #132, #168. Molto bassa: #41, #75, #77, #167. RF21 (#12) fuori v0.8, assorbe #6; PR #101 sospesa. #98 da misurare dopo M02; #41 dopo v1.0. #155 e #157 chiuse per superamento architetturale, recupero PR #156 invariato. #163: scelta tecnica con AC00 prima di I02, nessuna implementazione anticipata. Collaudo utente RF12/RF23 positivo, inclusa lettura pubblica dopo attesa e riavvio offline; #132 invariata. Il guasto CRD #163 non annulla le prove storiche songs/**, ma la pubblicazione corrente richiede ripristino. D49 prevale sulle precedenti priorità e pianificazioni incompatibili; nessun avvio v0.8 prima della chiusura del consolidamento.

## I01bis · Repertorio indipendente · D50

Analisi R01–R06 completata, scelte approvate da Daniele, accettazione AC00 confermata. #163 alta, integrazione proposta in M02 I02–I06 senza alterare la sequenza né la precedenza I01/PR #153. Snapshot ibrido, destinazione dati da verificare tra Pages e repository; Pages resta per la PWA. Nessun ripristino temporaneo. Nessuna anticipazione I02 o v0.8; #137/D45 e #98 invariati. Vedi piano M02.

## I02.0 · Verifiche preliminari D50 · 25 dicembre 2026

P01–P06 conclusi a livello di analisi; P06-D01–D11 approvate da Daniele, accettazione AC00 confermata. Raw preferenziale per snapshot, Pages per PWA, IndexedDB nativo; #163 aperta. I01/PR #153 mantiene precedenza. I02 generatore e loader, I03 packaging e fallback, I04 regressioni RP01–RP20/IDB/CMP e D45, I05 workflow distinti e prova permessi, I06 collaudo due dispositivi e propagazione VT07, I07 dismissione, I08 accettazione. Nessuna anticipazione v0.8, #41, PR #101 o modifica trigger. Misurazioni P01 riportate, evidenza riproducibile da conservare. Vedi piano M02.


AC00 · 25 dicembre 2026: I01bis/D50 e I02.0/D51 accettati definitivamente a livello progettuale e documentale. D51.01–D51.11 corrispondono alle proposte P06-D01–D11 approvate. Verifiche runtime residue confermate nelle fasi I02–I06; riprodurre P01/VT08 e chiarire incongruenza gzip 70485/70348 byte. I01.3/PR #153 prioritaria; nessuna implementazione I02 prima dell'accettazione I01. Nessuna pubblicazione autorizzata.

## Review grafica #150 + #151 · 24 dicembre 2026

Implementazione aggregata in una PR: icone globali della barra principale uniformate e centrate; lettore responsive in base allo spazio e alla modalità funzionale. In Modalità Canta sono nascosti traspositore e controlli autoscroll, con arresto dell'eventuale scorrimento attivo; A−/A+ e tonalità restano disponibili. In modalità accordi il cursore velocità è contenuto e i comandi non superano due righe sui viewport stretti. La verifica automatica copre viewport da 320 a 1440 CSS px. L'accettazione finale resta subordinata a CI verde e collaudo utente; la pubblicazione Preview richiede autorizzazione esplicita.


## Raccolta corrente · Issue #154 · 24 dicembre 2026

Richiesta dell'utente: rinominare «Repertorio di prova» in «coro Palazzaccio» mantenendo invariati UUID della raccolta, radice e archivio. Implementazione limitata al campo `label` in `collections.json`, con test che verifica singola raccolta, label, collectionId e integrità del catalogo. La gestione multi-raccolta v0.6a rimane nel codice e nei test ma è temporaneamente sospesa: non predisporre o attivare una seconda raccolta e non ampliare la pubblicazione. Riprendere la progettazione prima di qualsiasi aggiornamento app che abiliti più raccolte.

### Review UI #150/#151 · correzione del primo test CI

Il primo run della PR #153 (#51549069539) ha superato la regressione applicativa e le prove PWA, ma `web.test.mjs` ha rilevato tre righe di controlli a 320 px. Causa: il wrapping flex non garantiva due righe con la larghezza effettiva del lettore. Correzione candidata: griglia responsive a due colonne con barra velocità da 120 px e spaziatura del traspositore ridotta; test di larghezza limitato ai viewport stretti. Corretto inoltre il flusso di test Modalità Canta per non riattivare accidentalmente gli accordi prima delle asserzioni di stato. Esito da registrare dopo nuova CI.


### Sospensione review UI #150/#151 e raccolta #154 · 24 dicembre 2026

**SOSPESO fino a nuova sessione (non prima del 27 dicembre).** PR [#153](https://github.com/dannyb78/accordi/pull/153) resta aperta e non integrata; branch e modifiche sono conservati. La CI [#51568108959](https://github.com/dannyb78/accordi/actions/runs/51568108959) è fallita nel test browser durante l'attesa di `scrollY > 0` a 768 px. La fixture breve non garantisce overflow verticale a tutte le larghezze. È stato aggiunto un padding artificiale controllato (commit `9274a43e23054f6d75e4049e834b0bebd07b1066`), ma non esiste ancora un run CI successivo che ne confermi l'efficacia.

La serie di fallimenti ha interessato anche layout a due righe, selezione di SVG visibili, centratura Wake Lock e sequenza delle interazioni in Modalità Canta. Alla ripresa non procedere con ulteriori patch puntuali: rivedere integralmente la suite `web.test.mjs`, distinguere difetti dell'app da limiti delle fixture, verificare in modo sistematico viewport stretti/intermedi/ampi e tutte le transizioni Accordi/Canta, quindi eseguire l'intera CI. Solo dopo CI verde e collaudo si potrà valutare il merge.

- Issue #150, #151 e #154 restano aperte.
- La rinomina «coro Palazzaccio» è soltanto nel branch PR #153, non in `main` e non nella app pubblicata.
- Multi-raccolta sospesa: nessuna seconda raccolta, nessun ampliamento Preview.
- Nessun merge, workflow di pubblicazione o deploy autorizzato durante la sospensione.
- Prima di aggiornare la app pubblicata, riprendere esplicitamente la discussione sulle raccolte.

## Ripresa urgente UI #150/#151 · 24 dicembre 2026

Su richiesta dell'utente, la sospensione è stata interrotta per tentare di rendere disponibili le correzioni in serata. In revisione è stato individuato e corretto il controllo `#speedReset`, che rimaneva visibile in Modalità Canta: ora è nascosto insieme a traspositore e agli altri comandi autoscroll. Il test browser verifica esplicitamente questo stato.

CI [#51611749708](https://github.com/dannyb78/accordi/actions/runs/51611749708) verde sul commit `3d54d236de21ef8288d700f727371b2dfa17f185`: regressione applicativa, web/PWA, dati condivisi/PWA e integrità archivio superate su matrice 320–1440 px. PR #153 aperta, non integrata. Prossimo passaggio: Preview del branch e collaudo visivo. Nessuna pubblicazione definitiva finché non sarà riesaminato con l'utente il perimetro delle raccolte.

Nota di riallineamento M02 - I01.3: le sezioni precedenti relative alla PR #153 documentano lo storico del candidato. La sospensione e' superata. Restano valide le decisioni ufficiali D45, D49, D50 e D51. Nessun merge o deploy prima delle verifiche e delle autorizzazioni previste dal piano M02.

## M02 - Avanzamento I01 - 25 dicembre 2026

I01.3: riallineamento e correzioni UI completati localmente.
I01.4: regressione locale parziale; 15/15 test unitari,
169 sorgenti su tre viewport, 12/12 viewport web,
offline e rollback superati.
Suite dati condivisi, playlist PWA e multiraccolta web
non superate localmente; verifica Linux necessaria.
I01.5: collaudo HTTPS pendente.
I01.6: consolidamento candidato in corso.
PR #153 non integrata. Issue #150, #151 e #154 aperte.
Nessuna anticipazione I02, modifica workflow o deploy.


### M02 - Chiusura tecnica I01 (25/12/2026)

- I01.3: correzioni applicative completate.
- I01.4: CI ufficiale superata, run 51699415493.
- I01.5: collaudo HTTPS positivo, 20/20 verifiche.
- I01.6: consolidamento e consegna ad AC00.

Residui proposti per I04: anomalie preesistenti delle
suite playlist-pwa e multi-web su Windows.

Backlog dopo M02, priorita media: raggruppamento Avvia
e velocita, layout su una riga ove possibile, tablet
e orientamento orizzontale.

I02 non avviata. Nessun deploy pubblico effettuato.


## AC00 – D56 e backlog · 25 dicembre 2026

D56 ratificata: per RF06, con trasposizione diversa da zero, normalizzare B#→C, E#→F, Cb→B, Fb→E su fondamentale e basso alternativo, preservando altezza, suffissi, slash numerici e originali a zero. La regola prevale sui precedenti criteri enarmonici limitatamente a questi casi. #172 alta: T01–T05 accettate come analisi statica; caso Gloria del Gen non riprodotto, 525 combinazioni pianificate non eseguite. Implementazione AC03 autorizzata su branch dedicato, regressione e collaudo prima del merge, coordinamento I04 prima di accettazione M02. Baseline main 3c1365ecf9a3cf9a07c4f611076d4b44074d093d, aggiornata per nuovi CRD e UUID; nessuna modifica applicativa implicita.

Backlog approvato: #175 media, layout lettore dopo M02; #177 media, ritardo autoscroll 5 secondi dopo M02; #178 bassa, ritardo e font predefinito configurabili, inizialmente condivisi e in futuro per utente, dopo #177, milestone da definire. D51.11 preservata. Nessuna pubblicazione autorizzata.


## AC00 · Riconciliazione #173/#176 e verifica #183 · 25 dicembre 2026

D52–D55 ratificate; sospensioni storiche superate, D45/D49–D51 preservate. PR #153 integrata squash c4779b819942697eead2a0e10d788527b9628430; candidato df25d88792f28222ce0abd41ea20207680cd8aff, CI 51760837489 success, collaudo HTTPS locale 20/20 accettato. Successiva pubblicazione Demo/Preview e verifica PWA positive secondo Daniele, non riverificate indipendentemente. I04 deve investigare shared-data-pwa (timeout Windows, CI Linux positiva), playlist-pwa (timeout) e multi-web (AssertionError), riprodotti anche su baseline, senza riduzione copertura. #175 media dopo M02: raggruppare Avvia/Pausa e velocità, una riga ove possibile, tablet/orizzontale, Canta ultimo. I02 autorizzata in Instant, D50/D51 e RP01–RP20 invariati. #163 aperta fino a collaudo; nessuna anticipazione v0.8.

#172 (https://github.com/dannyb78/accordi/issues/172): segnalazione Gloria del Gen a −3, B# anziché C; preservare CRD, UUID, altezza, bassi e suffissi. D56 e intervento indipendente AC03 coordinato I04 prima dell'accettazione M02. PR #183, candidato 50f697ce110035a2463e1ffe177ab12bad63ac42, CI 51799029739 success: regressione applicativa, web/PWA, dati condivisi/PWA e integrità repertorio, nessuno step di test saltato. Le 525 combinazioni sono incluse nel candidato; esito del singolo contatore non verificato nei log. Accettazione tecnica con riserva: episodio specifico non riprodotto, collaudo pendente. Nessun merge #183 o deploy autorizzato; collaudo nella prossima sessione utile senza pubblicazione dedicata. #173 e #176 assorbite documentalmente dalla #182.


## AC00 · Analisi preparatoria D57–D60

Specifiche funzionali D57–D60 in docs/05_decisions.md: #177 media (ritardo e scala velocità), #175 media (layout A), #178 bassa (impostazioni condivise).

AC00 · 25/12/2026: P01–P04 accettate sulla base del resoconto AC03 e approvazione Daniele. Implementazione solo dopo accettazione M02; priorità e milestone invariate. 47 criteri pianificati, nessun test runtime; dettaglio asserzioni e contratti prima dell'implementazione. Sequenza #177, #175 (possibile PR comune con commit e criteri distinti), #178 indipendente, collaudo integrato. AC02 valuterà D22–D24 senza interrompere M02. D58/D60 accettate funzionalmente, contratto tecnico pendente. Nessuna modifica applicativa o deploy.


## AC00 · D61 – Pacchetti e raccolte · 26 dicembre 2026

[#185](https://github.com/dannyb78/accordi/issues/185), priorità alta dopo M02, milestone da definire: gerarchia Pacchetto → Raccolta → Brano, tre raccolte Scout reali, migrazione conservativa e aggiornamenti indipendenti. Specifiche tecniche e UI da approvare prima dello sviluppo. D53 e #41 invariati nel perimetro corrente. I02.7: collaudo multiraccolta con directory locale accordi-repertorio-test, senza modifiche al repertorio ufficiale. Nessuna variazione alla sequenza M02.

## AC00 · Consolidamento amministrativo · 26 dicembre 2026

RF21 (#12): priorità bassa, fuori v0.8, milestone da definire. Strumento permanente per elencare i CRD non conformi del repertorio effettivo, indicare file, riga e motivo, distinguere anomalie sintattiche da dubbi musicali, scegliere progressivamente il prossimo brano da correggere manualmente e aggiornare l'elenco dopo le correzioni. Nessuna correzione automatica o blocco della consultazione. Sede e modalità da decidere (autonomo o integrato, eventualmente con editor CRD). Nessun audit del repertorio di prova. PR #101 aperta e sospesa, senza merge o workflow; precedente mandato AC01 revocato. Nessun impatto M02. Precisazioni recuperate dalla PR #160, superata da D49 e dal presente consolidamento.

D56 accettata tecnicamente e funzionalmente il 26/12/2026 sul candidato #183 50f697ce110035a2463e1ffe177ab12bad63ac42. CI 51799029739 positiva; collaudo Windows riportato: 15/15 unitari, 525 combinazioni, 516 aperture, regressioni offline, cronologia e Wake Lock positive. Daniele conferma 5/5 controlli visivi su Gloria (Buttazzo), non Gloria del Gen. Avviso Vite non bloccante. #183 e #172 aperte fino a integrazione coordinata I04. Nessun nuovo test eseguito da AC00 in questo consolidamento.

Ripresa ordinaria dopo sessioni TEMP: vincolo esclusivo Instant superato dalle nuove direttive approvate in AGENTS.md. Instant per coordinamento e documentazione, Medium per sviluppo ordinario, High per concorrenza/persistenza/rollback; escalation selettiva. M01, V01–V09, I01, I01bis e I02.0–I02.4 accettati; S01–S06 completati secondo raccordo AC02. Ultimo checkpoint acquisito I02.5c.1b, branch ac02/m02-i02-repertorio, revisione 485f1f63fcec33a2ff7b01cf7fd2fe24f7657d6d; da riverificare alla ripresa AC02. I02.5c.1c concorrenza, poi errori/quota, avvio/fallback/rollback e integrazione loader; I02.6–I02.7 da completare. Anomalie Windows storiche trattate in S01–S06 secondo raccordo, regressione finale I04 obbligatoria. D58/D60 contratti pendenti; D61 sola compatibilità durante M02. Nessuna anticipazione o pubblicazione.
