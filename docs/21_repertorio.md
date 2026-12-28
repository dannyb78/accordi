# Repertorio indipendente - I02.2

## 1. Riferimenti

Decisioni D50 e D51. Piano operativo: docs/20_consolidamento_m02.md.
Branch: ac02/m02-i02-repertorio.
Baseline originaria: c4779b819942697eead2a0e10d788527b9628430.
Baseline recupero: d6cbd44261e06b087f03c58f8cdfb8a926864c98.

## 2. Contratto dati

Manifest e snapshot completi, schemaVersion 1.
Revisione di pubblicazione intera positiva e monotona, distinta dallo SHA Git sorgente.
Snapshot immutabile: snapshots/<revision>/repertoire.json.
Integrita mediante dimensione e SHA-256 dei byte non compressi.
Pubblicazione coerente di manifest e snapshot nello stesso commit.

## 3. Validazione

Schemi JSON Draft 2020-12 e validatore TypeScript condiviso.
Verifica manifest, dimensione, hash, UTF-8, JSON e coerenza snapshot.
Identificativi univoci per raccolta, percorsi validi e corrispondenza catalogo-sorgenti.
Raccolte vuote ammesse. CRD originali preservati.
Nessuna nuova dipendenza.

## 4. Revisioni e compatibilita

Aggiornamenti ordinari successivi alla massima revisione accettata.
Stessa revisione e stesso hash: nessun aggiornamento.
Stessa revisione e hash diverso: errore di integrita.
Rollback locale distinto dalla massima revisione accettata.
Rollback remoto mediante nuova revisione monotona.
Conservare riferimenti playlist e preferenze anche se temporaneamente non risolvibili.
D21-D24 e D51.11 preservate.

## 5. Verifiche del 25 dicembre 2026

Windows, Node 24.22.3, npm 11.19.1.
Prima postazione: 53/53 test specifici, 68/68 complessivi, 169 brani alle tre risoluzioni.
Snapshot iniziale: 249994 byte; SHA-256 c6f7a140218f2f28249278319723b1eb3b933c4e0a58f0397a688e209f4db585.
Seconda postazione: ricostruzione funzionale dei file sulla baseline aggiornata.
Compilazione TypeScript positiva, 53/53 test specifici, nessun test saltato.
npm test: exit code 0; conteggio complessivo non verificato direttamente.
172 brani verificati a 360, 768 e 1280 px.
Snapshot aggiornato: 254555 byte; SHA-256 9ab5a141ebc9c4a1c06906711fe7142e076b0d38691e5324719d4bd7b06cc7d9.
Validazione snapshot positiva e registro UUID invariato.

## 6. Limiti e attivita residue

Identita byte per byte con la prima postazione non certificata.
Schemi verificati sintatticamente; nessun motore JSON Schema dedicato.
I02.3: generatore non mutante, riproducibilita e misure P01/VT08.
I02.4-I02.7: loader, IndexedDB, sincronizzazione e collaudo integrato.
Anomalie shared-data-pwa, playlist-pwa e multi-web da investigare in I04.

## 7. Coordinamento AC00

PR #182 integrata; D52-D56 consolidate.
Pubblicazione anticipata PR #153 positiva secondo Daniele.
D56 e Issue #172 affidate ad AC03, regressione coordinata con I04.
Issue #163 aperta fino al collaudo del repertorio indipendente.
D50, D51 e RP01-RP20 invariati.
Nessuna modifica ai workflow o pubblicazione applicativa in I02.2.

## 8. I02.3 - Generatore indipendente

Data: 25 dicembre 2026.
Modalita readOnly opzionale in catalog.mjs e collections.mjs.
UUID mancanti e percorsi incoerenti causano il rifiuto della generazione.
Comportamento ordinario dei generatori preservato.
build-repertoire.mjs genera manifest e snapshot senza Vite.
Validazione integrale prima della scrittura; destinazione esistente rifiutata.
measure-repertoire.mjs consente la ripetizione delle misure VT08.

### Risultati

172 brani, una raccolta, registro UUID invariato.
Manifest: 243 byte. Snapshot: 254555 byte.
Gzip standard: 72371 byte. Gzip livello 9: 72031 byte.
SHA-256: bed1b396564f9f2723f3079896da43351ff0d1188b3cfe24a80528d08628f650.
Riproducibilita verificata per manifest e snapshot.
Test specifici: 61/61, nessun errore o test saltato.
Regressione npm test: exit code 0.
Proiezione 500 brani: circa 740 kB JSON e 210 kB gzip.

### Limiti residui

Misure gzip locali, non trasferimento HTTP effettivo.
Differenze storiche P01/VT08 non completamente riconciliate.
Corrispondenza SHA sorgente e dati effettivi da garantire in I05.
Nessuna pubblicazione remota, modifica workflow o nuova dipendenza.

## 9. I02.4 - Checkpoint 2026-12-25

- I02.4a: loader implementato, 67 test positivi.
- I02.4b: ingresso JSON esplicito per build-web, Preview e quattro fixture.
- Build Demo e Preview positive; Preview 172 brani.
- Sintassi delle quattro fixture verificata.
- Corretti metadati sintetici della fixture HTML.
- Playlist UI: preferenze OK a tutte le risoluzioni; 360 file/API/PWA OK; 768 file OK.
- Blocco residuo: timeout Account non amministratore a 768 API, causa da verificare.
- Restano regressioni PWA, equivalenza Demo e verifica completa.
- I02.4c non iniziato. Nessun merge o deploy.

## 10. I02.4 - Completamento tecnico 2026-12-26

### Implementazione

- Loader integrato in catalogo, lettore, playlist e preferenze.
- Attivazione differita al ritorno in libreria, protetta durante lettura, bozze e operazioni di salvataggio.
- Conservazione della raccolta selezionata, dei filtri e della posizione.
- Corretto il passaggio intermedio in libreria durante il ripristino della cronologia.
- Nessuna modifica ai contratti playlist e preferenze.

### Verifiche

- Equivalenza binaria build Demo standard: 8/8 file identici.
- Test specifici repertorio: 67/67 positivi.
- Regressione npm test: 82/82 positivi.
- Test web: exit code 0; matrice responsive 12/12 positiva.
- Playlist UI: tutte le 13 verifiche positive; precedente timeout non riprodotto.
- Nuovo repertoire-ui.test.mjs: DL01-DL11 positivi a 360, 768 e 1280 px (33/33).
- Verificate continuita playlist, protezione bozze, riferimenti orfani e preferenze musicali.
- Nessuna credenziale reale o scrittura remota durante il collaudo.

### Compatibilita evolutiva

- Recepita indicazione AC00: futura gerarchia Pacchetto > Raccolta > Brano.
- Nessuna incompatibilita bloccante individuata nei componenti esaminati.
- Preservata la chiave collectionId + songId, indipendente dalla futura organizzazione in pacchetti.
- Nessuna implementazione anticipata di pacchetti, autenticazione o multiutenza.
- Compatibilita da riesaminare durante I02.5 e I02.6.

### Limiti residui

- Persistenza IndexedDB e sincronizzazione remota non ancora implementate.
- Tre anomalie Windows preesistenti in multi-web, playlist-pwa e shared-data-pwa rinviate a I04, senza riduzione della copertura.
- Equivalenza completa del packaging D18 da verificare in I04/I05.
- Issue #163 ancora aperta.
- D50, D51 e sequenza M02 invariati.
- Nessun merge, deploy, modifica workflow o nuova dipendenza.

Prossimo blocco: I02.5 - Persistenza IndexedDB.

## 11. Stabilizzazione anticipata I02.4 - 26/12/2026

Checkpoint I02.4: f74d6430839a4269769eb280d03a3b857e94a159.
Sequenza S01-S06 approvata da Daniele prima di I02.5.

Interventi:
- Integrazione di repertoire-ui.test.mjs nello script test:web.
- Metadati deterministici nella fixture multi-web per equivalenza binaria A/rollback.
- Normalizzazione dei separatori Windows nelle fixture playlist-pwa e shared-data-pwa.
- Correzione in web/offline.js della cancellazione prematura della segnalazione di aggiornamento fallito.

Regressione finale:
- npm test: 82/82, 516 verifiche sorgenti, regressione musicale e Wake Lock positivi.
- npm run test:web: 12/12 responsive, 33/33 verifiche dinamiche, aggiornamento e rollback positivi.
- multi-web.test.mjs: positivo a 360, 768 e 1280 px.
- playlist-pwa.test.mjs: positivo a tutte le tre risoluzioni.
- shared-data-pwa.test.mjs: positivo a tutte le tre risoluzioni.
- Tutte le suite eseguite con exit code 0.

Le tre anomalie storiche Windows risultano risolte. Nessuna riduzione della copertura, aumento dei timeout o nuova dipendenza.
Restano gli avvisi non bloccanti Vite e LF/CRLF.
Restano previste la regressione generale I04 e la verifica completa del packaging I04/I05.

Preparazione anticipata delle raccolte reali in directory locale separata accordi-repertorio-test, senza modificare il repertorio ufficiale.
Collaudo multiraccolta reale previsto in I02.7. Migrazione definitiva Pacchetto/Raccolta rinviata a dopo M02.

