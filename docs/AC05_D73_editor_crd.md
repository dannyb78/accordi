# AC05 · D73 — Editor CRD v0.8.3
31 dicembre 2026 · Issue #164 · PR #219 · stato candidato non accettato.
Baseline main e5c0abf4a938780e0b97c69849bd4e8c58a91f4b; repertoire-data cfb7eaa3f6704a8596ecf22f41e04dcea8e62085, schema 2 revisione 8 (checkpoint iniziale). Produzione v0.8.2.
## Mandato
D71/D72/D73: E01/E02 approvate; E03/E04 ed E05 automatico autorizzati. Un solo branch/PR. Esclusi merge, pubblicazione, scritture CRD reali di prova, modifiche registri, creazione/importazione/rinomina/eliminazione, bonifica massiva, nuovi servizi/dipendenze. Instant; escalation solo previa autorizzazione.
## Contratti
CT01 SongRef immutabile; CT02 registri coerenti e percorso confinato; CT03 Git autorevole e avviso divergenza; CT04 bozza volatile; CT05 renderer condiviso, trasposizione zero, notazione di presentazione; CT06 solo sorgente; CT07 sessione D21; CT08 PUT condizionato e no-op; CT09 conflitto conserva bozza; CT10 esito incerto senza retry cieco; CT11 overlay volatile; CT12 commit, pubblicazione, acquisizione, attivazione distinti; CT13 confine sicuro e integrità snapshot. Rischio residuo multi-file non atomico accettato D72; nessun rollback automatico.
## Interfaccia
U01 accesso amministratore online fuori Canta; U02 testo/anteprima responsive; U03 preview condivisa; U04 stato lettore preservato e autoscroll fermato; U05 stati espliciti; U06 guardia uscita; U07 bozza volatile anche durante perdita rete; U08 conflitto e riacquisizione esplicita; U09 salvataggio singolo; U10 overlay isolato e attivazione sicura; U11 accessibilità e viewport.
## Matrice di tracciabilità (copertura da verificare)
| Criteri | Moduli / prove previste |
|---|---|
| CE01–03, CE15, CP01–03, CP05 | editor-github.ts; mock identità, ritiro, percorso |
| CE04–11, CE18 | reader-render.ts, editor-ui.ts; regressione lettore e preview browser |
| CE12–14, CE16, CP04, CP06, CP08–10 | editor-source.ts, editor-github.ts; unitari e fault injection |
| CE17, CP07, CP11–15 | playlist-store/UI, loader, overlay; regressione D45 e browser |
| U01–11 | editor-ui.ts, main.ts, style.css; browser e collaudo dispositivi |
## Evidenze
Test unitari e browser sintetici predisposti, non ancora eseguiti. Test browser iniziale verifica bozza, annullamento uscita, PUT simulato, overlay e cambio revisione a 320/1440 px; non costituisce copertura completa. Fixture PWA aggiornate. CI Draft saltata. Nessuna accettazione implicita.
## Ripresa
Verificare conformità registri reali, equivalenza renderer, packaging, guardie sessione/navigazione, completare matrice e regressione D45. Solo candidato completo Ready. Collaudo remoto e dispositivi subordinato ad autorizzazione separata; eventuale rollback con nuovo commit autorizzato e pipeline esistente, non riscrittura storia.

## Checkpoint automatico successivo (31 dicembre 2026)
Su head `637bcdf`, sorgenti riletti da GitHub e verificati tramite blob SHA; Node 24, dipendenze locali da precedente collaudo con lock identico. Type-check strict di `main.ts` positivo. 14/14 test editor (8 sorgente, 6 GitHub simulato). P04-B01 ha rilevato i quattro moduli editor mancanti dai due elenchi di packaging; aggiunti in `build-release.mjs` e `prepare-official.py`. Dopo la correzione: 39/39 test editor/P02/P04, 13/13 test release Node e 5/5 Python, 118 ulteriori test Node positivi (preferenze, playlist, lettore, pipeline, sessione e regressioni correlate), 4/4 observer dopo acquisizione del file JS mancante nella copia locale. Totale 179 verifiche positive non duplicate; non equivalgono a D45 completa. Build Vite di fixture sintetiche riuscite. Browser: compilazione fixture editor riuscita, lancio Chromium impossibile (wrapper presente ma binario assente); nessuna verifica UI/IndexedDB certificata. Copia locale parziale, nessun clone integrale; nessuna modifica a dati reali, nessuna pubblicazione. PR resta Draft: ancora da completare copertura E02.4, protezione navigazione e sessione, esiti incerti e overlay, regressione D45 sul merge effettivo. Il prossimo blocco è l'integrazione/validazione browser e la chiusura dei gap contrattuali, non l'accettazione.

## Checkpoint integrazione (1 gennaio 2027)
Main live `2bc44c9023d35fa13e09b3381045852920aa6cda`: rispetto alla baseline D73 solo README, AGENTS e documentazione di governo; nessuna sovrapposizione applicativa. Repertoire-data invariato cfb7eaa, PR #219 Draft. Acquisiti i contributi E02.2a AC01 ed E02.2b AC02 dagli allegati originali di Daniele. Verifica in sola lettura dei quattro registri effettivi: 177+23+24+40 CRD attivi, un UUID ritirato; nessun percorso attivo mancante nell'albero Git, nessun UUID duplicato nei singoli registri. Nessun recupero di contenuti musicali necessario.
Correzioni circoscritte: preservazione dei terminatori in sostituzioni di righe consecutive e blocco delle attribuzioni ambigue; confronto Git/snapshot sul testo decodificato esatto (non su EOL normalizzati); confronto esplicito bozza/versione corrente e riacquisizione; riaccesso mediante la sessione unica D21, senza persistenza token o bozze; gestione popstate di chiusura prima del ripristino del lettore; overlay basato sui byte confermati decodificati come nello snapshot, invalidazione anche a ogni adozione/rollback e stato visibile nel lettore. Aggiunti test di fault injection e browser per back, mantenimento bozza, riaccesso, conferma conflitto e rollback overlay. Type-check strict positivo; 48/48 test editor/P02/P04 (23 editor, inclusi i 9 nuovi rispetto al checkpoint precedente) su copia locale; 13/13 Node + 5/5 Python packaging e build sintetiche positive. Browser fixture compilata; ancora non eseguibile per assenza del binario Chromium. Sono prove distinte, non sommate ai risultati del precedente head come se fossero una regressione unica. UI, IndexedDB, copertura integrale D72/E02.4 e D45 finale restano da certificare; non Ready. Nessun CRD, registro o dato condiviso modificato, nessuna pubblicazione.

