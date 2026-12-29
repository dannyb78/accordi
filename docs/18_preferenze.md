# v0.7 · Preferenze condivise per brano (RF12 e RF23)

## v0.8.1 · D58

Il contratto ratificato in #177 sostituisce gli intervalli e i valori iniziali storici riportati sotto. Documento v1 invariato. Velocità persistita intera 1–90 px/s. La UI sceglie 1–60 su due tratti lineari, 1–10 nella prima metà e 10–60 nella seconda. Le frecce variano di un px/s. Un valore 61–90 rimane attivo e visibile sul pulsante numerico con cursore a fondo scala fino alla modifica esplicita, anche salvando la sola tonalità.

Campo assente significa 15 px/s ereditati. Un valore esplicito di 15 rimane memorizzato. Il pulsante numerico ripristina la velocità ereditata, il numero di semitoni azzera la trasposizione, Originali ripristina entrambi. Salva per tutti persiste la bozza e rimuove la voce se entrambi i campi sono assenti. Restano D21–D24, controllo SHA, conflitti, ultimo documento valido e copia offline.

**Vincolo di distribuzione.** Il validatore v0.8.0 respinge l'intero documento con una sola velocità 1–4. Prima di scrivere nel relativo intervallo aggiornare e verificare tutte le installazioni, incluse le PWA normalmente offline. Una vecchia copia può restare utilizzabile ma non acquisire nuovi aggiornamenti condivisi. Nessuna migrazione automatica dei dati.

## v0.8.2 · Default locale della velocità

B02 anticipa esclusivamente questo aspetto di D60. In Impostazioni il cursore D58 salva un intero 1–60 nella memoria locale del dispositivo (chiave `chords-viewer:default-speed`). Default iniziale 15 px/s, utilizzato anche in caso di valore invalido o memoria inaccessibile. Il valore viene acquisito all'apertura del brano, con priorità alla velocità condivisa esplicita. Un valore esplicito uguale al default locale resta esplicito. I valori 61–90 restano validi nel documento v1 e vengono preservati come in D58.

Il reset della velocità e Originali ripristinano l'ereditarietà. Il salvataggio esplicito di un reset rimuove il campo velocità e mantiene l'eventuale trasposizione; se entrambi sono assenti rimuove la voce. La modifica del default non scrive preferenze condivise e non richiede accesso amministrativo; resta disponibile offline. Dispositivi diversi possono avere default diversi. Nessuna modifica allo schema o ai contratti D21–D24. Ritardo configurabile e font predefinito restano fuori perimetro.