D50, D51 e sequenza M02 invariati. Nessuna modifica a CRD, UUID, workflow o main. Issue #163 ancora aperta.
Prossima attivita: I02.5 - persistenza IndexedDB.

## 12. Accettazione I02.4 e avvio I02.5

### Accettazione AC00

AC00 ha accettato definitivamente I02.4 e la stabilizzazione S01-S06.

Checkpoint: 6efb318e6802e5a3131b488fecdcbabcbe2dab4a.

Restano confermati D50, D51 e la sequenza operativa M02.
La verifica generale I04 e il consolidamento della distribuzione
I05 rimangono da eseguire.

### I02.5b.1 - Apertura e lettura IndexedDB

Data: 26 dicembre 2026.

- Database dedicato: chords-repertoire, versione 1.
- Archivi interni: snapshots e state.
- Apertura, lettura e gestione delle connessioni.
- Compilazione TypeScript: superata.
- Test Chromium DB01-DB07: 7/7 superati.
- Verificata la gestione delle aperture bloccate e incompatibili.
- Verificato l'isolamento rispetto agli altri database.
- Nessuna nuova dipendenza.
- Nessuna integrazione con il lettore in questa fase.
- Risolte due anomalie nella preparazione dei test.
- Avviso sperimentale Node limitato al codice di test.

La scrittura degli snapshot validati e la gestione
transazionale delle revisioni saranno affrontate nei
successivi blocchi I02.5.

Nessuna modifica ai CRD, agli identificativi permanenti,
ai contratti condivisi, ai workflow o al branch main.


### I02.5b.2 - Scrittura degli snapshot validati

Data: 26 dicembre 2026.

- Riutilizzo del validatore introdotto in I02.2.
- Conservazione del manifest e dei byte originali.
- Copia difensiva dei dati prima della verifica.
- Scrittura transazionale dello snapshot pending.
- Rifiuto dei dati incompleti, alterati o incoerenti.
- Conservazione della copia pending dopo riapertura del database.
- Protezione delle copie active e previous.
- Compilazione TypeScript superata.
- Regressione DB01-DB07: 7/7 superati.
- Nuovi test DB08-DB15: 8/8 superati.
- Nessuna nuova dipendenza.

La persistenza dopo la chiusura completa dell'applicazione
sara verificata in I02.5d.1.

La protezione dalle revisioni concorrenti e la promozione
atomica dello snapshot pending saranno introdotte in I02.5c.1.

Nessuna integrazione con il lettore, modifica ai CRD,
agli UUID, ai contratti condivisi, ai workflow o a main.

### I02.5c.1a - Revisioni e concorrenza

Data: 26 dicembre 2026.

- Registrazione persistente della revisione massima accettata
  e del relativo SHA-256 (highWater).
- Aggiornamento atomico di pending e highWater.
- Rifiuto delle revisioni obsolete.
- Riconoscimento delle revisioni identiche.
- Rifiuto delle revisioni conflittuali.
- Protezione da scritture concorrenti sullo stesso database.
- Compilazione TypeScript superata.
- Regressione DB01-DB15: 15/15 superati.
- Nuovi test DB16-DB22: 7/7 superati.
- Nessuna nuova dipendenza.

Il test di concorrenza utilizza due connessioni indipendenti
allo stesso database Chromium.

Restano da verificare la concorrenza tra finestre distinte,
la promozione atomica, il recupero da dati locali danneggiati
e il ripristino della copia precedente.

Nessuna integrazione applicativa o modifica alla distribuzione.

### I02.5c.1b - Attivazione atomica

Data: 26 dicembre 2026.

- Promozione atomica dello snapshot pending ad active.
- Conservazione dello snapshot active come previous.
- Rimozione di pending nella stessa transazione.
- Controllo della revisione e del relativo SHA-256 atteso.
- Rifiuto delle richieste di attivazione superate.
- Conservazione del valore highWater.
- Nessuna modifica allo snapshot iniziale incorporato.
- Compilazione TypeScript superata.
- Regressione DB01-DB22: 22/22 superati.
- Nuovi test DB23-DB30: 8/8 superati.
- Annullamento della transazione verificato mediante
  interruzione controllata dopo la scrittura di active.
- Ripetizione dell'attivazione dopo interruzione verificata.
- Nessuna nuova dipendenza.

Restano da verificare la concorrenza tra finestre distinte,
l'integrita dei dati riletti, il recupero delle copie
danneggiate e la persistenza dopo il riavvio del browser.

Nessuna integrazione applicativa o modifica alla distribuzione.

### I02.5c.1c e c.2 - Checkpoint di preparazione (26 dicembre 2026)

- Base verificata: 485f1f63fcec33a2ff7b01cf7fd2fe24f7657d6d; main d6cbd44261e06b087f03c58f8cdfb8a926864c98.
- Candidato test 888c656ba26980984d80bcb6e973220122ea8858: DB31-DB38, due pagine nel medesimo browser context e origine, con connessioni IndexedDB indipendenti; revisioni concorrenti, conflitto stesso numero/hash diverso, attivazione obsoleta, doppia promozione, concorrenza staging/attivazione e idempotenza.
- DB39-DB44: abort dopo scrittura pending/highWater, errore QuotaExceededError iniettato durante la transazione, nuova prova esplicita, chiusura/riapertura connessione e continuita delle operazioni. Quota reale, eviction e riavvio del browser restano da verificare separatamente.
- DB01-DB30 conservati, nessun timeout aumentato; TypeScript strict del modulo e node --check dello script positivi. File sorgente della copia di lavoro verificati mediante SHA dei blob Git.
- **Collaudo runtime non eseguito**: Chromium locale privo del binario, download Playwright bloccato (HTTP 403). La suite fallisce all'avvio del browser, non in IndexedDB. DB31-DB44 preparati, non dichiarati positivi. Eseguire su Windows con Node 24, dipendenze installate e CHROMIUM impostato: node repertoire-store.test.mjs. Atteso DB01-DB44 senza errori.
- Analisi statica da affrontare prima di e.1: attivazione confronta i metadati senza nuova verifica di hash dei byte riletti; active danneggiata potrebbe sostituire previous; staging della stessa revisione/hash restituisce unchanged anche se tutte le copie corrispondenti sono mancanti o danneggiate. Verificare con test specifici; progettare il confronto transazionale finale dopo verifica asincrona fuori transazione e preservare highWater. Nessuna correzione applicativa anticipata in questo checkpoint.
- Nessuna modifica a main, CRD, UUID, loader, workflow o distribuzione. Issue #163 aperta; c.1c/c.2 non accettate finche manca il collaudo.


### I02.5d.1 e d.2 - Candidato integrità, recupero e rollback (26 dicembre 2026)

- Base operativa: 297c6e1e76f152d26171de063f3952ece9b899c2. Implementazione b31d6232b965fb53439c88d94d1ff39aee0e6925; suite aggiuntiva 64f7ff9da7fb38f1f29fd3a0fc69006eefc8692f.
- `repertoire-store.ts`: lettura coerente dei quattro record in una transazione; validazione schema e SHA-256 dei byte riletti fuori transazione; confronto finale sincrono di manifest, byte e highWater nella transazione di scrittura. Ripetizione limitata a otto tentativi esclusivamente se lo stato cambia durante la verifica. Nessun reinvio automatico dopo abort o quota.
- Attivazione protegge previous se active non supera la verifica; staging della stessa revisione/hash ripara l'assenza di copie valide, senza accettare revisioni inferiori o hash conflittuali. Schema IndexedDB invariato.
- `readRepertoireStartup`: lettura non mutante, active valida, altrimenti previous valida, altrimenti segnalazione al loader di usare lo snapshot iniziale incorporato. Pending non attivata implicitamente; conservazione della highWater. HighWater mancante o malformata con copie valide: lettura con diagnostica, scritture bloccate; nessuna ricostruzione arbitraria del massimo.
- `rollbackRepertoireSnapshot`: operazione esplicita, vincolata all'identità della previous validata, scambio atomico con active valida, oppure conservazione di previous se active è danneggiata. Non abbassa highWater. **Proposta tecnica da ratificare in AC00:** rinviare rollback in presenza di pending, senza scartarla né riattivarla automaticamente; dopo rollback, una revisione/hash già disponibile come previous non viene nuovamente staged. Rivalutare al checkpoint I02.5 prima di definire il comando applicativo.
- `repertoire-recovery.test.mjs`: DB45-DB64, fixture sintetiche e IndexedDB Chromium reale da eseguire. Copre fallback, integrità, recupero, rollback e abort, modifica concorrente dei byte durante l'hash, supersessione durante hash, riavvio browser con profilo persistente, lettura IDB con rete disabilitata dopo apertura shell sintetica, highWater alterata, cancellazione DB ed errore connessione. Cancellazione DB e quota sono simulazioni controllate, non eviction o esaurimento fisico della quota; la partenza effettiva della PWA offline resta da collaudare con loader.
- TypeScript strict del modulo e node --check di entrambe le suite positivi. **Nessun nuovo test browser dichiarato superato:** il binario Chromium manca nell'ambiente; avvio della nuova suite fallito prima del primo test. DB01-DB44 devono essere rieseguiti sul candidato insieme a DB45-DB64. Nessuna riduzione della copertura precedente, nessun incremento dei timeout esistenti.
- Checkpoint di implementazione, NON di accettazione: eseguire `node repertoire-store.test.mjs` e `node repertoire-recovery.test.mjs` su Windows con Node 24, dipendenze disponibili e percorso Chrome configurato. Solo dopo esiti positivi procedere all'integrazione e.1, alla regressione e.2 e alla ratifica AC00. Da verificare costo di lettura/hash e gestione contesa sul repertorio reale in I02.7.
- D61: nessun cambiamento a collectionId, songId, CRD, UUID, playlist, preferenze, schema dati, loader, main, workflow o distribuzione. Issue #163 rimane aperta.