## Checkpoint di consolidamento e collaudo parziale (1 gennaio 2027)

- Baseline live main `2bc44c9023d35fa13e09b3381045852920aa6cda`, repertoire-data `cfb7eaa3f6704a8596ecf22f41e04dcea8e62085`, PR #219 Draft. Prima delle correzioni, 134 file applicativi/test locali confrontati con blob di head `ca1fba1` senza difformità; copia di lavoro parziale (non include tutto l'archivio).
- Trasporto amministrativo D21: validazione difensiva del payload PUT CRD, branch main, SHA blob necessario, nessun altro campo, base64 e limite byte; nessuna creazione tramite omissione SHA. Nessuna modifica ai contratti condivisi o dipendenze. Limite UTF-8 controllato anche su ricostruzione finale. Migliorati stato rete del comando Modifica, copia bozza e ripresa dopo preflight senza sessione.
- Nuovo `editor-admin.test.mjs`: store D21 effettivo, compilato tramite Vite già presente, fetch simulato; accesso rifiutato all'identità sbagliata, sessione assente, offline, payload/percorso non ammessi, conflitto e logout; nessuna coda. Aggiunto alla sequenza test:editor. Test browser esteso a rendering inerte, isolamento SongRef, esito incerto e riconciliazione senza nuovo PUT, oltre a back/overlay/riaccesso.
- Esiti locali sul codice candidato di questo checkpoint: **252/252 test Node**, include 25 test editor, P02/P03/P04/P05, sessione/sync, snapshot, playlist/preferenze, lettore, pipeline, registry, recovery, CI, packaging; **18/18 test Python** (packaging, site e recovery legacy); TypeScript strict positivo. Totale 270 test non duplicati nella sessione. Build sintetiche Vite riuscite. Test browser: fixture compilata, esecuzione non avviabile (binario Chromium assente). Non dichiarare positiva D45 completa: checkout parziale, archivio upstream/merge effettivo e browser non collaudati localmente.
- AVVERTENZA DI TRACCIABILITÀ: il testo completo originale E02.2c (31/12/2026, 09:54 UTC) e E02.4/consolidamento D71-D72 (31/12/2026, 10:05 UTC) non è stato recuperato nella sua forma integrale. I due allegati AC01 E02.2a e AC02 E02.2b sono disponibili e la decisione D72 risulta ratificata in #218/#164, ma non costituiscono sostituto della matrice definitiva CT/CE/CP/U. Non inventare numerazione o dichiarare copertura integrale; recuperare i due rapporti originali per il confronto puntuale.

### Tracciabilità integrativa recuperata (non sostituisce D72)
| Fonte | Evidenza sul candidato | Residui |
|---|---|---|
| AC01-E01–E04, E06, E08–E10 | Risoluzione SongRef e registri, lettura pinned, rigetto ritiro/path, no-op, validazione PUT, pre/post flight; registri live verificati in sola lettura (264 attivi). | Test completi sul merge e confronto con matrice ratificata. |
| AC01-E05 | 12 verifiche editor-source (BOM, EOL misti, sostituzioni, ambiguità, UTF-8, limite byte). | Confronto esatto criteri E02. |
| AC01-E07 | Conflitto simulato prima del PUT e dopo risposta incerta. | UI reale: confronto e conservazione della bozza. |
| AC02 E02.2b-01–10 | Test unitari GitHub simulato e reale modulo D21 con fetch simulato: scrittura condizionata, no retry, perdita risposta, registri concorrenti, sessione e destinazione. | Test browser sessione e perdita rete/esito incerto. |
| AC02 E02.2b-11–14 | Isolamento overlay volatile e distinzione Git/distribuzione nel codice; prove browser predisposte. | Browser e IndexedDB reale. |
| AC02 E02.2b-15–18 | Suite di pipeline, integrità, attivazione, playlist/preferenze positive in Node/Python; confini esistenti preservati. | Regressione D45 sul merge effettivo, inclusi browser e IndexedDB. |

### Condizione di ripresa
PR resta Draft. Per collaudo automatico intermedio usare *Test automatici PR* su GitHub Actions, dispatch manuale da main con parametro `pr_number=219`: il workflow acquisisce e rivalida il merge effettivo, senza deploy. L'avvio autonomo via browser non è disponibile; necessario intervento dell'utente oppure ripristino delle capacità. Dopo acquisizione risultati e matrice originale, correggere eventuali anomalie, dichiarare Ready soltanto sul candidato completo e verificare D45 finale, poi rapporto AC00. Nessuna scrittura reale CRD, merge o pubblicazione autorizzata.

## Riconciliazione E02.2c/E02.4 e CI D45 — 1 gennaio 2027

Daniele ha fornito i rapporti originali E02.2c e D71–D72 (E02.3/E02.4); superata la precedente riserva di reperibilità dei criteri. Restano vigenti D72 e D73. R01: rischio multi-file accettato; R02: byte conservativi e blocco ambiguità; R03: Git autorevole con scelta esplicita; R04: overlay volatile; R05: distribuzione distinta dal commit.