> **I07 (28 dicembre 2026):** le istruzioni e le evidenze relative a HTML autonomo, Demo/Preview sono storiche. Per i comandi operativi e le prove correnti vale [I07](22_dismissione_legacy.md#html-autonomo) e il [README](../README.md).

D22 approvata da Daniele il 23 dicembre 2026. RF12 [#22](https://github.com/dannyb78/accordi/issues/22), alta: tonalità condivisa sincronizzata fra dispositivi. RF23 [#67](https://github.com/dannyb78/accordi/issues/67), bassa non bloccante: velocità autoscroll e comando Salva esplicito, senza prompt all'uscita. Lettura pubblica, scrittura solo amministratore D21; modifiche ospite temporanee. Nessuna modifica CRD. Login, ruoli e preferenze individuali rinviati.

## M01 · AC02

Verificare riuso dell'architettura playlist: documento JSON pubblico separato (preferences.json candidato), riferimento composto collectionId/songId, revisione SHA, validazione, trasporto con allowlist fissa, sessione PAT in memoria massimo 8 ore, nessun ampliamento permessi. Definire offset in semitoni, velocità, valori assenti/reset, effetti di modifiche alla sorgente, riferimenti obsoleti, conflitti, errori, perdita risposta e assenza di scritture automatiche. Definire snapshot coerente con catalogo e playlist, lettura offline, aggiornamento della sessione dopo salvataggio confermato e propagazione agli altri dispositivi dopo build/aggiornamento PWA. Proporre estensione trigger dati senza attivarla. Nessun dato personale o credenziale nel JSON. Predisporre separazione concettuale fra valori originali, condivisi, futuri individuali e temporanei senza implementare login o multiutenza. Prove sintetiche; nessun deploy, PAT reale, scrittura reale o modifica workflow senza consenso specifico. Presentare contratto e criteri ad AC00.

## M02 · AC01

Dopo accettazione M01, definire schema, validazione condivisa, documento iniziale vuoto, fixture sintetiche e contratto AC03/AC02. Preservare CRD, UUID e playlist.

## M03 · AC03

Integrare nel lettore ripristino delle preferenze e salvataggio esplicito secondo M01/M02. RF23: velocità ripristinata senza avvio scorrimento; comando Salva abilitato solo per differenze. L'uscita e la navigazione non richiedono conferme e non salvano automaticamente: le modifiche non salvate sono temporanee; alla successiva apertura si ripristinano i valori condivisi. Errori di salvataggio mantengono la bozza finché si resta sulla pagina corrente. Preservare comandi lettore e navigazione, permessi e gestione multiraccolta. Se RF23 risulta più complessa, completare prima RF12.

## M04 · AC02 e AC00

Regressioni 360/768/1280, omonimi, ripetizioni, ritiri e rinomine; due dispositivi, conflitti, errori, offline, logout e isolamento credenziali e integrità dati/cache. Prove sintetiche prima; collaudo reale e nuovo deploy soltanto previa autorizzazione. Preservare Preview v0.6b, D18, automazione di brani e playlist, registri e CRD. AC00 accetta #22 al termine; #67 separata finché non soddisfatta.

## Contratto M01 proposto ad AC00 · base 4eeef4c

D22 prevale sulla nota storica di riservatezza in 17_playlist. Un solo documento e una sola operazione per i due valori. RF12 resta consegnabile da sola se la UI di RF23 richiede più lavoro. Nessuna attivazione in M01.

### AC01 · dati e risoluzione (deliberazione AC00 vincolante)

Accettati un solo `preferences.json` versione 1 e la lettura pubblica; documento vuoto `{"version":1,"preferences":[]}`. Una voce per coppia `collectionId + songId`, univoca, senza dati personali, credenziali, chiavi extra o conversioni implicite. Proprietà musicali opzionali: `transpose` intero da −12 a +12, `scrollPxPerSecond` da 5 a 90. Valori originali: 0 e 28. M02 definirà gli estremi e la rappresentazione definitiva attraverso test, senza aggiungere dipendenze.

**Decisione AC00:** non conservare `sourceSha256` nel documento v1 e non sospendere le preferenze quando cambiano i byte del CRD. Le correzioni frequenti di testo non devono richiedere riconferma. Il riferimento composto e l'UUID sono l'identità autorevole: rinomina a UUID invariato conserva la preferenza; modifica del contenuto con UUID invariato la conserva; ritiro la rende inattiva senza cancellarla; brano omonimo con nuovo ID non eredita preferenze. Un cambiamento musicale che rende inadeguata la preferenza si corregge manualmente. Eventuali avvisi diagnostici su cambiamenti strutturali sono evoluzione separata, non bloccante.

Assenza del valore significa originale. Ripristino del singolo campo conserva l'altro; ripristino di entrambi elimina la voce. Le modifiche a una coppia non alterano le altre, comprese quelle obsolete. Esporre funzioni pure per validazione, risoluzione, copia aggiornata, reset e rilevazione delle differenze. Mai modificare CRD, playlist o registro UUID.

### AC03 · lettore

Per ciascun campo prevale la modifica temporanea, poi in futuro l'individuale, poi la condivisa valida, infine l'originale. Nessun livello individuale implementato. A ogni apertura da catalogo o playlist, anche ripetuta, fermare lo scorrimento, azzerare lo stato precedente, risolvere la coppia e renderizzare dall'originale una volta. La velocità non avvia lo scorrimento. Ospite informato della temporaneità, senza Salva, prompt o invio. Nessuna promozione automatica delle sue modifiche al login.

Conservare in memoria base e bozza del brano corrente. Salva amministrativo solo per differenze effettive rispetto alla base, incluse rimozioni. Ripristina originale modifica la bozza; tornare alla base annulla le differenze. Indicare che il salvataggio vale per tutti. Il reset del singolo campo conserva l'altro valido.

**Decisione AC00:** Salva è un comando esplicito indipendente dalla navigazione. Non mostrare Salva / Non salvare / Annulla all'uscita, con Indietro, al cambio raccolta o ai comandi della playlist. In presenza di modifiche non salvate, uscire scarta la bozza temporanea senza scrittura. Il valore condiviso rimane invariato fino a un salvataggio remoto confermato. Nessun salvataggio automatico; al ritorno sul brano si applica lo snapshot condiviso corrente. Durante un salvataggio già iniziato mantenere controlli coerenti e non dichiarare successo finché non è verificato. L'errore lascia la bozza finché si resta nella stessa sessione di lettura. Non è richiesto un dialogo alla chiusura forzata.

### AC02 · integrazione D21 e distribuzione

Riusare identità proprietario, sessione volatile di massimo 8 ore e trasporto Contents di D21. Selettore interno chiuso sui due file playlists.json e preferences.json di dannyb78/accordi su main, senza percorsi forniti dal chiamante esterno. Validatori, basi e SHA separati. Nessun nuovo permesso. PAT e risposte autenticate esclusi da worker, cache, storage, log e artefatti. Lettura pubblica da snapshot anche in HTML offline. Scrittura solo nel contesto online autorizzato D21.

1. Prima di modificare la base amministrativa acquisire con GET autenticata documento validato e SHA del blob. Se la versione dati o il riferimento del brano non corrispondono alla copia mostrata, evidenziare lo scarto e richiedere confronto prima di applicare la bozza; non confrontare i byte CRD per invalidare automaticamente le preferenze. Mai usare lo SHA della playlist o del commit dati. File mancante o invalido blocca l'invio, nessuna inizializzazione automatica.
2. Alla conferma esplicita rileggere, confrontare con lo SHA iniziale, validare l'intera copia e inviare un solo PUT condizionato allo stesso SHA. Se mutato anche per altro brano, oppure 409/422, fermarsi, distinguere conflitto da errore di validazione, confrontare e riapplicare manualmente su base aggiornata. Nessuna fusione, coda o retry automatico.
3. Verificare percorso, nuovo SHA e commit come D21. Se la risposta è persa, riconciliare via GET nella sessione valida. Solo documento atteso confermato permette di proseguire, altrimenti conservare la bozza e richiedere verifica esplicita. Offline, permessi insufficienti o errore mantengono la lettura. Logout o scadenza interrompono le richieste, invalidano risposte tardive e lasciano la bozza in pagina. Un PUT già ricevuto può aver avuto effetto. Dopo nuovo accesso verificare prima di reinviare.
4. Dopo conferma aggiornare base e valori musicali in memoria per le riaperture nella pagina, disabilitare Salva. Distinguere salvato su GitHub da distribuito. Ricarica prima della pubblicazione può mostrare lo snapshot precedente. Gli altri dispositivi ricevono i dati dopo build e applicazione dell'aggiornamento PWA.
5. Solo dopo consenso proporre aggiunta di preferences.json ai paths del workflow esistente e nuova revisione applicativa fissata compatibile. Preservare trigger CRD/UUID/playlist, registrazione AC01, permessi, D18 e serializzazione. Generare catalogo, playlist e preferenze dallo stesso commit dati, includere nello snapshot e nel pacchetto sorgenti. Validare prima della pubblicazione. Versione nuova incompleta o invalida non sostituisce la precedente. Attivazione coerente a lettura conclusa e bozza risolta. Rollback dell'intero insieme compatibile, senza riscrivere main. Per revisioni anteriori al file usare la build storica compatibile. Nessun trigger attivato qui.

### Criteri e verifiche da eseguire

- M02 AC01. Fixture vuota, estremi e fuori intervallo, duplicati, tipi errati, campo singolo, reset parziale e totale, isolamento tra raccolte, omonimi, rinomina, ritiro e modifica byte senza invalidazione a UUID invariato. Verificare che un aggiornamento non alteri altre coppie o playlist.
- M03 AC03. Web e HTML a 360/768/1280 px. Aperture A/B/A e ripetizioni senza accumulo o avvio scroll, ospite senza PUT, amministratore con Salva disabilitato dopo successo o ritorno alla base. Per #67 verificare Salva esplicito e uscita senza prompt né PUT, anche con Indietro, cambio raccolta, playlist, errori e doppio clic.
- M04 AC02. Estendere fixture HTTPS playlist con worker attivo e API simulate. Due editor con stessa base, conflitto e bozza integra, perdita prima/dopo commit, scadenza e logout durante PUT, zero retry e zero segreti persistenti. Verificare SHA indipendenti, aggiornamento in lettura, build guasta, offline e rollback A/B/A, ricostruzione e regressioni playlist, D18, CRD e UUID.
- Solo con consenso specifico, collaudo reale #22. Salvare −2 sul dispositivo A, riaprire, verificare su B dopo pubblicazione anche offline, rimuovere e verificare ritorno a 0 su entrambi. Per #67 aggiungere 35 px/s e reset a 28 senza avvio. Accettazioni separate AC00.

M01 è documentale. Le verifiche sopra sono criteri futuri, non risultati applicativi.

## Accettazione AC00 · 23 dicembre 2026

M01 accettata con modifiche e PR #84 integrata. Decisioni vincolanti: RF12 e RF23 nello stesso modello (RF23 bassa non bloccante), nessuna impronta obbligatoria sul contenuto CRD e nessuna sospensione per modifica testuale; Salva esplicito separato dall'uscita, senza prompt; temporaneità delle modifiche non salvate. M02 AC01 definisce schema, modulo dati, fixture e contratto senza anticipare UI, API reali o pubblicazione. Le specifiche di questa sezione prevalgono sulle proposte storiche M01 incompatibili. Menu uniforme e icona Wake Lock sono stati valutati e registrati nella review UI AC00 #136 (D37).

## M02 · Contratto dati v1

[Documento pubblico iniziale](../preferences.json) vuoto, [schema JSON](../preferences.schema.json) Draft 2020-12 e [modulo puro](../preferences.ts). Esempio sintetico

```json
{"version":1,"preferences":[
  {"collectionId":"A","songId":"uno","transpose":-2,"scrollPxPerSecond":35},
  {"collectionId":"B","songId":"uno","transpose":3}
]}
```

Campi chiusi. Come nelle playlist, ID opachi da 1 a 128 caratteri Unicode senza spazi, confrontati esattamente. Almeno un valore per voce. Interi inclusivi −12…12 e 5…90 px/s, con passo unitario come nel lettore. In aggiunta allo schema, readPreferences e serializePreferences impongono unicità della coppia e massimo 512 KiB UTF-8 per documento, come limite operativo delle playlist. Nessuna conversione di stringhe o correzione silenziosa. File mancante o invalido blocca l'aggiornamento. Conservare l'ultima copia valida.

### Consegna ad AC03

```ts
const data = readPreferences(snapshotText)
const base = resolvePreferences(data, ref, r => resolveSong(installedCollections, r))
if (base) {
  const draft = { ...base }
  // Dopo i comandi locali confrontare hasPreferenceChanges(base, draft).
}
```

- Usare solo documenti validati. Passare sempre il risolutore del catalogo installato. Una coppia indisponibile restituisce undefined e rimane nel file. Un brano disponibile senza preferenza riceve originals (0, 28). Risolvere a ogni apertura, comprese le ripetizioni. Nessun confronto con titolo, percorso, testo o impronta.
- updatePreference(data, ref, patch) restituisce una nuova copia senza mutare l’ingresso. Inviare uno o entrambi i campi. Un campo omesso conserva il valore. resetPreference(data, ref, 'transpose') o 'scrollPxPerSecond' ripristina il singolo valore. Omettendo il terzo argomento si azzerano entrambi. Valori originali espliciti sono leggibili. In aggiornamento gli originali vengono omessi nella sola coppia modificata e la voce scompare se entrambi tornano originali.
- Aggiornare solo la coppia disponibile verificata dal lettore. Conservare la bozza separata dalla base. Il reset del lettore modifica solo la bozza. Confermare i dati in memoria soltanto dopo esito positivo. Salva esplicito D21 per differenze effettive, nessuna richiesta all’uscita, nessun avvio automatico.

### Consegna ad AC02

preferencesTarget fissa repository, branch e percorso. Per GET riuscita usare readPreferencesRevision(testo, shaBlob), che restituisce document e sha. Tenere separati catalogo, playlist e preferenze. Dopo confronto con la base mostrata e rilettura validata, preparePreferencesUpdate(copia, shaIniziale, shaRiletto) produce solo il corpo PUT UTF-8/base64 con SHA iniziale. Il chiamante verifica provenienza degli SHA e destinazione, autorizzazione, conflitti, risposta e riconciliazione secondo M01. Il modulo non effettua I/O. Una modifica concorrente anche a un’altra voce blocca il salvataggio. Nessun retry automatico. Gli snapshot offline non hanno una revisione amministrativa.

### Esito AC01

Base 563331c, Node 24.24.0. npm run test:preferences e npm run test:playlists superati (5 + 4 gruppi sintetici, TypeScript strict). Schema e documento vuoto validati. Test di lettura locale, estremi, duplicati, reset, differenze, D23, ripetizioni, collisioni multiraccolta, Unicode, SHA e conflitto. Nessuna modifica a sorgenti musicali, registri o playlist. Restano M03 e M04 per integrazione, trasporto, build, prove PWA e dispositivi. Nessun rilascio.

## M03 · AC03 · Lettore e collaudo sintetico

Su b7b2d62, implementazione e36681b. A ogni apertura il lettore ferma lo scorrimento e risolve nuovamente la coppia nella copia valida. Il numero dei semitoni riporta a zero, quello accanto alla velocità riporta a 28 px/s. Originali ripristina entrambi nella bozza amministrativa. Il visitatore può cambiare entrambi i valori e ripristinarli separatamente. La navigazione scarta le modifiche locali senza conferma, anche fra occorrenze della stessa playlist.

Salva per tutti è disponibile solo nella sessione D21 per una differenza effettiva. Applica entrambi i valori in una sola operazione. Il cambio di brano durante un invio esplicito non trasferisce la bozza. Eventuali modifiche successive restano locali. La copia confermata aggiorna la sessione. In caso di conflitto annotare i valori prima di uscire, rifare l'accesso, confrontare con la nuova base e riapplicare manualmente. Nessuna fusione o ripetizione automatica.

### Procedura locale

Con Node 24 e CHROMIUM impostato eseguire npm ci, npm test e poi node playlist-ui.test.mjs. Aprire dist/preferences/dist/ChordsViewer.html. La fixture usa solo dati sintetici e salvataggi in memoria. Non inserire token. Ricaricando si torna allo snapshot.

1. In Mare aprire Prima luce (−2, 35). Modificare entrambi i valori, uscire e riaprire. Si ritrovano −2 e 35, con scorrimento fermo.
2. Nella playlist Tra mare e montagna passare da 1 a 3 a 4. La voce 2 non è disponibile. La 3 è l’omonimo di Montagna (+3, 28). La 4 ripete la prima. Provare anche Studio 01 (0, 90) e Studio 02 (0, 28) in Mare.
3. Impostazioni → Simula accesso. Modificare e salvare. Verificare che il pulsante si disabiliti e che la riapertura mantenga i valori. Provare reset singoli e Originali, quindi salvare. Logout rimuove il comando di scrittura.

### Contratto per AC02 M04

- vite.config.mjs incorpora PREFERENCE_SNAPSHOT come testo validato con il modulo AC01. L’HTML ordinario è in sola lettura per i dati condivisi. La copia sintetica attiva PLAYLIST_SIMULATION. Il test web usa una copia temporanea su origine HTTPS fittizia intercettata, con PREFERENCE_SNAPSHOT, PLAYLIST_SNAPSHOT e PLAYLIST_ADMIN. Nessuna abilitazione della Preview v0.6b.
- playlist-store.ts condivide identità, sessione volatile, errori e trasporto. I due adattatori hanno destinazioni costanti e revisioni indipendenti. playlist-ui.ts carica la base amministrativa e serializza gli invii. saveMusic usa updatePreference sulla copia e preparePreferencesUpdate dopo rilettura. Lo snapshot da solo non autorizza PUT. L’esito incerto viene confrontato con una rilettura, senza reinvio.
- AC02 verifichi le preferenze insieme al worker attivo, due editor, logout/scadenza durante PUT, risposta persa, documento invalido, isolamento cache e aggiornamento/rollback dell’intera revisione. Aggiungere lo snapshot alla pipeline di distribuzione soltanto previa decisione separata. Il test PWA con worker e concorrenza esistente riguarda le playlist. I test delle scritture preferenze usano API simulate senza worker, con verifica offline PWA separata.
- Superati npm test (15 gruppi dati e regressioni lettore), npm run test:web, node multi-web.test.mjs, node playlist-ui.test.mjs e node playlist-pwa.test.mjs. Chromium a 360/768/1280 px. Inclusi estremi, doppio clic, rete assente, 422, conflitto per altra voce, navigazione durante invio e perdita della risposta dopo commit simulato. Una prima esecuzione concorrente aveva condiviso la directory multiraccolta, ora separata. Una prima prova di rollback playlist a 768 px è andata in timeout, la ripetizione completa ha superato le tre larghezze. Ricostruzione locale della demo dallo ZIP identica. Nessuna prova fisica o scrittura applicativa reale. Attesi collaudo Daniele e valutazione AC00.

### Esito del collaudo locale M03 · 23 dicembre 2026

Daniele ha comunicato il superamento dei test su ChordsViewer-0.7-M03.html, consegnato con la [PR #89](https://github.com/dannyb78/accordi/pull/89), merge 4017de7. Il collaudo riguarda la build sintetica con salvataggio in memoria. Dispositivo, misure fisiche e comportamento nativo del Wake Lock non sono stati dettagliati. La Preview rimane alla v0.6b.

AC03 sottopone M03 ad AC00 e propone il passaggio ad AC02 per M04 secondo il contratto sopra. Verificare anche la ripetibilità del rollback a 768 px. Lasciare aperte #22 e #67 per le verifiche di integrazione. Per #85 e #86 si propone la valutazione di chiusura ad AC00. Nessuna autorizzazione implicita a scritture applicative reali, modifiche del workflow o pubblicazioni.

## M04.1 · integrazione sintetica AC02 su 979354f

La candidata si genera con `node build-preview.mjs DATI SHA --playlists --preferences` e si confeziona con `python3 prepare-preview.py DEMO . DEST SHA --playlists --preferences` in directory nuova. Usare un unico checkout dati e la stessa CHORDS_RELEASE. Il nuovo flag richiede le playlist. Lettura e validazione del file regolare preferences.json nella revisione dati, serializzazione M02 e incorporazione nel bundle protetto dal manifest di integrità. Nessuna GET pubblica separata. Il solo --playlists conserva la modalità precedente. Lo ZIP contiene codice e istruzioni, la ricostruzione richiede gli stessi dati esterni.

D21 usa una sessione volatile e due adattatori Contents interni con percorsi fissi e basi indipendenti. La GET confronta lo SHA del documento intero, anche una modifica ad altro brano blocca la copia superata. Un PUT interrotto può essere riuscito. Rileggere e confrontare prima di un nuovo invio esplicito. La bozza resta sul brano dopo errore, scadenza o passaggio offline. Uscire per Impostazioni e Logout equivale a navigare via dal lettore e scarta le modifiche locali secondo D23. Annotare i valori prima di uscire. Nessun recupero dopo ricarica. Il passaggio offline termina la sessione, il ritorno online richiede un nuovo accesso.

### Piano M04.2 · solo previa autorizzazione di Daniele

1. Consenso modifica workflow. Dopo accettazione fissare in entrambi i checkout applicativi di preview.yml lo SHA completo del merge M04.1 verificato, con dati separati. Aggiungere preferences.json ai paths esistenti, passare entrambi i flag alla build e al confezionamento, mantenere verifica live D18, suite PWA e controlli sorgenti. Nessuna modifica permessi. Registro contents write soltanto per UUID, build contents read, deploy pages write e id-token write. Riesaminare il diff prima del merge.
2. Consenso pubblicazione pubblica v0.7. Annotare ultimo deploy funzionante e relativi SHA dati e app, controllare contenuti pubblicabili e assenza di modifiche concorrenti. Avvio manuale main senza revision, verificare register/build/deploy, D18, manifest, ZIP e aggiornamento della PWA. Fino a quel momento mantenere la Preview v0.6b. La pubblicazione successiva a un salvataggio richiede la fine della build e l'aggiornamento del client.
3. Consenso distinto per PAT temporaneo e scritture reali incluse quelle di ripristino. Solo Daniele gestisce il token fine-grained su accordi, Contents lettura/scrittura e Metadata lettura, nessun altro permesso. Accesso ai contenuti dell'intero repository. Scadenza GitHub breve indipendente dalle otto ore D21. Mai in chat. Annotare coppia e valori precedenti, provare su A −2 e 35, verificare solo preferences.json nel commit e trigger, su B ospite aggiornare, riaprire offline e verificare autoscroll fermo. Ripristinare i valori iniziali su A, controllare B e playlist, logout e revoca.
4. Concordare autorizzazione al rollback prima del rilascio. Per soli dati usare revision completa già verificata su main con tutti e tre gli snapshot validi e registrazione saltata. Per tornare alla v0.6b ripristinare tramite PR il workflow di #81 con pin 026f1e047f4dec1b1922702aafa12922a87de656 e soli flag/trigger precedenti, poi dispatch con SHA dati compatibile annotato. Cambiare solo revision non ripristina il codice. Verificare entrambe le destinazioni e cache offline. Nessun reset di main.

### Esiti M04.1 · Node 24.24 e Chromium headless 158

- Superati test:preferences e test:playlists (5 + 4 gruppi), test:web, multi-web.test.mjs, playlist-ui.test.mjs e playlist-pwa.test.mjs. Dati sintetici, browser locale, API intercettate. Le prove UI e PWA coprono 360/768/1280, menu, Always ON simulato, HTML, Indietro, playlist, velocità senza partenza e reset.
- HTTPS con worker attivo, due pagine con basi indipendenti, conflitti stesso e altro riferimento, 404, documento invalido, 403, 409, doppio clic, rete interrotta prima e dopo commit, uscita e scadenza simulata durante PUT. Controlli su conteggi PUT, credenziali fittizie, cache e storage superati. Corretto il test che tentava di modificare playlist dopo offline senza nuovo login. Nessuna modifica al trasporto M03.
- Prima installazione, lettura durante aggiornamento, rifiuto B incompleta/corrotta, B e ritorno A offline con preferenze superati. A 768 px suite finale e due ripetizioni mirate del ciclo superate, timeout storico non riprodotto, causa ignota.
- Candidata sintetica +4 riaperta offline, build respinta con documento assente o invalido. Ricostruzione da sorgenti.zip con stessi dati esterni e dipendenze disponibili, 8 file identici. Dieci file D18 identici alla copia locale, nessun confronto online. Nessun test sull'archivio reale o dispositivo fisico, nessuna attesa di otto ore né prova reale GitHub. Candidata idonea al collaudo M04.2 dopo accettazione e consensi.

## M04.3 · dati condivisi indipendenti dalla build (proposta approvata da Daniele)

Il collaudo reale M04.2 ha evidenziato che un salvataggio confermato aggiorna la memoria ma, alla riapertura prima del deploy, lo snapshot precedente ripristina i valori vecchi. Run #9–11 riuscite; commit 1443f96 e af194c0 per preferenze, 170c98c per playlist. Il conflitto osservato da Daniele non è stato riprodotto e la sua causa specifica resta da accertare. Due invii consecutivi devono funzionare senza una build intermedia.

Decisione da consolidare con AC00: catalogo, CRD, codice, SW e fallback immutabili come prima. Per la sola Preview abilitata, GET pubbliche Contents API su main, esclusivamente per playlists.json e preferences.json. Nessuna autenticazione per lettura ospite; nessun nuovo endpoint di scrittura, stessa D21, SHA indipendenti e PUT esplicito, niente coda o invio alla chiusura. Solo i due JSON normalizzati e convalidati persistono in localStorage, separati per documento e percorso Preview, senza token, risposta HTTP o revisione amministrativa. Il worker continua a gestire esclusivamente gli asset della build. Cache locale valida preferita al fallback incorporato, anche dopo riapertura offline. Conferma PUT aggiorna la copia locale subito. Se storage è indisponibile la UI indica che la persistenza non è disponibile. GET senza cache HTTP, senza cookie, solo percorsi fissi, timeout e nessun retry; lettura iniziale, ritorno online/visibilità fuori dal lettore con intervallo automatico minimo di cinque minuti, comando Aggiorna dati condivisi in Impostazioni. Nessun aggiornamento della sequenza o del brano in corso: adozione al ritorno a libreria/lista/impostazioni. Errori o documento invalido conservano la copia precedente, rispettati riferimenti ritirati/omonimi D23. Durante sessione amministrativa niente refresh pubblico automatico; Aggiorna dati condivisi rilegge entrambi i documenti autenticati, senza invii, purché non vi sia bozza. Risposte pubbliche pendenti sono scartate se nel frattempo è iniziata una scrittura/sessione o la copia locale è cambiata. Niente unione automatica, preferenze ospite temporanee, nessun login nuovo. Le GET pubbliche hanno limiti di servizio, quindi il tempo di propagazione sugli altri dispositivi non è garantito; copia precedente e sync manuale quando il servizio è disponibile.

### Candidata e verifiche

Opt-in `--playlists --preferences --live-data` in build-preview.mjs e prepare-preview.py, anche nella ricostruzione ZIP. Modalità normali, HTML, demo e rollback storico con solo --playlists --preferences invariati. Nuovo test shared-data-pwa.test.mjs, HTTPS loopback e GitHub simulato: a 360/768/1280 px due salvataggi consecutivi e playlist, due contesti separati con worker, consultazione ospite, sync manuale, risposta invalida preserva dati, riapertura offline prima della build e zero credenziali persistenti. Superati TypeScript strict, playlist-ui.test.mjs, playlist-pwa.test.mjs (regressioni a tre larghezze) e ricostruzione degli 8 asset candidati da ZIP con stessi dati sintetici, 10 file D18 locali identici. Chromium 158, Node 24. Nessuna prova API live nuova né modifica reale dei dati. Non dichiarare risolto il conflitto reale finché non riprovato su dispositivi.

### Distribuzione subordinata ad AC00 e collaudo reale

1. Integrare candidata dopo revisione. Aggiornare in PR separata entrambi i pin applicativi e il test offline fisso. Aggiungere shared-data-pwa.test.mjs alle verifiche CI. Per prima pubblicazione conservare i trigger esistenti, abilitare --live-data solo nelle build correnti (DATA_REF vuoto); confezionare ZIP con stesso flag. Le build storiche esplicite restano frozen. Non modificare permessi né D18. I test su loopback devono restare simulati o offline (il test offline Preview pubblicabile va eseguito impedendo GET reali dall'origine di test).
2. Pubblicare la nuova Preview e verificare aggiornamento su due dispositivi. Con PAT esistente valido, salvare due tonalità/velocità e una playlist, riaprire durante eventuale build e offline, sincronizzare ospite su secondo dispositivo, controllare che il riavvio non perda mai un dato confermato in storage disponibile. Verificare quota/CORS effettivi. Proseguire solo dopo esito positivo.
3. Solo dopo collaudo, rimuovere i due paths playlists.json/preferences.json da preview.yml. Restano automatici songs/** e song-ids.json; build manuale app e rollback disponibili. Confermare che la modifica JSON non avvii nuovi job, dati visibili dopo GET pubblica senza aggiornamento PWA. Conservare il fallback snapshot della build.
4. Rollback: dispatch di una revisione dati storica senza flag live usa lo snapshot di quella revisione, ignora cache live. Per tornare alla precedente applicazione ripristinare pin e trigger della PR #92 via PR e pubblicazione autorizzata. I dati correnti su main rimangono invariati; D18 indipendente. Non ripristinare i dati musicali mediante riscrittura Git. La cache live non impone uno storico a future revisioni con flag live.

## Accettazione AC00 · M04.3 e mandato M04.4
D24 · Distribuzione indipendente dei dati condivisi · 23 dicembre 2026
Daniele approva la separazione di playlist e preferenze dalla build applicativa. In modalità --live-data, lettura pubblica GitHub Contents API limitata ai due JSON, scrittura D21 con SHA indipendenti, ultima copia locale validata aggiornata dopo conferma, snapshot incorporato come fallback. Nessuna credenziale persistente, nessuna scrittura automatica, nessun cambio automatico del brano o della sequenza durante la lettura. Sincronizzazione all'avvio e nelle condizioni previste, intervallo minimo cinque minuti tra tentativi automatici e comando Aggiorna dati condivisi. D24 supera la dipendenza dalla build per i due JSON, non D21–D23. M04.3 accettata tecnicamente (PR #93, ab48c86). Daniele autorizza M04.4: aggiornamento pin e workflow, pubblicazione Preview, PAT e scritture reali di prova/ripristino, rollback; mantenere i trigger JSON fino al collaudo positivo su due dispositivi, poi rimuoverli e verificare sincronizzazione senza build. Nessun nuovo permesso, costo o servizio. D18, CRD e UUID invariati. #22 e #67 aperte fino all'accettazione finale AC00.
Verificare CORS, limiti API pubbliche, riapertura immediata online/offline, salvataggi consecutivi, conflitto M04.2 (causa ancora ignota), propagazione su due dispositivi, sincronizzazione manuale e automatica, conservazione copia valida, regressioni playlist e D18. Registrare esiti effettivi e rollback. AC00 non ha rieseguito i test sintetici AC02.


## M04.4 · rimozione dei trigger automatici dei dati condivisi · 23 dicembre 2026

### Evidenze del primo collaudo reale

- Workflow manuale #12 completato con successo (circa 5 min 50 s).
- Le run #13, #14, #15, #16 e #17 sono state tutte avviate da push con titolo `Aggiorna preferenze`: #13, #16 e #17 concluse con successo; #14 e #15 annullate mentre altre esecuzioni erano in corso. Questo conferma che il trigger su `preferences.json` è ancora attivo e provoca build non necessarie dopo un salvataggio.
- Daniele ha verificato che una modifica salvata localmente diventa disponibile sul secondo dispositivo dopo Aggiorna dati condivisi, in pochi secondi.
- Nella prova successiva, una seconda modifica offline ha restituito un conflitto di revisione mentre partiva una nuova azione «Aggiorna Preferenze». Il comportamento è compatibile con una competizione fra la scrittura del documento e le build concorrenti; il nesso va confermato ripetendo il caso dopo la rimozione dei trigger. La causa del conflitto M04.2 non è da considerare risolta in modo generale.

### Modifica M04.4 integrata nella PR [#99](https://github.com/dannyb78/accordi/pull/99) · 23 dicembre 2026

PR #99 integrata il 23 dicembre 2026 con merge commit `7c81467bd440d987249004e10c14265b0df4378b`. Sono stati rimossi esclusivamente `playlists.json` e `preferences.json` da `push.paths` in `.github/workflows/preview.yml`. Restano invariati:
- trigger automatici `songs/**` e `song-ids.json`;
- `workflow_dispatch`, pubblicazione manuale e parametro `revision`;
- registrazione AC01, pin applicativi, permessi, build live corrente e percorsi di rollback;
- D18, CRD, UUID e contenuti dei documenti condivisi.

Il commit che modifica il workflow/documentazione non corrisponde ai path di push rimasti e non deve avviare una pubblicazione automatica. Le modifiche ai due JSON continueranno a essere lette tramite GET pubblica in modalità live, senza ricostruire o aggiornare la PWA.

### Esito conclusivo AC00 · 23 dicembre 2026

1. Due commit consecutivi su `preferences.json` (21:42:41 e 21:42:55 del 23 dicembre 2026) sono stati verificati senza run push associate; anche i commit JSON esaminati su `playlists.json` non hanno prodotto run.
2. Daniele ha confermato che le modifiche salvate online si propagano agli altri dispositivi. La Preview manuale [#51441121741](https://github.com/dannyb78/accordi/actions/runs/51441121741) è terminata con successo.
3. La configurazione mantiene i trigger push `songs/**` e `song-ids.json`, oltre a `workflow_dispatch`. Un nuovo push musicale non è stato eseguito: l'attivazione effettiva resta verifica operativa separata e non bloccante.
4. Il comportamento offline osservato è conforme a D21–D23: il passaggio offline termina la sessione amministrativa; le modifiche non salvate sono temporanee e vengono scartate uscendo dal brano. Nessuna credenziale viene persistita e nessuna scrittura server è consentita offline.

M04.4 è accettata da AC00 il 23 dicembre 2026. La conservazione persistente di bozze offline dopo pressione esplicita di Salva è una funzionalità separata, demandata alla [Issue #132](https://github.com/dannyb78/accordi/issues/132); non blocca M04.4 e non modifica il contratto corrente D21–D23.

### Attività tecnica separata

L'ottimizzazione dei tempi della pipeline è stata registrata nell'Issue [#98](https://github.com/dannyb78/accordi/issues/98), assegnata a Daniele per coordinamento AC00. È non bloccante e fuori dal perimetro di questa PR. I tempi osservati costituiscono una baseline iniziale, non un criterio già approvato di riduzione.