### I02.5c.1c–d.2 - Collaudo del modulo IndexedDB (26 dicembre 2026)

- Checkpoint collaudato sul PC Windows di Daniele: 40c6b08d9a5a469c21b422b3702959f16a53fa60, aggiornamento locale fast-forward da 485f1f6. Daniele ha trasmesso i log integrali delle due suite; AC02 ne ha verificato la completezza.
- `node repertoire-store.test.mjs`: DB01-DB44, **44/44 positivi**, inclusa regressione DB01-DB30, concorrenza tra finestre, conflitti, idempotenza, staging, abort e quota iniettata.
- `node repertoire-recovery.test.mjs`: DB45-DB64, **20/20 positivi**, inclusi integrità dei byte riletti, contesa durante hash, recupero, highWater, rollback, riavvio del browser e lettura IndexedDB offline.
- Totale **64/64 positivi** su Chromium reale con fixture sintetiche. Unico avviso riportato: API sperimentale Node stripTypeScriptTypes, non bloccante. AC02 non ha rieseguito i test nell'ambiente remoto.
- Restano distinti dal collaudo: esaurimento fisico della quota, eviction effettiva, avvio offline della PWA completa, prestazioni con repertorio reale e regressione funzionale integrata.
- c.1c, c.2, d.1 e d.2: collaudo del modulo positivo; accettazione complessiva I02.5 e ratifica della proposta rollback/pending rimandate al checkpoint AC00. Nessuna integrazione nel loader ancora eseguita.
- Prossimo blocco: e.1, integrazione loader/main per l'avvio e il fallback, preservando sessione musicale, navigazione, bozze, salvataggi, sequenze playlist e isolamento credenziali; nessuna sincronizzazione remota anticipata. Modello consigliato GPT-6.2 Sol Medium, passaggio a High se emergono problemi di concorrenza, integrità o persistenza. e.2: suite di regressione e checkpoint AC00.


### I02.5e.1 - Candidato integrazione loader/main (26 dicembre 2026)

- Base operativa fcb83ec91e694121a23b62477fe02d1e80c8441a, DB01-DB64 positivi su Windows.
- `createPersistentRepertoireLoader`: avvio da active valida, altrimenti previous valida, altrimenti incorporato; connessione chiusa dopo lettura, diagnostica senza contenuti o credenziali. Timeout di avvio conservativo di 3 secondi (da verificare sul repertorio reale); l'eventuale lettura tardiva non modifica il loader. Nessuna scrittura degli snapshot durante l'avvio.
- `main.ts`: avvio della UI e ripristino cronologia solo dopo selezione del repertorio, catalogo temporaneamente inerte. Restano invariati i controlli I02.4 di attivazione in memoria e protezione sessione, bozze, salvataggi e playlist. Pending persistita non promossa implicitamente: collegamento della promozione transazionale al confine sicuro della libreria da completare con I02.6, senza anticipare download/sync.
- Flag di build esplicito PERSISTENT_REPERTOIRE da input JSON (`persistentRepertoire:true`); abilitato nella build Preview candidata, disabilitato per Demo/release e HTML autonomo, anche su origine condivisa. Nessuna pubblicazione. Inclusione delle nuove sorgenti nelle fixture e negli archivi sorgenti; verifica completa D18/packaging prevista in I04/I05.
- `repertoire-ui.test.mjs`: DL01-DL11 mantenuti a tre risoluzioni; IL01-IL08 aggiunti per boot con DB vuoto, active, cronologia/preferenze, pending non promossa, riapertura offline della PWA, fallback previous distinta, fallback incorporato, storage indisponibile e timeout simulato. Fixture sintetiche, nessuna credenziale reale.
- Verificati TypeScript strict, sintassi script modificati, 67/67 test repertorio (validatori, generatore, loader esistente), build web sintetiche con e senza persistenza. Bundle Demo senza nome DB. Suite browser non eseguita: avvio Chromium fallisce per binario mancante; non costituisce esito negativo del codice applicativo. Nessun nuovo test browser dichiarato positivo. Non certificata equivalenza binaria Demo.
- e.2: collaudare IL01-IL08 e DL01-DL11, regressioni npm test, test:web, multi-web, playlist-pwa, shared-data-pwa e playlist-ui prima del checkpoint AC00. Nessuna modifica a store IndexedDB già collaudato, CRD, UUID, schemi dati, main o workflow. D61 preservata. Issue #163 aperta.


### I02.5e.2 - Collaudo integrato concluso (26 dicembre 2026)

- Candidato applicativo e2a05116be5d0d68a1648d45269b983d7708887c; checkpoint collaudato 5b56f73c5f011196982a089c176b095d2045b62a. Correzioni esclusivamente delle fixture: 248f31f (inclusione repertoire-store.ts in update.test.mjs), 68db633 (normalizzazione CRLF), 683895d (attesa activated), 5b56f73 (chiusura e apertura nuovo client, verifica controllo worker e diagnostica). La sola attesa activated non aveva risolto IL01; il nuovo client ha superato la verifica. Nessun aumento timeout.
- Collaudi eseguiti da Daniele su Surface Windows, Node 24.22.3, Chrome; log trasmessi ad AC02. AC02 non ha eseguito autonomamente Chromium. DB01-DB64 positivi sul precedente checkpoint 40c6b08, modulo store non modificato nell'integrazione.
- Sul candidato finale: DL01-DL11 a 360/768/1280 px, 33/33; IL01-IL08, 8/8. Avvio, ripristino cronologia e preferenze, pending non promossa, riapertura PWA offline con active, fallback previous e incorporato, storage indisponibile e timeout simulato verificati. Fixture sintetiche, non repertorio reale.
- Regressione: TypeScript strict e build positivi, 82/82 test unitari; test.mjs positivo alle tre risoluzioni (172 sorgenti ciascuna, 516 aperture; 525 verifiche di parsing riportate). multi-web, playlist-ui, playlist-pwa e shared-data-pwa positivi alle tre risoluzioni. web.test.mjs (12/12) e update.test.mjs positivi nei precedenti tentativi e.2, prima delle sole correzioni a repertoire-ui.test.mjs. Nessuna dichiarazione di esecuzione integrale di test:web sul candidato finale in un unico comando.
- Prerequisiti Windows: CHROMIUM impostato al percorso Chrome; OpenSSL 4.1.0 disponibile aggiungendo temporaneamente C:\Program Files\Git\usr\bin al PATH. Errori ENOENT risolti, non regressioni applicative. Avviso Vite chunk >500 kB non bloccante; working tree finale pulito. Nessuna nuova dipendenza.
- I02.5 tecnicamente completata, accettazione AC00 pendente. Ratificare proposta rollback in presenza di pending e non ristaging della revisione/hash già valida come previous. Nessun comando UI di rollback anticipato. D61: chiave collectionId + songId preservata, nessuna implementazione pacchetti o multiutenza.
- Residui: I02.6 sincronizzazione remota e promozione transazionale al confine sicuro della libreria; I02.7 repertorio reale, prestazioni/contesa, dispositivi e verifica timeout di avvio. Quota fisica ed eviction effettiva non dimostrate. I04/I05 regressione e packaging; dismissione HTML autonomo da ratificare separatamente. Issue #163 non da chiudere ora. Nessuna integrazione in main, deploy o modifica workflow autorizzata.
- Ripresa: attendere accettazione AC00 e mandato I02.6. Modello Instant per raccordo, Medium per sviluppo, High se emergono criticità di concorrenza, integrità, transazioni o rollback.


## 13. AC00 – Accettazione tecnica I02.5 e mandato I02.6 · 26 dicembre 2026

AC00 ha verificato su GitHub il candidato applicativo `5b56f73c5f011196982a089c176b095d2045b62a`, il checkpoint documentale `591ba253fd6b1f8b351ac1f12958147c9a07ee1d`, `main` `d6cbd44261e06b087f03c58f8cdfb8a926864c98` e la Issue #163 aperta. **I02.5 accettata tecnicamente** nel perimetro di persistenza, integrità, rollback locale, integrazione loader e prove sintetiche documentate; non equivale ad accettazione M02, sincronizzazione remota, migrazione o distribuzione.

Esiti acquisiti da AC02 tramite log delle prove Chromium eseguite da Daniele su Windows: IndexedDB DB01–DB64 (64/64), loader DL01–DL11 (33/33), integrazione IL01–IL08 (8/8), unitari 82/82, regressioni multi-web, playlist UI/PWA e dati condivisi positive. `web.test.mjs` e `update.test.mjs` positivi nei tentativi e.2 precedenti alle ultime correzioni delle fixture; **nessuna dichiarazione di esecuzione integrale di `npm run test:web` sul candidato finale in un unico comando**. AC00 non ha rieseguito test runtime.