CI manuale [53124123069](https://github.com/dannyb78/accordi/actions/runs/53124123069): regressione completa e rivalidazione positive, base 2bc44c9023d35fa13e09b3381045852920aa6cda, head cd51a34bd291bde1a2f64c2156897c885a693454, merge fb99c990a0b417bff69d6b96277e0f7d10088979. T01–T04 eseguiti nel workflow, inclusi Chromium, regressioni IndexedDB esistenti, packaging e release candidate. GitHub simulato per editor; nessuna scrittura CRD reale. Run 53119078337: fixture popstate non allineata al main, corretta in 40380e5. Run 53121236821: campo password editor presente fuori contesto, corretto in cd51a34. Entrambi superati nel terzo run.

### Matrice individuale: evidenza diretta (D), indiretta/parziale (P), residua (R)

D significa prova specifica positiva, non accettazione funzionale. P non equivale a copertura completa. R richiede verifica dedicata o autorizzazione.

| ID | Stato | Evidenza / residuo |
|---|---|---|
| CE01 | D | editor-github: SongRef e path |
| CE02 | P | P04 omonimie; manca apertura editor su omonimi |
| CE03 | P | PUT solo CRD, registri e regressioni; verifica reale rinviata |
| CE04 | P | renderer condiviso, preview D; confronto esplicito lettore/preview mancante |
| CE05 | D | browser: fill e preview aggiornata |
| CE06 | P | metadata riusato; manca asserzione titolo/artist/key preview |
| CE07 | P | regressione parser; prova editor accordo sconosciuto mancante |
| CE08 | P | warning esistenti; manca salvataggio con warning |
| CE09 | P | fixture INTL fissa; manca IT/INTL editor |
| CE10 | P | preview zero nel codice; manca prova lettore trasposto |
| CE11 | D | editor-source: commenti e direttive |
| CE12 | P | isolamento nel codice, regressioni snapshot; manca verifica editor/IDB integrata |
| CE13 | D | mock no-op e nessun PUT prima del salvataggio |
| CE14 | D | editor-source: EOL, ambiguità, byte |
| CE15 | D | path traversal, UTF-8 invalido |
| CE16 | D | browser: conflitto, esito incerto, sessione |
| CE17 | D | regressioni playlist/preferenze D45 |
| CE18 | D | browser: img inerte |
| CP01 | D | mock registri e risoluzione |
| CP02 | P | ritiro e mutazione registri; rinomina/spostamento espliciti da aggiungere |
| CP03 | D | Git bytes/blob e divergenza EOL |
| CP04 | D | 12 prove sorgente |
| CP05 | D | PUT CRD e metadati, rifiuto path/registri cambiati |
| CP06 | D | nessun PUT invariato |
| CP07 | P | store D21 effettivo con fetch simulato, browser riaccesso simulato; manca integrazione editor/D21 browser completa |
| CP08 | D | conflitto SHA simulato |
| CP09 | D | mutazione registri pre/post PUT |
| CP10 | D | fault injection e browser riconciliazione |
| CP11 | P | nessuna API IDB nell'editor; fixture editor non usa IDB reale |
| CP12 | P | browser isolamento e invalidazione/rollback; più overlay contemporanei da provare |
| CP13 | R | distinzione nel codice; prova remota T05 non autorizzata |
| CP14 | P | regressioni pipeline/snapshot; manca scenario integrato editor |
| CP15 | P | regressioni P04/IDB; manca editor aperto con pending reale |
| U01 | P | integrazione main e D21; prova accesso effettivo editor mancante |
| U02 | P | browser 320/1440 e tab; manca verifica esplicita overflow/soglia |
| U03 | P | preview e rendering inerte; warning/notazione da completare |
| U04 | P | back protetto nella fixture; ripristino stato lettore reale da verificare |
| U05 | P | conflitto, scadenza, successo, incerto; errore integrità deve disabilitare Salva già prima del click |
| U06 | P | back e annullamento provati; navigazione playlist/menu integrata da verificare |
| U07 | P | store offline e browser scadenza; perdita rete con bozza aperta da provare |
| U08 | D | confronto remoto, bozza conservata, riacquisizione |
| U09 | D | singolo PUT, conferma e overlay |
| U10 | P | overlay e rollback nella fixture; pending reale con editor aperto da provare |
| U11 | R | accessibilità/tastiera virtuale e dispositivi fisici non certificati |

Casi critici E02.4: byte/EOL/duplicati e fault injection coperti; due finestre amministrative, avanzamento estraneo main, scadenza durante PUT/chiusura accidentale, overlay multipli e navigazione playlist con pending richiedono prove specifiche. La CI positiva non prova automaticamente ogni requisito. In particolare U05: refresh non verifica la ricostruibilità della bozza, mentre performSave la verifica prima del PUT; manca il blocco preventivo del pulsante richiesto dal contratto. Nessun PUT invalido dimostrato.

### Stato e ripresa

PR Draft: non dichiarare completato D73 né Ready finché non siano chiusi i residui automatici. T05/T06 restano separati, soggetti a mandato. Prossimo blocco: U05 e integrazione browser editor/lettore/D21/IndexedDB, completamento casi critici, nuova D45 sul candidato modificato. Modello consigliato Medium per integrazione articolata, previa autorizzazione Daniele; nessuna escalation autonoma. Feedback da includere nel raccordo AC00: evitare ripetuti tentativi Chromium locale quando binario assente; preferire una regressione CI completa manuale se dispatch autonomo indisponibile, riusare evidenze sullo stesso candidato, senza ridurre copertura. Astra non verificato come soluzione.

## Consolidamento del contratto ratificato E02 (riferimento operativo)
Il contratto E01/E02 è accettato secondo D73; non si tratta di una nuova proposta. Derivazioni CP: AC01-E01/E02→CP01; E02/E03→CP02; E04→CP03; E05→CP04; E06/E08→CP05; E09→CP06; E07/E10→CP08; E10→CP09. AC02-01/02→CP07, 03/07→CP01–02, 04/05→CP03, 05/06→CP08, 07→CP09, 08/09/10→CP10, 11→CP11, 12/13→CP12, 14→CP13, 15/16→CP14, 17/18→CP15, 18→CP04. Le CE01–18 restano invariate.

### Specifiche vincolanti e sequenza
- CT01–03: identità esclusivamente collectionId + songId; registri Git autorevoli da un commit coerente, percorso confinato, byte e blob SHA originali, confronto esplicito con la copia visualizzata. Se divergono, acquisizione consapevole della sorgente Git corrente, nessun merge.
- CT04–06: bozza in memoria distinta dallo snapshot; rendering condiviso, trasposizione zero, notazione IT/INTL senza cambiare il sorgente, metadati derivati, warning non bloccanti. Solo testo, accordi, commenti, direttive e metadati CRD modificabili; identità, percorso, registri e raccolta immutabili.
- CT07–10: unica sessione D21, HTTPS e token volatile, preflight di autorizzazione, percorso, registri e blob; nessun PUT se byte identici. Un PUT esplicito condizionato dal blob SHA, verifica remota dopo la risposta; nessun retry cieco, merge o overwrite. Bozza conservata nei conflitti. Risposta persa o timeout: riconciliazione obbligatoria di byte, blob e commit, senza attribuire al tentativo un commit non provato. R01: nessuna transazione multi-file e nessun rollback automatico; D72 accetta la finestra residua.
- CT11–13: overlay volatile per SongRef confermato, separato da snapshot, manifest, highWater e IDB; più brani nella stessa sessione, invalidazione a revisione incompatibile/rollback o assorbimento del contenuto e perdita al reload. Commit, pubblicazione, acquisizione e attivazione sono distinti; nessun avvio pipeline ad opera dell'editor; D50/D51/D61/D62 e confini sicuri invariati.
- R02: conservare BOM, UTF-8, spazi, byte di righe non modificate, terminatori misti e fine file, salvo modifiche intenzionali. Codifica solo delle parti modificate; inserimenti con terminatore coerente/prevalente. Se attribuzione ambigua, blocco e bozza conservata. R03: nessuna sovrascrittura sulla base snapshot obsoleta. R04: overlay senza secondo archivio. R05: confermare solo il contenuto effettivo, non l'avvio o il successo automatico della pipeline.

### Criteri e verifiche E02.4
| ID | Requisito e livello |
|---|---|
| CE01 | SongRef esatto (unitario) |
| CE02 | Omonimi in raccolte diverse (unitario) |
| CE03 | UUID e riferimenti invariati (integrazione) |
| CE04 | Anteprima equivalente a lettore con trasposizione zero e stessa notazione (browser) |
| CE05 | Anteprima aggiornata durante editing (browser) |
| CE06 | Metadati derivati dalla bozza (unitario) |
| CE07 | Accordi sconosciuti conservati (unitario) |
| CE08 | Warning musicali non bloccanti (browser) |
| CE09 | IT/INTL senza mutazione CRD (browser) |
| CE10 | Trasposizione lettore indipendente (browser) |
| CE11 | Commenti e direttive preservati (unitario) |
| CE12 | Snapshot verificato immutato durante editing (integrazione) |
| CE13 | Nessuna scrittura senza Salva (integrazione) |
| CE14 | Byte non interessati conservati (unitario) |
| CE15 | Riferimenti e percorsi incoerenti rifiutati (unitario) |
| CE16 | Bozza conservata in errore (browser) |
| CE17 | Regressione playlist/preferenze (CI) |
| CE18 | CRD non eseguibile come HTML/script (browser) |
| CP01 | Risoluzione Git e coerenza raccolta/pacchetto (integrazione) |
| CP02 | Ritiro/rinomina/spostamento concorrenti bloccano vecchia destinazione (integrazione) |
| CP03 | Byte Git e blob separati dallo snapshot (unitario) |
| CP04 | BOM, EOL misti, spazi e fine file preservati (unitario) |
| CP05 | Metadati senza aggiornamenti a registri/path (integrazione) |
| CP06 | Nessun commit per contenuto identico (integrazione) |
| CP07 | D21 valida, token volatile e credenziali protette (browser) |
| CP08 | Sovrascrittura concorrente bloccata dal blob SHA (integrazione) |
| CP09 | Registri ricontrollati prima/dopo PUT, limite multi-file (integrazione) |
| CP10 | Bozza conservata e riconciliazione senza retry cieco (integrazione) |
| CP11 | Nessuna scrittura editor su snapshot/IDB (browser) |
| CP12 | Overlay per SongRef, volatile e invalidabile (browser) |
| CP13 | Commit sorgente e pubblicazione distinti (remoto) |
| CP14 | Errori pipeline non compromettono snapshot verificato (integrazione) |
| CP15 | Attivazione sicura, identità/playlist/preferenze preservate (browser/remoto) |

### UI U01–U11
U01: Modifica nella barra admin, separato da Salva per tutti; sessione valida, online e modalità Suona. U02: due pannelli da 1024 px, alternate sotto soglia, textarea monospaziato, senza autocorrezione, undo nativo. U03: anteprima locale a ogni modifica, stesso renderer con trasposizione zero e accordi visibili, notazione lettore, metadati e warning; nessun autoscroll o modifica preferenze. U04: conservare SongRef, provenienza, posizione, trasposizione, velocità, notazione, caratteri; arrestare autoscroll/countdown, non riavviare automaticamente. U05: Salva abilitato solo per bozza modificata, sessione valida/rete disponibile e integrità; no-op, acquisizione, divergenza non accettata, errore, conflitto, esito incerto e operazione in corso lo disabilitano. U06: sottovista del lettore, un controllo uscita, Indietro/menu/playlist protetti; Continua o Esci senza salvare, avviso nativo reload/chiusura ove supportato (non garantito su kill OS). U07: offline termina D21 ma mantiene bozza volatile, nuova verifica dopo riaccesso; nessuna apertura offline né persistenza/coda. U08: confronto versione Git/bozza, copia e nuova acquisizione esplicita, senza overwrite. U09: Salva esplicito singolo; rimane aperto, nuova base e messaggio distribuzione in attesa, ritorno con overlay. U10: download possibile, attivazione solo in Libreria secondo confini esistenti; overlay non muta catalogo/ricerca o dati persistenti. U11: minimo 44 px, focus e tastiera, messaggi accessibili, no overflow pagina, compatibilità tastiera Android (T06).

### Collaudo
T01 unitari Node; T02 GitHub simulato e fault injection; T03 Chromium con IDB reale; T04 regressione D45; T05 GitHub/pipeline reale solo previa autorizzazione; T06 PC/Motorola/Samsung con mandato separato. Critici: LF/CRLF/CR misti, BOM/fine file, duplicati/Unicode/spazi e modifiche non contigue; due finestre admin stesso SongRef; mutazioni registri e main estraneo; PUT con risposta persa, senza scrittura o GET indisponibile; scadenza durante invio/rete/chiusura; overlay multipli, incompatibilità e rollback; navigazione playlist con bozza e pending. Nessuna garanzia transazionale multi-file attribuita alla Contents API.

## Checkpoint successivo — U05 e copertura mirata (1 gennaio 2027)
Main live 2bc44c902, PR #219 ancora Draft. U05 corretto: validazione conservativa memorizzata per base/testo, Salva disabilitato e messaggio accessibile anche nell'anteprima mobile; la validazione resta obbligatoria prima del PUT. Nessuna modifica alle dipendenze o dati condivisi.
- T01/T02: 30/30 editor test positivi in locale, type-check strict positivo. Aggiunti test non contigui con Unicode/BOM, doppia base concorrente, avanzamento estraneo main, rinomina e spostamento. CP02 e CP09 esiti specifici; simulazione due sessioni non due finestre reali.
- T03: estesa fixture editor a 320/1023/1024/1440, integrità U05, warning/metadata e salvataggio non bloccante; nuova fixture editor-pwa.test.mjs con app effettiva schema 2, D21, rete/API esclusivamente simulate, omonimi, lettore in playlist, IT/trasposizione, autoscroll, beforeunload, offline/riaccesso, overlay multipli, verifica record IDB, pipeline fallita, pending e attivazione in Libreria; inserita in test:web, quindi D45. Build della fixture positiva; esecuzione Chromium e nuovi esiti non ancora acquisiti.
- Restano da verificare le nuove asserzioni browser, eventuali residui (in particolare sessione scaduta durante effettivo PUT/chiusura e accessibilità fisica) e nuova D45 sul merge effettivo. CP13 e parte remota CP15 rinviate, T05/T06 non autorizzate. Nessun CRD reale letto per il collaudo né scritto; nessuna pubblicazione.


## Checkpoint D73 — timeout CI e riallineamento (1 gennaio 2027)
Fonte: [run manuale 53126759292, job 164514006371](https://github.com/dannyb78/accordi/actions/runs/53126759292/job/164514006371), log acquisito direttamente. Candidato effettivo base `2bc44c9023d35fa13e09b3381045852920aa6cda`, head `755a6ac31edbd35a0664662d373be6b19a908624`, merge `4fcc5e8da897fcbd8c257901a480974b01a0a561`. La CI ha completato in successo tutti i comandi precedenti all'ultimo, inclusi EDITOR BROWSER OK (10:45:09 UTC), EDITOR PWA D21 / IDB / PLAYLIST OK (10:45:13 UTC), I056 preflight e PK schema 1 legacy/client-v1 anche browser. Ultimo messaggio positivo 10:51:04 UTC: PK-INTEGRATION OK client-v2 schema 2, ZIP e ricostruzione byte-identica; manca PK-BROWSER OK client-v2. Cancellazione 11:23:50 UTC, 32m46s di silenzio, Node/Chrome residui rimossi dal runner. Nessuna CI REGRESSION OK né rivalidazione finale: T04 non completato. Il warning Vite sulla dimensione non è un errore di build.

Diagnosi circoscritta: ultimo comando `node release-package.integration.mjs @archive --browser`, ramo browser client-v2 dopo packaging; impossibile identificare la specifica await dal log attuale. File test identico su head e nuovo main (blob a9080d848b2ceb84bf8b129559e41ffbdc604f40), quindi non introdotto da D73; questo non esclude regressione applicativa. Passaggi da discriminare: lancio/azione Chromium, verifica raccolte online/offline, chiusura HTTP dopo setOffline, riapertura service worker e cleanup. Le attese Playwright non esplicite vanno interpretate secondo implementazione/configurazione: in 1.66.1 locale il default effettivo è 30 s; non assumere attesa illimitata solo dalla firma. La chiamata server.close non ha limite proprio: prova sintetica Node 24, con connessione HTTP attiva, callback non invocato fino alla chiusura della connessione (meccanismo possibile, non riproduzione del difetto CI). Infrastruttura, fixture/browser o interazione applicativa non ancora distinguibili con certezza. Nessun aumento timeout, cambio copertura, workflow o test condiviso.

Riallineamento: main live eaffcf24610426849f370cf62a35d782027ce185, #222 integrata. Dal merge-base e5c0abf quattro commit, sei file tutti documentali (README, AGENTS, 05_decisions, 06_roadmap, 25_governo, STATUS); confronto con 18 file #219: intersezione nulla. Compatibilità statica acquisita; nessuna riscrittura storia né merge su main. La successiva CI dovrà individuare un nuovo merge effettivo su main aggiornato e rivalidarlo; il vecchio run non può certificare il nuovo merge.

Verifiche locali mirate su copia parziale: tutti i 18 blob del delta #219 verificati identici al head sopra, incluso documento pre-checkpoint; release-package.integration.mjs identico. Node 24.24.0, lock precedente già disponibile; 30/30 editor, type-check strict main.ts, 13/13 P04 runtime/navigazione, 13/13 Node release e 5/5 Python packaging (61 prove), build fixture editor PWA positiva. Non sostituiscono il collaudo browser: Chromium wrapper presente ma binario assente anche nel percorso Playwright, archivio upstream fissato non presente nella copia. Nessun nuovo tentativo completo.

Ripresa: eseguire il solo `node release-package.integration.mjs ARCHIVIO_UPSTREAM --browser` su checkout isolato del candidato riconciliato, con Chromium funzionante, hash upstream I03 verificato e tracing `DEBUG=pw:api`; preservare tutte le varianti e test. Se si blocca dopo setOffline prima di newPage, verificare socket/chiusura server; altrimenti acquisire operazione Playwright ultima, errori e stato catalogo/worker. Confrontare con main sullo stesso ambiente se necessario. Intervento su test condiviso o infrastruttura da coordinare con AC00; correzione applicativa circoscritta entro D73 autonoma, se dimostrata. Prima di ripetere D45 integrale acquisire esito mirato; PR resta Draft, nessuna accettazione, merge, pubblicazione o modifica CRD/registri. Modello Instant; nessuna escalation.


## Esito D45 dopo correzione timeout — 1 gennaio 2027
Autorizzazione diretta Daniele: intervento circoscritto sul test condiviso release-package.integration.mjs. Commit 24b024a1360d2c9756bf8e786fb07310c7b46d70: chiusura connessioni HTTP e diagnostica delle fasi, nessuna modifica applicativa, workflow, timeout o copertura. Run 53135650427, job 164541765561: regressione completa positiva, base eaffcf24610426849f370cf62a35d782027ce185, head 24b024a1360d2c9756bf8e786fb07310c7b46d70, merge 47f19f4aa3cca1029c63418017e598a946c18e0e, rivalidazione finale positiva. EDITOR BROWSER OK, EDITOR PWA D21 / IDB / PLAYLIST OK, PK-BROWSER OK per legacy, client-v1 e client-v2. Timeout non riprodotto; causa originaria non dimostrata univocamente. Nuove evidenze dirette per U05, CP02 e scenari integrati editor/IDB/overlay; non equivalgono a collaudo remoto o fisico. Residui automatici da riconciliare: scadenza durante PUT e chiusura accidentale; T05/T06 e CP13/parte remota CP15 non autorizzati. PR resta Draft fino a chiusura dei residui automatici. Nessun merge/pubblicazione.


## Riconciliazione conclusiva E05 automatico — 1 gennaio 2027
Run [53138604663](https://github.com/dannyb78/accordi/actions/runs/53138604663), job 164551055128: base eaffcf24610426849f370cf62a35d782027ce185, head f6753063d7c2d7d0136ca8a0cc25caeacf76175b, merge 932fad3ebcc92a33c5186319b19241b470d45a49. EDITOR BROWSER OK, EDITOR PWA D21 / IDB / PLAYLIST / PUT EXPIRY / CLOSE OK, tre PK-BROWSER OK, CI REGRESSION OK e rivalidazione positiva. Durata regressione circa 12 minuti. Test scadenza D21 durante PUT ricevuto dal server simulato: esito incerto, bozza conservata, riaccesso e verifica senza nuovo PUT. Chiusura forzata pagina durante PUT: guardia beforeunload, riapertura senza sessione né replay o bozza in storage. Non equivale a kill OS fisico né garanzia di annullamento della scrittura remota.
### Matrice finale per ambito
| Criteri | Evidenza automatica | Limite residuo |
|---|---|---|
| CE01–03 | Risoluzione Git e omonimi PWA, registri immutati e navigazione playlist | Identità reale in T05 |
| CE04–10 | Preview browser, equivalenza lettore zero, metadata, warning non bloccanti, IT e trasposizione indipendente | Verifica visiva fisica T06 |
| CE11–16 | Byte conservativi, IDB invariato, PUT esplicito, integrità e conflitti | Nessuna scrittura reale |
| CE17–18 | D45 playlist/preferenze e rendering inerte | Nessuno automatico noto |
| CP01–06 | Registri pinned, rinomina/spostamento concorrenti, byte/blob, metadata, no-op | T05 reale |
| CP07–10 | D21 reale con fetch simulato, SHA, pre/postflight, esito incerto, scadenza e chiusura | R01 non atomicità multi-file |
| CP11–12 | IDB reale, overlay multipli, invalidazione e rollback simulati | Nessuna persistenza overlay |
| CP13 | Distinzione commit/distribuzione nel codice e simulazione | T05 remoto non autorizzato |
| CP14–15 | Pipeline fallita, pending, attivazione sicura, regressioni playlist/preferenze | Parte remota CP15 rinviata |
| U01–05 | Accesso D21/Canta, quattro viewport, preview, stato lettore, integrità | Verifica fisica T06 |
| U06–10 | Back, beforeunload, offline, conflitto, singolo PUT, overlay/pending | Kill OS non garantito |
| U11 | Controlli accessibili nel codice, viewport e overflow in Chromium | Focus, ergonomia touch e tastiera virtuale su dispositivi da collaudare T06 |
E03/E04 implementati; E05 automatico positivo sul candidato sopra. La matrice distingue evidenza automatica da accettazione: T05/T06, CP13 remoto, parte remota CP15 e verifica fisica U11 restano esplicitamente fuori dalle facoltà D73. Nessuna dichiarazione di accettazione tecnica/funzionale da AC00 o Daniele. Passaggio Ready per revisione, con nuova CI automatica sul candidato comprensivo di questo aggiornamento solo documentale. Nessun merge, pubblicazione o scrittura CRD reale. Feedback AC00: Chromium locale assente anche nei tentativi precedenti; evitare ripetizioni, usare CI unica e riutilizzare evidenze. Correzione test condiviso autorizzata direttamente da Daniele; timeout non riprodotto nelle due regressioni successive, causa originaria non provata univocamente.


## AC00 — Accettazione e piano T05/T06 (proposta, 1 gennaio 2027)
D73 — 1 gennaio 2027: Daniele accetta senza riserve E03/E04/E05 automatico e autorizza squash #219, eseguito in 14be5ba9505f12f41774aa034ab7f9873a8235fe. CI 53155299647 positiva, 30/30 editor, browser/PWA e rivalidazione D45 positive; albero identico al candidato 9d1a1981. Mandato implementativo concluso; T05/T06 non autorizzati, nessuna scrittura CRD reale o pubblicazione. D45 #223 integrata in ee12aa1f, D67 #224 integrata in a2dc99d3. Repertorio cfb7eaa3 invariato.

### Prerequisiti e facoltà
T05 richiede autorizzazione specifica alla pubblicazione del candidato applicativo, scelta di un CRD distribuibile e reversibile da Daniele, singola modifica controllata e ripristino mediante nuovo commit, pubblicazioni del repertorio necessarie e verifica pipeline. Nessuna autorizzazione implicita a modificare registri, altri CRD o credenziali. T06 richiede mandato di collaudo e disponibilità PC, Motorola Edge 60 Neo, Samsung Tab S9 FE. Prima di operare fissare SHA main, repertoire-data, versione applicativa, SongRef, path, blob SHA e copia byte-identica del CRD; acquisire playlist/preferenze e stato snapshot senza esporre credenziali. Verificare assenza di scritture concorrenti. Nessuna prova distruttiva in produzione.

### T05 — GitHub e distribuzione reale
1. Verificare pubblicazione applicativa autorizzata, accesso D21 e acquisizione sorgente corrispondente a SongRef. Verificare no-op senza commit.
2. Eseguire una sola modifica innocua concordata (preferibilmente commento CRD), preview e salvataggio esplicito. Verificare commit, diff limitato al CRD, byte attesi, UUID e registri invariati; nessun token nei log. Distinguere commit riuscito da distribuzione pending (CP13).
3. Verificare pipeline repertorio autorizzata e snapshot integro, attivazione in Libreria, lettore online/offline, playlist/preferenze e identità immutate (CP15). Nessuna simulazione di guasto remoto mediante alterazione registri o infrastruttura.
4. Ripristinare il CRD originale con nuovo commit condizionato allo SHA atteso, verificare byte originali e nuova distribuzione autorizzata. Se esito incerto, leggere stato remoto prima di ogni azione; niente retry cieco.

### T06 — Dispositivi reali
Su PC, Motorola Edge 60 Neo e Samsung Tab S9 FE: accesso admin e assenza Modifica fuori sessione; apertura dal lettore e playlist, anteprima, notazione, stato lettore e autoscroll, navigazione con bozza, annullamento, offline e riaccesso, layout e tastiera virtuale, focus, touch e assenza overflow (U11). Usare bozze senza ulteriori scritture salvo autorizzazione. Verificare aggiornamento snapshot e ritorno al lettore; registrare esito per dispositivo e criterio. Kill OS e atomicità multi-file non garantiti.

### Accettazione e rollback
T05 positivo solo con evidenza commit reale, distribuzione e ripristino byte-identico, integrità riferimenti e dati. T06 positivo solo con tutti i controlli applicabili sui tre dispositivi; anomalie documentate e valutate da Daniele. Arrestare su divergenza SHA/registri, perdita dati, errore pipeline o esito incerto; conservare ultimo snapshot verificato, non attivare candidato incoerente. Ripristino applicativo tramite procedura ufficiale su revisione v0.8.2 verificata, previa autorizzazione specifica; nessuna riscrittura Git. Se ripristino CRD confligge, fermarsi e riconciliare. Accettazione funzionale e rilascio definitivo riservati a Daniele. Modello Instant; escalation solo autorizzata per criticità motivate.

## AC00 — T05 accettato e T06 in corso (1 gennaio 2027)
La precedente sezione di piano è storica per le facoltà ormai esercitate. #225 integrata in 680eef407f2f37b0d4e80db9e25db1f86e3bf7dc; v0.8.3 candidata pubblicata con autorizzazione di Daniele, [run 53157745854](https://github.com/dannyb78/accordi/actions/runs/53157745854) build e deploy positivi, regressione D45 e verifica artefatto positive. Build official-53157745854-1, repertorio iniziale schema 2 rev8 cfb7eaa3f6704a8596ecf22f41e04dcea8e62085. Release.json pubblico non acquisito direttamente; distribuzione confermata da log e uso reale dichiarato.

### T05 — Evidenze e pronuncia
Daniele autorizza modifica temporanea e ripristino del solo Abbracciami, collectionId e30de93f-54af-498e-9038-b7e550426937, songId 4c8d164a-c580-46d9-97ba-6bbc48f6d023, path songs/coro palazzaccio/coro palazzaccio/Abbracciami.crd, blob originale 4a296125e2917cfccf6fe21f8801eb5107082c83 (1484 byte). Primo salvataggio bc1a81fdff70259d6762cd7bd5e2fd449d671add, rev9: omissione manuale del # confermata da Daniele, non difetto accertato. Secondo salvataggio fd62972c1e714427bd532beb38db1d4ec281f49a, blob b49fb7758e647ae1aabadb335cd1010c297370c1, rev10 a6e82b20794ae39b9c905d695f6fe9381a174cd8: commento # TEST T05 v0.8.3 presente, diff limitato al CRD. Daniele conferma acquisizione, invisibilità nel lettore e presenza nell'editor. Ripristino autorizzato mediante riuso del blob originale, nuovo commit 23fcc2b48be671cf1409b8962e7f6c240a11eda1, aggiornamento condizionato non forzato; albero Git identico alla baseline 680eef40. Repertoire-data finale 6e8b6e6afc9654d3f91a29c7ff1c04d38886b04f, schema 2 rev11, snapshots/11/repertoire.json, hash dichiarato dal manifest 46d507d2931bbdbbf8390a63f737c957b74c88f9d66661e22507e2b0833e175e, 367070 byte. Confronto JSON rev8/rev11: pacchetti e raccolte identici, differenze solo repertoireRevision e sourceRevision. Run/log pipeline repertorio non acquisiti; risultato persistente verificato, hash finale non ricalcolato indipendentemente. Daniele conferma rev11 acquisita e commento assente nell'editor. Nessuna ulteriore scrittura necessaria.
Pronuncia Daniele, 1 gennaio 2027: T05 accettato senza riserve. Facoltà specifiche di scrittura e distribuzione T05 esercitate ed esaurite. No-op remoto e offline fisico non attestati separatamente; non inferire prove ulteriori dalla pronuncia. T06 resta distinto.

### T06 — Evidenze manuali dichiarate da Daniele
| Controllo | PC | Motorola Edge 60 Neo | Samsung Tab S9 FE |
|---|---|---|---|
| Accesso admin e visibilità Modifica | PASS | PASS | PASS |
| Apertura libreria/playlist | PASS | PASS | PASS |
| Anteprima e stato lettore | PASS | PASS | PASS |
| Annullamento e protezione bozza | PASS | PASS | PASS |
| Offline e nuovo accesso | Non acquisito | Non acquisito | Non acquisito |
| Layout, tastiera e accessibilità | Non acquisito | Anomalia | Anomalia |
| Aggiornamento repertorio e ritorno lettore | PASS | PASS | PASS |
15 PASS, 2 anomalie, 4 non acquisiti. Proseguire solo quattro controlli residui e chiarire manifestazione su Motorola; bozze temporanee senza salvataggio reale. Nessuna accettazione T06 o definitiva v0.8.3 ancora pronunciata.

### Osservazioni funzionali aperte (R01–R03 locali al collaudo T06, non omonime riserve architetturali precedenti)
- R01: Salva esce dall'area visibile con tastiera virtuale su tablet; anomalia layout dichiarata anche su Motorola, dettaglio da acquisire. Proposta priorità media, AC05.
- R02: pulsanti Aggiorna repertorio e Ripristina repertorio precedente troppo vicini; separazione richiesta da Daniele. Proposta priorità media, AC03.
- R03: conferma preventiva presente nel percorso ordinario di rollback.onclick in main.ts, ramo state.pending chiama requestRollback senza la stessa conferma; verificare semantica del ramo e garantire conferma uniforme per ripristini effettivi. Proposta priorità alta, AC03 con consultazione AC02.
Priorità, assegnazioni e accorpamento eventuale v0.8.4 sono proposte, non mandati o roadmap approvata. Nessuna modifica applicativa, merge o pubblicazione autorizzata nel presente consolidamento.


### T06 — Completamento della matrice (1 gennaio 2027)
Daniele dichiara PASS per offline e nuovo accesso su PC, Motorola Edge 60 Neo e Samsung Tab S9 FE, e per layout/accessibilità su PC; nessuna ulteriore osservazione. Il checkpoint precedente 15/21 è storico. Matrice finale: PC 7/7 PASS, Motorola 6/7 PASS e anomalia layout, Samsung 6/7 PASS e anomalia layout; totale 19/21 PASS, 2 anomalie, 0 non acquisiti. Tutti i gruppi di controllo della matrice hanno esito dichiarato; non inferire singole prove fisiche non attestate separatamente. R01–R03 restano aperte, il dettaglio dell'anomalia Motorola non è ulteriormente specificato. AC00 propone accettazione funzionale v0.8.3 con riserve non bloccanti e mantenimento in produzione; decisione riservata a Daniele. T05 già accettato senza riserve. Nessun nuovo mandato correttivo, nessuna modifica applicativa, scrittura CRD, merge o pubblicazione. Prossimo atto: pronuncia di Daniele e autorizzazione distinta all'integrazione documentale; eventuali correzioni richiedono mandato.


### Pronuncia conclusiva Daniele — 1 gennaio 2027
T06 e v0.8.3 accettati senza riserve, mantenimento in produzione esplicitamente confermato. La proposta AC00 di accettazione con riserve è superata. Gli esiti osservati 19/21 PASS e 2 anomalie ergonomiche restano invariati come evidenze storiche, non riserve sull'accettazione. R01–R03 sono migliorie successive da accorpare a future revisioni dell'interfaccia, senza mandato operativo o versione correttiva immediata approvata. R04 (identificativo locale assegnato da AC00): aumentare la spaziatura fra Continua a modificare ed Esci senza salvare nel dialogo di uscita dall'editor con modifiche non salvate, richiesta Daniele. R03 conserva la finalità di prevenzione di ripristini involontari. Nessuna nuova priorità, assegnazione o milestone approvata; nessuna modifica applicativa, scrittura CRD, merge o pubblicazione. D73 collaudo concluso e accettato; consolidamento documentale in PR #226, integrazione da autorizzare.