**Ratifica A (pending/rollback):** con snapshot pending presente, rinviare il rollback senza eliminare o promuovere automaticamente pending; il futuro comando deve segnalare l'operazione non eseguita.

**Ratifica B (revisione già conservata):** dopo rollback, non riproporre automaticamente tramite staging la stessa revisione/hash già validamente disponibile come previous; operazioni esplicite restano soggette ai contratti di integrità, identità, highWater e conferma.

AC00 **autorizza I02.6** sul branch operativo esistente, limitatamente a sincronizzazione remota del repertorio indipendente, validazione manifest/snapshot, download, staging e attivazione atomica al confine sicuro della libreria secondo D50, D51 e RP01–RP20. Mantenere la frequenza minima di cinque minuti fra tentativi automatici, aggiornamento al ritorno in libreria, comandi manuali distinti per repertorio e dati condivisi, snapshot iniziale/attivo/precedente e rollback, nessuna interruzione della lettura o scrittura implicita di playlist/preferenze. Preservare CRD, UUID, `collectionId + songId`, D21–D24, D45, D49 e compatibilità futura D61 senza implementare pacchetti o multiutente. Testare rete assente/interrotta, risposte obsolete, download corrotto, conflitti, due client e ripresa offline, senza declassare test o introdurre timeout artificiosi.

Restano **non autorizzati** merge su main, modifica workflow/trigger/permessi, creazione o pubblicazione del branch dati, deploy Pages, migrazione reale, modifica CRD/UUID, nuovi servizi/dipendenze/costi e dismissione dell'HTML autonomo. #163 resta aperta fino a ripristino reale e accettazione. I02.7 verificherà repertorio reale, prestazioni, contesa, timeout di startup 3 s, dispositivi e limiti di quota/eviction per quanto riproducibili; I04/I05 mantengono la regressione generale e packaging. Ogni ulteriore operazione soggetta ad autorizzazione richiede mandato specifico.

**Modello consigliato:** GPT-6.2 Sol Medium per I02.6 ordinaria; High in presenza di concorrenza, integrità, transazioni, rollback o race condition sostanziali. Dopo I02.6 riferire ad AC00 il candidato, le suite effettivamente eseguite, limiti, checkpoint e proposta per I02.7, senza anticiparne l'integrazione.


## 14. I02.6a — Motore remoto e checkpoint di integrazione · 26 dicembre 2026

- Baseline verificata: `773cace1019b3299ded76e1be068b5900b9b13f9`; differenza da 5b56f73 soltanto documentale; main d6cbd442 invariato, #163 aperta. Copia di lavoro isolata, blob dei moduli di riferimento identici a GitHub.
- `repertoire-sync.ts`: URL base configurabile (non ancora collegato a una destinazione reale), lettura manifest e snapshot via fetch senza credenziali, senza redirect e con cache no-store; verifica preventiva del manifest, controllo dei byte decompressi, UTF-8 rigoroso, SHA-256 e coerenza tramite validatore esistente. Timeout per richiesta HTTP di 30 s, limite prudenziale manifest 16 KiB, snapshot limitato ai byte dichiarati. Nessun aggiornamento dello storage in caso di risposta incompleta o non valida.
- `repertoire-store.ts`: aggiunta sola funzione di preflight in lettura; evita download della revisione obsoleta o già disponibile in copia valida, incluso previous dopo rollback (ratifica B); conflitto stesso numero/hash diverso respinto; recupero possibile se la copia corrispondente è corrotta. Staging resta l'autorità finale per race e transazioni; nessuna modifica alle funzioni I02.5.
- Coordinatore per client: una sola richiesta in corso, eventi automatici con minimo 5 minuti fra tentativi (anche se falliti), manuale immediato che condivide l'eventuale richiesta in corso; una richiesta manuale consuma il successivo intervallo automatico. Clock monotono. Nessun polling. Rete assente non consuma l'intervallo. Scelta tecnica esplicita: throttling per client, non globale tra finestre; highWater e staging condivisi.
- `repertoire-sync.test.mjs`: 20/20 positivi eseguiti direttamente in Node 24.24.0, fetch/risposte e storage simulati, hash reale, timeout simulato con abort, controllo intervallo e concorrenza per client. TypeScript strict positivo. `repertoire-sync-store.test.mjs`: sintassi positiva, test IndexedDB reale predisposto; avvio Chromium fallito prima delle prove perché /usr/lib/chromium/chromium manca. Da eseguire sul PC di Daniele con CHROMIUM impostato. Non dichiarato positivo.
- Nessun collegamento UI ancora: prossima fase I02.6b, integrazione dei trigger (startup, online, visibilità, ritorno libreria), promozione transazionale al confine sicuro, adozione in memoria senza interferire con navigazione e bozze, comportamento multiclient, comando manuale distinto e rollback con ratifica A. URL definitivo del branch tecnico dati da coordinare senza crearlo o pubblicarlo. I02.6c: test sintetici browser e regressioni pertinenti, consolidamento e raccordo AC00.
- Non è completamento I02.6. Nessuna modifica a main, workflow, CRD, UUID, dati condivisi, build, dipendenze o distribuzione. I02.7 non avviata.


## 15. I02.6b — Integrazione applicativa, candidato al collaudo · 26 dicembre 2026

- Baseline operativa verificata: `90b1f117a9357fa11307515d395122ec4c5c1b8a`; main `d6cbd44261e06b087f03c58f8cdfb8a926864c98` invariato, #163 aperta. Daniele ha collaudato I02.6a su desktop Windows, Node 24.22.3 e Chrome: `node repertoire-sync-store.test.mjs`, esito SY-IDB OK; working tree pulito. Prerequisiti risolti con npm ci e CHROMIUM; avviso sperimentale stripTypeScriptTypes non bloccante. Acquisito il log, non rieseguita quella versione da AC02.
- `repertoire-session.ts`: coordinatore per documento, separato da trasporto remoto e dati condivisi. Trigger startup dopo il ripristino della cronologia, ritorno visibile/online, ripristino bfcache e ritorno effettivo alla libreria. Throttling I02.6a conservato; nessun polling. BroadcastChannel opzionale trasmette solo un avviso di modifica tra client della stessa origine; nessun contenuto, token o dato personale; senza BroadcastChannel rimangono i controlli ai confini/eventi.
- `repertoire-store.ts`: promozione e rollback con guardia sincrona facoltativa nella transazione di confronto/scrittura, risultato deferred senza scritture se il confine non è più sicuro. La guardia non sostituisce validazione e confronto dei byte, highWater e atomicità I02.5; API precedenti conservate con guardia predefinita permissiva per le operazioni dirette già collaudate. Lettura coerente arricchita con identità selezionata/previous e presenza di pending, distinta dalla sua validità.
- `repertoire-loader.ts` e `main.ts`: adozione in memoria soltanto dopo lettura validata della copia persistente e nuovo controllo sincrono del confine sicuro, senza bloccare l'apertura dei brani durante l'I/O. Una transazione già avviata validamente in libreria può terminare dopo una navigazione; il lettore resta vincolato alla propria copia fino al successivo ritorno sicuro. L'adozione tra finestre (incluso rollback) non modifica la sessione musicale in corso. Conservati raccolta, filtro, scroll e ove possibile focus; protezioni su cronologia, lettore, salvataggi, dialoghi, visibilità e bozza playlist.
- `playlist-ui.ts`: sezione Repertorio nelle impostazioni, separata dai dati condivisi. Aggiornamento manuale immediato, stato locale/remoto e ripristino esplicito mediante conferma della revisione precedente. Il ripristino è un'intenzione temporanea in memoria, eseguita al ritorno sicuro alla libreria, vincolata a identità precedente e non effettuata se pending presente (A); se pending compare dopo conferma, il rifiuto non provoca promozione, ripresa ordinaria soltanto al successivo ritorno effettivo in libreria. Stessa revisione/hash già valida come previous non ristaged (B). Nessun rollback al repertorio incorporato comandato da questa UI; rimane il fallback I02.5. Le notifiche aggiornano esclusivamente i nodi di stato, non ricostruiscono il form amministrativo.
- `build-web.mjs` e `build-preview.mjs`: opt-in esplicito tramite input repertoireBaseUrl (Preview: variabile REPERTOIRE_BASE_URL), richiede persistenza e snapshot playlist/menu; HTTPS o HTTP loopback per fixture. Se URL assente resta il comportamento I02.5 senza sincronizzazione e senza promozione implicita di pending. Demo/release e HTML autonomo esclusi. URL Raw definitivo e pubblicazione branch dati demandati a I05 autorizzata; nessun branch dati creato, nessun accesso al repertorio reale. Aggiornati gli elenchi sorgenti di build/fixture/packaging, senza modifiche ai workflow o alle dipendenze.
- Verifiche AC02: TypeScript strict e sintassi script positivi; 30/30 test diretti (20 trasporto I02.6a e 10 nuovi del coordinatore, storage simulato); 112/112 unitari complessivi su radice sintetica con un CRD originale di prova, incluse regressioni catalogo, raccolte, playlist, preferenze, validatori, generatore e loader. I primi tentativi dei test legacy senza radice/dist fallivano per file assenti; ricostruita una radice sintetica e ripetuti integralmente. Verifiche build Vite autonoma sintetica, web con URL loopback e web Demo positive; presenza URL nel bundle configurato, assenza nome DB e URL nel bundle Demo. Gli ultimi ritocchi al solo stato visualizzato sono stati seguiti da TypeScript, 30/30 e build web finali positivi.
- `repertoire-sync-store.test.mjs`: estesa prova di guardia finale su attivazione/rollback, assenza di scritture e highWater. `repertoire-sync-ui.test.mjs`: RS01–RS07 con HTTP loopback, IndexedDB e worker reali, repertorio sintetico, due client, rollback, rifiuto pending, corruzione/interruzione/obsolescenza/conflitto, autoscroll, bozza e offline. Nessun API remoto. Test browser **predisposti, non superati in AC02**: build integrativa positiva, avvio Chromium fallito prima del primo test (binario /usr/lib/chromium/chromium mancante). Nuovo comando npm run test:repertoire-sync, senza alterare gli script di regressione esistenti.
- Checkpoint candidato, non accettazione: Daniele esegua `npm.cmd run test:repertoire-sync`; poi regressioni mirate DB01–DB64 e DL01–DL11/IL01–IL08 perché guardia/store e integrazione applicativa sono cambiati. I02.6c completa le regressioni pertinenti e raccordo AC00; I02.7 non avviata. Limiti: prestazioni/contesa reale, timeout startup 3 s, quota/eviction e dispositivi rimangono da verificare; nessuna integrazione in main, deploy, modifica workflow, dati condivisi, CRD o UUID.

## 16. I02.6c — Collaudo integrato e regressioni residue · 26 dicembre 2026

- Candidato applicativo `51678bf3160aab5bee15232cc0e9f27d04ba0cef`, fast-forward da 90b1f11 confermato dai log di Daniele. Branch remoto coincidente con il candidato, main d6cbd442 invariato, #163 aperta.
- Daniele, desktop Windows con Node 24.22.3 e Chrome: `npm.cmd run test:repertoire-sync` positivo: 30/30 unitari, SY-IDB OK inclusa guardia transazionale, build web sintetica positiva, RS01–RS07 tutti positivi. AC02 ha acquisito i log, non rieseguito Chromium. Avviso sperimentale Node non bloccante.
- RS01 avvio e worker senza secondo download; RS02 lettura/autoscroll/trasposizione preservati; RS03 rollback e highWater monotona senza ristaging; RS04 due finestre e rifiuto rollback con pending; RS05 errori di integrità/rete e revisioni obsolete/conflittuali; RS06 bozza amministrativa preservata; RS07 riapertura offline con repertorio e preferenze. Repertorio sintetico, non canale remoto reale.
- Restano da eseguire sul candidato le regressioni mirate DB01–DB64, DL01–DL11/IL01–IL08, playlist UI/PWA e dati condivisi, dato il cambiamento di store, loader, main e impostazioni. Non ripetere test di sincronizzazione appena superati. Regressione generale e packaging in I04/I05. Working tree locale da verificare prima delle prove.
- Nessuna accettazione finale I02.6 ancora richiesta; nessun merge, deploy, modifica workflow, migrazione o avvio I02.7. D61 resta vincolo di compatibilità, non implementazione di pacchetti o multiutente.

### Chiusura tecnica I02.6c — 26 dicembre 2026

- Log desktop di Daniele sul candidato 51678bf: DB01–DB64 64/64; DL01–DL11 a 360/768/1280 px 33/33; IL01–IL08 8/8; playlist-ui, playlist-pwa e shared-data-pwa positive alle tre risoluzioni. Working tree iniziale e finale pulito secondo log. Nessuna regressione rilevata nelle suite eseguite. AC02 non ha rieseguito Chromium. Restano validi gli esiti 30/30, SY-IDB e RS01–RS07 sopra registrati. Nessuna nuova prova generale I04 dichiarata.
- Verifica statica D61: confronto main d6cbd442 con branch al checkpoint ce32590 non mostra modifiche a CRD, registro UUID, collections.ts, playlists.ts, preferences.ts o file dati condivisi; SongRef e validatori mantengono collectionId + songId; loader risolve tramite resolveSong sulla raccolta attiva. Compatibilità strutturale preservata, non collaudo di pacchetti futuri. Nessuna implementazione anticipata.
- I02.6 tecnicamente completata nel perimetro sintetico; proposta di accettazione AC00. I02.7 richiede mandato: repertorio reale multiraccolta, prestazioni e contesa, timeout startup 3 s, dispositivi, quota/eviction per quanto riproducibili. URL remoto definitivo, pubblicazione, migrazione, regressione generale e packaging restano separati. #163 aperta; nessun merge o deploy. Modello Instant per raccordo, Medium per I02.7 ordinaria, High per anomalie di integrità, concorrenza o persistenza.

## 17. I02.7 — Collaudo integrato con repertorio reale · 26 dicembre 2026

AC00 accetta tecnicamente I02.6 (candidato 51678bf, checkpoint documentale 28f70e3) e autorizza I02.7; main d6cbd442 invariato. Ratifiche A/B, D50/D51/D61, #163 aperta; nessuna pubblicazione, migrazione o integrazione anticipata. Sequenza I02.7, I03, I04, I05 invariata.

### I02.7a — Inventario e preparazione isolata

- Daniele, desktop Windows, branch ac02/m02-i02-repertorio a 51678bf, working tree pulito prima/dopo: lettura locale integrale dei CRD e verifica UTF-8. Palazzaccio ufficiale: 172 brani/216212 byte; Canti Scout: 23/24692; Canti liturgici: 24/19418; Canti vari: 40/53836. Totale 259 CRD, 314158 byte; nessun UTF-8 invalido o file di altro tipo nelle radici scansionate.
- La radice selezionata della copia Palazzaccio in accordi-repertorio-test risulta vuota (0 corrispondenze, 172 mancanti). Non si presume che la copia sia identica; per il collaudo si usa una nuova copia byte per byte da songs/ ufficiale, senza modificare la directory esistente.
- repertoire-real-prepare.mjs: esecuzione esclusivamente locale; directory temporanea esterna agli archivi, nessun remote Git; quattro raccolte, UUID ufficiali Palazzaccio e registro ritirati preservati, nuovi identificativi solo privati. Cinque snapshot (baseline, aggiunta, modifica/rinomina, spostamento interno, ritiro) tramite un CRD di controllo originale; nessuna modifica a un brano reale. SHA sorgente di commit Git locali privati, non pubblicabili; verifica hash, schema, identità, byte delle copie, riproducibilità a revisione 1 e assenza di modifiche alle sorgenti.
- Misure previste: byte JSON, gzip locale (non ancora HTTP), generazione incluso avvio del processo, cinque validazioni Node per revisione. AC02: syntax check e prova diretta intera su quattro raccolte sintetiche di un brano ciascuna, cinque revisioni 4/5/5/5/4, esito positivo; sorgenti del generatore confrontate con blob Git del checkpoint. Non è un collaudo sul repertorio reale o su Windows.
- Esecuzione reale prevista sul desktop: aggiornamento locale fast-forward del branch, node repertoire-real-prepare.mjs. Conservare il percorso PRIVATE_LOCAL_ROOT e report.json per I02.7b. Non versionare, copiare in OneDrive o caricare i dati temporanei su GitHub. Test browser, trasferimento HTTP, quota/persistenza, contesa, timeout startup, desktop e dispositivi rimangono da eseguire; nessun esito anticipato.

### I02.7a — Esito reale acquisito

- Daniele, desktop Windows, fast-forward a 655180c e working tree finale pulito. `node repertoire-real-prepare.mjs`: 5/5 revisioni positive, 259/260/260/260/259 brani, 87 ID Scout locali, CRD e registro UUID ufficiali invariati, riproducibilità verificata, nessun remote nel repository privato. AC02 ha acquisito i log, non i dati reali.
- Revisione 1: JSON 369011 byte, gzip 116956 byte (riduzione 68,3%); rev. 2–5: JSON 369206/369248/369262/369011, gzip 117051/117065/117074/116956. Generazione 272,4/259,3/249,0/255,4/239,9 ms, media 255,2 ms incluso processo Node. Validazione Node: 25 misure, media 2,55 ms, massimo 5,27 ms. Proiezione lineare 500 brani: circa 712 kB JSON e 226 kB gzip, non misura reale. Non ancora misurato trasferimento HTTP, startup PWA, browser o dispositivi.
- I02.7a superata; preservare la directory temporanea locale indicata da Daniele per i successivi test. Nessun caricamento di repertorio o modifica a prodotti applicativi.

### I02.7b — Candidato collaudo desktop integrato

- `repertoire-real-pwa.test.mjs`: riutilizza le cinque revisioni private, verifica manifest/hash prima del test, build PWA isolata in directory temporanea esterna al repository, dipendenze esistenti via collegamento locale. Server HTTP esclusivamente 127.0.0.1 su porta casuale; risposte gzip reali; nessun servizio, dato condiviso reale, credenziale, sorgente applicativo modificato o configurazione persistente. Profilo Chromium dedicato, rimosso al termine; snapshot sorgente conservati.
- REAL01: trasferimento HTTP effettivo compresso/decodificato, browser Resource Timing, verifica hash, tempo download/validazione/staging/attivazione/lettura startup con IndexedDB reale. REAL02: stima quota e stato persisted (non richiesta di persistenza, non prova fisica di esaurimento/eviction). REAL02b: due connessioni con snapshot reali concorrenti, prevale revisione maggiore. Nessun dato musicale nei risultati.
- REAL03–REAL07: quattro raccolte/worker, aggiornamento durante lettura reale con autoscroll e trasposizione, due finestre, promozione dopo confine sicuro, ratifica A, integrità e interruzione simulate su trasferimento di dimensione reale, rinomina/spostamento/ritiro con riferimenti playlist preservati, rollback/highWater e ratifica B; nessun aggiornamento applicativo implicito. REAL08: chiusura e riavvio browser dal profilo privato con server effettivamente spento, playlist, preferenze e cronologia. REAL09: apertura IndexedDB bloccata simulata, fallback incorporato dopo timeout 3 s (misura comprensiva del render, tolleranza 2,8–6 s); REAL10 tempi navigazione–UI pronta, distinti dal tempo di lettura IndexedDB. Nessun test sintetico precedentemente accettato ripetuto indiscriminatamente.
- AC02: syntax check positivo, blob dei sorgenti applicativi verificati contro checkpoint 655180c, preflight HTTP gzip con quattro CRD sintetici e byte decodificati identici, build Vite isolata positiva. **Runtime Chromium non eseguito**: manca /usr/lib/chromium/chromium, avvio fallito prima del primo test browser; nessun esito REAL01–REAL10 dichiarato positivo. Daniele esegua lo script con CHROMIUM configurato e percorso PRIVATE_LOCAL_ROOT già generato. Nessun nuovo timeout applicativo, dipendenza o modifica workflow.
- Prove fisiche Android/tablet, quota/eviction effettiva non attestata, aggiornamento applicativo separato via service worker e osservazioni Wake Lock/icone AC00 rimangono da affrontare nei perimetri concordati. Da concordare accesso HTTPS locale prima di esporre il repertorio ai dispositivi. I03 e successive invariati; #163 aperta; nessun merge o deploy.

### I02.7b — Misure reali e correzione della verifica worker

- Daniele, desktop Windows, candidato test 2df5ad7, working tree pulito: preflight gzip positivo (116956 byte), build Vite 19 moduli in 482 ms. JS minificato 1038,88 kB / gzip 314,89 kB; avviso dimensione chunk, non bloccante. Fallback incorporato reale; rivalutare packaging/prestazioni I03/I04, nessun intervento anticipato.
- REAL01 positivo per cinque revisioni su Chrome/IndexedDB reali: byte decompressi 369011/369206/369248/369262/369011, payload HTTP gzip 116956/117051/117065/117074/116956, transferSize 117256/117351/117365/117374/117256. Download loopback 8,1/6,1/14,1/6,2/7,3 ms (media 8,36); validazione 6,9/3,0/3,6/3,1/2,6 ms (3,84); staging 15,4/14,0/25,0/19,4/27,1 ms (20,18); attivazione 18,1/32,1/41,6/42,2/37,1 ms (34,22); lettura startup 6,2/11,2/10,7/9,2/8,6 ms (9,18). Tutte le revisioni staged/activated e identità selezionata corretta. Non sono tempi WAN o Android.
- REAL02: quota stimata circa 10,74 GB, uso IndexedDB 73728→466944 byte, persisted=false, nessuna richiesta persistenza; non equivale a quota garantita, esaurimento fisico o eviction. REAL02b positivo: due staging concorrenti, 56 ms, attivazione obsoleta superseded, revisione 3 attiva e highWater=3.
- REAL03 interrotto sull'asserzione Playwright fromServiceWorker() alla seconda navigazione, senza diagnostica su controller/cache o evidenza indipendente di rete; causa non accertata. Non dichiarare una regressione applicativa né un successo worker. REAL04–REAL10 non raggiunti nella prima esecuzione.
- Correzione esclusivamente alla fixture: usare tab iniziale del profilo persistente, attendere sia worker attivato sia disponibilità offline, poi negare deliberatamente al server HTTP la shell index e aprire un nuovo client; richiedere risposta positiva, controller attivo, scope corretto, cache index presente, zero richieste shell al server. Flag Playwright riportato separatamente; fino a tre tentativi espliciti e diagnostica per ciascuno, nessuna accettazione fallback HTTP. REAL08 richiede riavvio profilo offline con server fermo, controllo attivo/cache e flag riportato separatamente. Non modifica worker o timeout applicativo.
- Opzione `--pwa-only` per non ripetere REAL01–REAL02b già positivi sul candidato immutato. AC02: syntax check, preflight gzip e build sintetica anche con opzione positiva; runtime Chromium non eseguito per binario assente. Daniele ripeta solo PWA, mantenendo log delle prove precedenti. Nessuna modifica applicativa, CRD, UUID, main, workflow o distribuzione.

### I02.7b — Collaudo desktop concluso

- Daniele, Windows/Chrome, Node 24.22.3: candidato 895d0a2, working tree pulito. REAL03 e REAL04 positivi già a 58d9003; REAL05 interrotto per aspettativa 3 invece di +3. Corrette sei asserzioni di formato, nessuna modifica applicativa.
- REAL03–REAL10 tutti positivi con --pwa-only; REAL01–REAL02b acquisiti dalla precedente esecuzione 2df5ad7, sorgenti applicativi invariati. Worker verificato al primo tentativo, cache index presente, HTTP 200 da worker, zero richieste shell. Sessione musicale, due finestre, ratifica A, corruzione/interruzione simulate su HTTP reale, spostamento, ritiro, riferimenti orfani, rollback, highWater e ratifica B positivi. Nessun aggiornamento worker implicito.
- REAL08 riavvio effettivo profilo Chrome privato con server spento e rete disabilitata: playlist, preferenze e cronologia positive. REAL09 apertura IDB bloccata simulata: fallback in 3052,6 ms. REAL10 navigazione-catalogo pronto: primo avvio 453,3 ms, worker 170,5 ms, peer 216,3 ms, riavvio offline 237,8 ms. Timeout 3 s adeguato sul desktop.
- Build 259 ms, avviso chunk 1038,88 kB (314,89 kB gzip) non bloccante. AC02 ha acquisito i log, non rieseguito Chromium. Quota stimata non garantita, eviction fisica non verificata. D61 compatibilità strutturale, non implementazione pacchetti.
- I02.7b conclusa tecnicamente sul desktop; I02.7 complessiva non conclusa. Concordare HTTPS privato LAN per Motorola e tablet senza pubblicazione o caricamento Scout. Restano osservazioni AC00 su aggiornamento applicativo e Wake Lock, dispositivi e raccordo finale. #163 aperta; I03/I04/I05 invariati.

### I02.7c — Ambiente LAN HTTPS privato (predisposizione)

- Daniele approva il collaudo HTTPS locale su desktop e due dispositivi Android (Motorola Edge 60 Neo e Samsung Galaxy Tab S9 FE); checkpoint desktop 1a7a31c, working tree pulito, rete Wi-Fi in profilo Windows Public. Nessun indirizzo della rete privata registrato nel repository.
- `repertoire-real-lan.mjs`: riutilizza le cinque revisioni validate e le fixture playlist/preferenze I02.7b. Build A/B esterne al repository, manifest con nome distinto Accordi Test, stessa applicazione e stesso snapshot incorporato; selezione da console locale di revisione del repertorio (rev 1–5) o versione applicativa (app A/B) indipendenti. Hold/release del download limitato a 20 s.
- Ascolto solo su IPv4 privata esplicita, allowlist IP singoli, GET e host esatto, risorse ammesse in memoria, nessuna API di amministrazione o scrittura remota. HTTPS con CA di prova univoca, durata un giorno, SAN IP e verifica TLS; chiave CA e chiave server su disco eliminate dopo firma/caricamento. Trasferire solo il certificato pubblico ai dispositivi tramite collegamento locale e rimuoverlo a fine prova. Chiusura/cleanup normale o dopo due ore. In caso di interruzione anomala verificare la rimozione dei file temporanei.
- Eventuale regola firewall Windows temporanea limitata a Node, interfaccia, profilo corrente, indirizzo locale, porta TCP e IP dei due client; rimozione esplicita a fine prova, nessun cambio profilo o porta router. IP non equivalgono ad autenticazione: utilizzare esclusivamente LAN fidata, non aggirare errori TLS. Nessuna modifica firewall automatica da script.
- AC02: syntax check positivo; variante di sola prova su loopback con quattro raccolte sintetiche, build A/B, verifica TLS con CA e SAN, byte gzip esatti, richiesta di percorsi privati negata, comandi rev/app/status/quit e cleanup positivi. Allowlist LAN, firewall Windows, installazione CA Android, browser fisici, prestazioni e prove funzionali non ancora verificati. Non ripetere REAL01–REAL10 indiscriminatamente. Nessun dato Scout caricato, nuova dipendenza, modifica applicativa, workflow, deploy o merge.

### I02.7c — Esiti fisici e proposta di chiusura · 26–27 dicembre 2026

- Daniele ha eseguito le prove manuali su Motorola Edge 60 Neo e Samsung Galaxy Tab S9 FE, Chrome e successivamente PWA installate. AC02 ha acquisito log server e conferme funzionali, non eseguito direttamente le prove fisiche. Due sessioni HTTPS private; riavvio necessario per scadenza server, nuovo certificato e ripristino revisione remota 4 senza cancellare i dati client. Preflight TLS/gzip positivo, build A/B 434/238 ms nella seconda sessione, JS 1038,89 kB (314,90 kB gzip), warning chunk non bloccante. Nessuna misura temporale strumentale mobile.
- T00 positivo: connessione HTTPS, quattro raccolte, riconnessione dopo riavvio server, nessun download ridondante rev. 4. In prima sessione Motorola rimasto a rev. 1 perché offline; copia locale conservata, recupero diretto a rev. 4 confermato dopo riconnessione. Samsung acquisizione rev. 2 e salto a rev. 4 positivi; spostamento e riferimenti playlist/preferenze confermati su entrambi a rev. 4. Cambio IP e scadenza server sono limiti dell'ambiente, non regressioni accertate.
- T01 parziale: tentativo Motorola non conclusivo (release anticipato); Samsung hold/release con autoscroll non interrotto, ma revisione in uso ancora 4 dopo ritorno in libreria, 5 dopo refresh Chrome. Log conferma trasferimento rev. 5, non istante di staging/attivazione. Causa non accertata; non dichiarare superata l'attivazione differita mobile. REAL04 desktop positivo già acquisito. Verifica obbligatoria I04: dimostrare staging completato mentre lettore aperto, contenuto/trasposizione/autoscroll preservati e promozione al ritorno in libreria senza refresh; diagnosticare e correggere eventuale regressione prima del rilascio.
- T02 5/5 conferme: rev. 5 su entrambi, controllo ritirato dal catalogo, riferimento playlist conservato non selezionabile, altri brani accessibili. T03 7/7: rollback rev. 4, riferimento nuovamente risolto, trasposizione +3 e velocità 40 conservate, rev. 5 già acquisita e non riattivata dopo comando manuale. Log finale: un solo download snapshot 5 per dispositivo nella seconda sessione, anche dopo riconnessioni e aggiornamenti software.
- T04 11/11 conferme in Chrome: riapertura offline, quattro raccolte, rev. 4, playlist, preferenze, lettore/autoscroll e riconnessione positivi. Icona stato corretta in tutte le transizioni T04; precedente segnalazione di stato offline errato nel candidato (produzione corretta secondo Daniele) non riprodotta, monitorare I04. Distinguere queste prove da PWA installata, verificata esplicitamente in T05.
- T05: notifica A→B, build I027-B confermata nelle impostazioni di entrambi, installazione e avvio da icona, chiusura/riapertura in modalità aereo con rev. 4, playlist e preferenze conservate. Lettore/autoscroll e Wake Lock in primo piano confermati nel collaudo; nessuna prova Windows in background. T05bis B→A: notifica ricevuta, icona non cliccabile su entrambe le PWA installate; chiusura/riapertura manuale, build A, rev. 4, dati conservati e icona normale confermati tramite checklist; log coerente con richieste shell A/B e nessun nuovo download repertorio. Riavvio tramite icona non disponibile, miglioramento da valutare AC00/AC03; stato icona dopo download riferito corretto, non riprodotta precedente osservazione di stato in corso persistente.
- T06 7/7 conferme Daniele: server arrestato, regola firewall rimossa, PWA e dati sito di test rimossi, CA temporanee rimosse, DHCP Motorola ripristinato, applicazione ufficiale preservata. Archivio privato temporaneo da conservare fino ad accettazione AC00; nessun dato musicale privato o indirizzo LAN pubblicato.
- Daniele approva proposta A: accettazione tecnica I02.7 con riserva T01, verifica obbligatoria in I04 prima del rilascio, senza ulteriore sessione dedicata ora; autorizza consolidamento documentale e raccordo AC00. Accettazione formale I02 da AC00 ancora pendente. Quota/eviction fisiche non dimostrate, prestazioni canale definitivo da verificare I05/I06. D50/D51/D61 e ratifiche A/B preservate; nessuna modifica applicativa, nuova dipendenza, migrazione, workflow, merge o deploy. #163 resta aperta fino a ripristino effettivo e collaudo. Sequenza I03 packaging/licenze, I04 regressione/riserva T01, I05 distribuzione, I06 collaudo, I07 dismissione, I08 accettazione invariata. Instant per raccordo; Medium per I03 e diagnosi T01, High solo per criticità di integrità/concorrenza/persistenza.

### Accettazione formale AC00 · 27 dicembre 2026

AC00 accetta I02.0–I02.7 al checkpoint eb1fa334a2b89c096df9f7f8daa84bb1e8ccc1e8, candidato applicativo 51678bf3160aab5bee15232cc0e9f27d04ba0cef. T01 rimane riserva obbligatoria di I04 prima del rilascio, secondo il criterio già documentato. Non ripetere I02.7 in I03. Issue #163 aperta; D50/D51/D61, ratifiche A/B e sequenza M02 preservate.

### I04 — Riqualificazione T01: strumentazione di collaudo · 27 dicembre 2026

- AC00 dispone la verifica obbligatoria sul dispositivo reale; Daniele autorizza gli strumenti diagnostici e la preparazione D56 dopo T01. Baseline I03: 9640cd1bd632f514b877afe0c83bf1d49d093ead; candidato applicativo I03: 7cfaf6ccaba74148072d97f7964a5ba70037483b.
- `repertoire-real-lan.mjs --i04-observer` aggiunge esclusivamente alla build temporanea privata il pannello `repertoire-i04-observer.js`: lettura IndexedDB in transazione readonly, verifica dimensione/SHA del pending rispetto a highWater, identità pagina volatile, brano, trasposizione, velocità, autoscroll, posizione e hash testo. Non modifica l'applicazione ufficiale né i dati; nessun upload di repertorio o modifica di rete. Il test richiede un'origine HTTPS di collaudo separata e una nuova CA temporanea.
- Criterio: rev. 1 attiva, rev. 2 trattenuta dal server, release mentre il lettore è visibile e autoscroll attivo; attendere `STAGING LETTORE OK p=2` e `P=2✓` prima di tornare in libreria. Verificare brano/trasposizione/velocità/autoscroll conservati, pagina invariata, A=2 Prev=1 P assente HW=2 al primo ritorno sicuro, nuovo controllo disponibile senza refresh. Osservare cronologia/riferimenti e comportamento fra finestre dello stesso profilo; distinguere da due dispositivi con storage indipendente. In caso di anomalia acquisire stato UI e IDB prima di qualsiasi refresh.
- Verifiche dirette: quattro test VM sintetici della diagnostica passati (`node --test repertoire-i04-observer.test.mjs`), controllo sintassi e preflight isolato TLS/gzip con fixture sintetiche passati. Nessun test Chromium o mobile reale eseguito da AC02 per questo blocco. T01 ancora aperta; PK13 e regressione integrata da eseguire. Nessuna modifica applicativa, workflow, merge, pubblicazione o nuova dipendenza.

### I04.2 — Checkpoint di sospensione · 27 dicembre 2026

- Daniele conferma fast-forward a `11902cefd2001c48b2de0c2ae26ef974fd5d4877`, working tree pulito, quattro test VM della sonda positivi anche su Windows (4/4, 180,24 ms complessivi). Archivio privato I02.7 ancora disponibile (report.json presente); non rigenerare salvo necessità. Interfaccia Wi-Fi, profilo Public, indirizzi dei tre dispositivi confermati localmente e non registrati nel repository.
- Collaudo fisico rinviato alla prossima sessione su disposizione di Daniele. Nessuna nuova apertura firewall, avvio server o installazione CA in questa fase. Alla ripresa: verificare allineamento e working tree, avviare server con `--i04-observer`, regola temporanea limitata ai client e certificato nuovo; iniziare dal Samsung, poi Motorola e verifica fra finestre della stessa origine. Attendere evidenza di pending validata durante lettura prima del ritorno in libreria, come sopra. Conservare log e stato prima di eventuale refresh; cleanup a fine sessione.
- T01 resta bloccante per pubblicazione; D56 e strumenti PK13 autorizzati ma non ancora integrati in questo checkpoint. Nessuna modifica applicativa, merge su main, deploy, workflow o pubblicazione di dati. I04 non accettata. Instant per coordinamento manuale, Medium per sviluppo e High solo per criticità sostanziali.

### I04.2 — Esito T01 su dispositivi reali · 27 dicembre 2026

- Candidato `c0922d20472d4e456780e20e5854917bf2774ba8`: correzione separatore ASI della sonda (7b3d1dc) e regressione VM sulla concatenazione (c0922d2), 4/4 positivi su desktop Windows. Primo tentativo notebook: sonda inclusa ma non eseguita per concatenazione dopo prepare(); difetto della sola strumentazione, corretto. Ripresa desktop con repertorio originale 259 brani, preflight HTTPS positivo.
- Samsung: evidenze fotografiche pagina 05d34ee1, baseline A=1 Prev assente P assente HW=1; lettura A=1 P=2 validato HW=2, witness 2f2783ea, brano b89b5f3e, T=+4 V=30 PLAY delta35, hash testo 7b17c01f; ritorno libreria stessa pagina A=2 Prev=1 P assente HW=2, parametri/hash invariati. Daniele conferma continuità e controllo accessibile.
- Motorola: pagina 9ff3463f, stessa baseline e transizione, witness 2f2783ea, brano b89b5f3e, T=+5 V=62 PLAY delta67, hash aed2d642; ritorno libreria stessa pagina A=2 Prev=1 P assente HW=2, parametri/hash invariati. Daniele conferma nessuna interruzione, controllo letto e contesto ricerca conservato.
- Samsung due schede stessa origine: aggiornamento rev.3 dalla seconda scheda, conservazione lettore e convergenza senza refresh confermate da Daniele; fotografia finale scheda originale 05d34ee1 LIBRERIA A=3 Prev=2 P assente HW=3. La sonda legge lo storage condiviso, non la revisione in memoria di ciascuna scheda; convergenza funzionale riferita dall'utente. Prove fisiche via Chrome, non PWA installata. T01 tecnicamente positiva; accettazione AC00 da acquisire. Cleanup ambiente temporaneo ancora da confermare.
- Richiesta futura di Daniele: ripristinare ultima playlist utilizzata dopo refresh anziché quella predefinita; da sottoporre ad AC00, fuori perimetro I04. Nessuna modifica applicativa. D56, PK13 e regressione generale ancora pendenti; nessun merge main o pubblicazione.

## I05.2a — Preparazione pubblicazione repertorio · 27 dicembre 2026

- AC00 ha accettato I04 e chiuso T01; Daniele autorizza I05 secondo il piano I05.1, senza merge, attivazione del canale dati, deploy o modifiche ai permessi. Main verificato `dacc18783c6c339c4ac8e77688fad78c7ac1ad6b`, branch AC02 `358c91a9987486c0e93048dec1e0d57eefe5e00a`: main avanti di due commit (nuovo CRD e registro), da riconciliare prima dell'integrazione con autorizzazione. Proposta approvata: branch tecnico `repertoire-data` (non creato), Raw per il repertorio, Pages per l'unico pacchetto ufficiale; CI separata D45.
- `repertoire-publish.mjs`: preparazione locale senza push/commit, con SHA sorgente esplicito, byte di ogni file confrontati con blob Git, rifiuto file non tracciati/ignorati, link o raccolte non autorizzate. La registrazione UUID produce soltanto un file candidato esterno al checkout, preservando il prefisso del registro; la pipeline futura dovrà verificare nuovamente main prima di applicarlo/committarlo, senza modifica CRD. Generazione readOnly riusa build-repertoire.mjs I02, validatore e schema 1; stage esterno nuovo contenente manifest e snapshot; controllo storia del branch dati (nomi, quantità, manifest/snapshot corrente e SHA), nuova revisione monotona, nessun output se le raccolte sono identiche; rollback esplicito da SHA storico antenato di main con nuova revisione. Nel caso no-op, il manifest effettivo conserva il proprio SHA sorgente precedente, non quello del nuovo checkout.
- CLI: `node repertoire-publish.mjs registry SOURCE SOURCE_SHA OUTPUT`; `node repertoire-publish.mjs prepare SOURCE SOURCE_SHA MAIN_SHA DATA DATA_SHA OUTPUT`; `rollback` usa lo stesso contratto con storico obbligatorio. Bootstrap con DATA e DATA_SHA entrambi `-`, solo quando l'assenza del branch sia stata verificata. SOURCE e DATA sono checkout Git isolati, puliti e byte-identici ai commit; OUTPUT è esterno e non esistente. MAIN_SHA è lo SHA selezionato dal chiamante: controllo fresco del remoto e push non forzati restano responsabilità della pipeline I05.2b. Lo stage non costituisce una pubblicazione; non usare un'uscita parziale dopo un errore.
- Test diretti AC02: Node 24.24.0, Git locale, fixture esclusivamente sintetiche, `node --test repertoire-publish.test.mjs` 13/13 positivi (PUB01–PUB13: bootstrap riproducibile, registrazione, identico/no-op, modifica, rollback e SHA obsoleto, file non tracciati/ignorati, dirty/SHA errato, raccolta estranea, corruzione/storico incompleto, destinazioni non valide, gara fra due commit su bare Git locale senza force, rinomina/ritiro, ancestry). La prova PUB11 esercita Git reale con una coppia manifest/snapshot nello stesso commit, non il workflow remoto ancora non implementato. Nessuna prova sulla distribuzione Raw effettiva, credenziali/permessi, runner GitHub, né sui dispositivi. Nessun dato Scout o CRD reale utilizzato.
- Cleanup I04: Daniele conferma arresto server LAN, rimozione regola firewall, CA e dati dei siti test (PWA ufficiale preservata). Windows: worktree list mostra il solo checkout principale, dry-run prune elenca i tre residui PK13; retry ancora bloccato su logs, causa non dimostrata (possibile OneDrive). Interrompere le rimozioni ripetute; verifica directory .m04-9XVqNS ancora pendente. Non bloccante secondo AC00, nessuna nuova regressione.
- Prossimo blocco: I05.2b pipeline di registrazione e pubblicazione dati, controllo remoto e serializzazione; poi I05.3–I05.7. Nessun workflow modificato in questo checkpoint, nessuna creazione branch dati, pubblicazione o merge. Issue #137/#163 aperte.

## I05.2b — Pipeline candidata indipendente · 27 dicembre 2026

- `repertoire-pipeline.mjs`: seleziona main e branch dati da origin, fetch e checkout isolati a SHA esatto; rifiuta codice generatore divergente dall'app SHA della run. Riusa la preparazione I05.2a. In caso di nuovo UUID crea il commit del solo registro su detached HEAD; costruisce il commit dati tramite indice Git temporaneo, ammettendo esclusivamente manifest e nuovo snapshot immutabile. Push esplicito, non forzato e atomico sullo stesso origin: se necessario entrambi i ref main e repertoire-data nello stesso push --atomic, altrimenti solo dati. In caso di rifiuto non si passa a push separati; rileggere ref dopo push e segnalare stato incerto/avanzato. GitHub supporto concreto, protezioni e permessi effettivi da verificare prima di I06 (nessuna prova di scrittura remota reale). CLI senza --write non pubblica: produce oggetti Git locali e rimuove i soli worktree temporanei; bootstrap richiede operazione esplicita e branch assente; rollback richiede SHA storico antenato di main e branch presente.
- Concorrenza: rilettura ref prima di push; sync ordinario ritenta fino a tre preparazioni complete solo se rileva un avanzamento pre-push, senza retry cieco dopo errore di trasporto/push. Nessun force push. Commit dati registra operation e SHA main osservato; dopo rollback remoto un evento automatico già coperto da quel main non ripubblica subito lo stato corrente; successivo evento archivio nuovo o sync manuale esplicito riabilita aggiornamento. Il watermark è metadato del commit tecnico, non modifica a schema 1, highWater o ratifiche A/B. Una modifica main successiva al controllo e priva di registrazione UUID non è bloccata transazionalmente dal push del solo branch dati: snapshot resta ancorato al commit sorgente valido, trigger successivo o dispatch riconcilia. Assenza di altre scritture/force sul branch tecnico è prerequisito operativo. Coda GitHub standard può sostituire run pending; ogni sync legge il main corrente, un rollback annullato va ripianificato esplicitamente.
- Nuovo candidato `.github/workflows/repertoire.yml`: push main songs/** e song-ids.json, dispatch sync/bootstrap/rollback con publish=false di default; gate `vars.ACCORDI_REPERTOIRE_ENABLED == 'true'` per qualsiasi job di scrittura e push automatico. Variabile proposta per attivazione successiva, NON creata né impostata. Repo/main esatti, group repertoire-data cancel-in-progress false; verify read-only con fixture, publish dipende da verify, solo contents:write; action già adottate fissate per SHA, Node 24, nessuna installazione npm/Vite, nessun job Pages. Dispatch senza publish esegue soltanto le verifiche sintetiche, non simula l'origine reale. Non modificati pages.yml, preview.yml, test-pr.yml. In I06 coordinare gate con sospensione controllata dei workflow legacy prima di attivare il canale; nessuna attivazione/creazione branch autorizzata ora.
- Test diretti AC02: `node --test repertoire-publish.test.mjs repertoire-pipeline.test.mjs` 23/23, Node 24.24.0 Git 2.56.1, bare Git remoto esclusivamente locale, dati sintetici. PIPE01–10: bootstrap dry-run e autorizzazione esplicita, no-op, registrazione e pubblicazione atomica (due ref), hook POSIX rifiuta dati e lascia intatto anche main, avanzamento main e dati con retry/no-op, rollback storico, codice app obsoleto/malformed dispatch, limite retry, evento automatico precedente al rollback ignorato e successivo push archivio applicato. PIPE04 richiede runner POSIX; su Windows è saltato esplicitamente. Verificata sintassi JS, YAML con parser locale già disponibile e invariant statiche trigger/gate/permessi/needs/action pin; nessun runner GitHub, nessuna azione su main o dati remoti. Verifica funzionale della pipeline reale, quote/costi e propagazione restano I05/I06. T01 non ripetuta; #137/#163 aperte.
