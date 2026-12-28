# v0.3 · Catalogo e ricerca locali

> **I07 (28 dicembre 2026):** le istruzioni e le evidenze relative a HTML autonomo, Demo/Preview sono storiche. Per i comandi operativi e le prove correnti vale [I07](22_dismissione_legacy.md#html-autonomo) e il [README](../README.md).

## Prompt di avvio per AC01 · Archivio

Opera come AC01 sotto il coordinamento AC00. Prendi in carico la [Issue #4](https://github.com/dannyb78/accordi/issues/4). Leggi README, AGENTS, docs/01–03, 05–07 e 09, verifica main e studia sample.json, vite.config.mjs, main.ts e music.ts. Preserva il lettore v0.2 e il campione di regressione.

Realizza in un branch dedicato il generatore del catalogo per RF01. Integralo nella build locale senza servizi aggiuntivi. Consegna ad AC03 un esempio JSON sintetico e il contratto dei campi ID, percorso relativo, titolo, artista e tonalità facoltativi. Condividi le regole del lettore per il recupero dei titoli. Usa il nome del file senza estensione come ultima risorsa. Mantieni distinti omonimi e copie identiche.

Usa un registro versionato separato dai CRD per assegnare ID persistenti. Documenta come aggiungere brani e associare esplicitamente il vecchio ID al nuovo percorso in caso di rinomina. La build deve rilevare automaticamente nuovi file e segnalare eventuali associazioni ambigue. Evita ID derivati unicamente da titolo, posizione o contenuto. Non riassegnare ID rimossi.

### Criteri di accettazione di AC01

- Un record per ogni CRD presente, oggi 168. Nessuna esclusione silenziosa e nessuna voce sintetica nel catalogo reale.
- Due build sullo stesso input producono lo stesso indice. Ogni ID è unico e risolve il percorso esatto, inclusi accenti e apostrofi.
- Verificare su dati temporanei aggiunta, modifica, rinomina, rimozione, duplicati e riferimenti mancanti. Una rinomina conserva le associazioni a playlist e preferenze.
- Ripetere npm test e confrontare songs/ con la base. Documentare comandi ed esiti. Nessuna modifica ai brani, bonifica, attivazione di servizi o pubblicazione.

Apri una PR collegata a #4 e aggiorna le specifiche. Restituisci ad AC00 e AC03 commit, PR, contratto dati, test, anomalie, limiti e istruzioni di integrazione. Lascia ad AC03 l’interfaccia di ricerca.

## Consegna ad AC03

Dopo la stabilizzazione del contratto, integra la [Issue #14](https://github.com/dannyb78/accordi/issues/14) in una PR separata. Cerca per titolo, nome file e artista disponibile. Verifica accenti, maiuscole, risultati vuoti, ripristino elenco e selezione degli omonimi. Apri per ID e verifica la corrispondenza con ciascuna sorgente. Al cambio brano ferma lo scorrimento e azzera la trasposizione. Ripeti la regressione del campione alle tre larghezze e consegna una build locale per il collaudo di Daniele.

AC00 valuterà la chiusura dopo entrambe le PR e il collaudo. Prima di proporre la distribuzione verificare licenza delle dipendenze, diritti sui brani e dati personali anche nei nomi dei file. Richiedere autorizzazione separata.

## Esito AC01 · 22 dicembre 2026

[Contratto, esempio e procedure](03_data_model.md). Su base 3de281e verificati i 168 percorsi e SHA dei blob. 168 ID, 162 titoli distinti, 3 artisti e nessuna tonalità esplicita. Recuperato Altissimo. Titolo dal nome per deck the halls e Lodi all'Altissimo (Tu Sei). Conservate entrambe le copie identiche.

Node 24.24.0, npm ci --offline, npm test con Chromium 158.0.8127.0. Tre prove dati superate e due indici identici byte per byte. Regressione su 524 righe, 9 recuperi su 340 segmenti, 360/768/1280 px superati. Resta ad AC03 #14. Nessuna prova manuale sull’intero archivio o pubblicazione.

## Perimetro del collaudo

Si collauda il generatore, senza fissare il repertorio. I conteggi sopra sono una fotografia della copia di prova. Per #14 usare il catalogo della build corrente senza vincoli sul numero di brani o sugli UUID del campione. Per il cambio di archivio seguire la [procedura di riconciliazione degli ID](03_data_model.md#dalla-copia-di-prova-al-repertorio-definitivo).

Simulazione AC01 su dati temporanei con il registro di prova a 04f7020 superata. Una rinomina confermata ha mantenuto l’ID, un brano diverso allo stesso percorso di una voce ritirata ha ricevuto un ID nuovo e la rigenerazione ha restituito lo stesso indice. Nessuna migrazione reale.

## AC00 · Accettazione RF01 e mandato operativo AC03 · 22 dicembre 2026

Accettato il generatore della Issue #4 dopo le PR #16 e #17. Su 4c47e9f AC00 ha ripetuto due build con indice identico, tre test dati e regressione Chromium a 360, 768 e 1280 px sul campione. Confermati 168 ID distinti e albero songs/ invariato rispetto a 3de281e. La v0.3 resta aperta fino al completamento della Issue #14 e al collaudo pratico di Daniele.

### Prompt di prosecuzione AC03

Riprendi il visualizzatore dalla versione corrente di main. Consulta README, AGENTS, la Issue #14 e i commenti, il [contratto dati](03_data_model.md), il [piano di test](07_test_plan.md) e il [campione](09_poc.md). Lavora su un branch dedicato con PR collegata a #14.

1. Usa SONG_CATALOG e il tipo Song. Incorpora tutte le sorgenti indicate dal catalogo nell’HTML autonomo, senza richieste di rete. Tieni sample.json per la sola regressione. Nessun vincolo sul numero di brani, sui nomi o sugli UUID della copia di prova.
2. Cerca per titolo, nome file e artista facoltativo ignorando maiuscole e accenti solo nel confronto. Distingui omonimi e copie, gestisci risultati vuoti e azzeramento. Apri per ID, risolvi il percorso esatto, segnala riferimenti assenti senza sostituire il brano.
3. Ferma lo scorrimento e ripristina la tonalità iniziale al cambio brano. Verifica automaticamente ogni apertura confrontando la sorgente associata con il CRD previsto. Ripeti i test dati e la regressione del lettore alle tre larghezze. Verifica l’apertura locale senza server.
4. Aggiorna documentazione e Issue. Consegna a Daniele l’HTML autonomo e una breve prova guidata. Riporta ad AC00 commit, PR, copertura, esiti e limiti. Nessuna modifica ai CRD o al registro, bonifica, migrazione, pubblicazione o attivazione di servizi. Lascia ad AC00 la chiusura della milestone.

## Collaudo manuale v0.3

Aprire ChordsViewer.html direttamente nel browser, anche senza rete. La prova usa i dati attuali e non richiede altri file.

1. Cercare `E TEMPO`, poi `Gen Rosso` e verificare che entrambi trovino Ora è tempo di gioia. Provare `Albinoni.crd` per il nome file.
2. Cercare `Santo`, distinguere i titoli identici dal percorso e aprire una versione. Premere + due volte e Avvia.
3. Tornare con Catalogo. Verificare che il filtro sia rimasto e scegliere un’altra versione. Attesi posizione iniziale, 0 semitoni e pulsante Avvia.
4. Digitare `zzzzzz99` e premere Azzera per riottenere tutti i titoli. Annotare browser, dispositivo, ricerca e file per eventuali anomalie.

## Resoconto AC03 per AC00 · 22 dicembre 2026

Base 97f8948, branch ac03/catalogo, sviluppo bd8ff30, [Issue #14](https://github.com/dannyb78/accordi/issues/14). Interfaccia e inclusione sorgenti in index.html, style.css, main.ts e vite.config.mjs. Test in test.mjs e viewer.test.mjs. Aggiornati README e documenti 03, 04, 07, 08 e 10. Nessuna nuova dipendenza. Invariati songs/, song-ids.json e sample.json.

Con Node 24.24.0, npm ci --offline e npm test, superati tre test dati e prove Chromium 158 a 360, 768 e 1280 px. Ogni ID ha aperto il CRD esatto a tutte le larghezze (504 aperture sul repertorio di prova). Nessuna richiesta oltre al documento locale. Confermati i controlli del campione su 524 righe, trasposizione, ripristino, scorrimento, filtro e cambio brano. Verificato anche un secondo repertorio sintetico indipendente. Due build hanno prodotto catalog.json e HTML identici byte per byte.

Vite segnala un blocco JavaScript oltre 500 kB per l’inclusione di tutte le sorgenti. HTML autonomo di 533453 byte. La verifica di tutti gli ID riguarda corrispondenza delle sorgenti, titolo e larghezza. Il controllo approfondito della resa musicale resta sul campione. File solo per prova privata, con percorsi e testi reali della copia di prova. Nessuna pubblicazione.

## Chiusura AC00 · 22 dicembre 2026

Accettata la v0.3 locale a 567a906 (PR #19). Daniele ha confermato il collaudo positivo nella [Issue #14](https://github.com/dannyb78/accordi/issues/14) tramite AC03, senza dettaglio dei dispositivi. AC00 ha ripetuto con successo la suite e verificato che archivio, registro, campione e lockfile sono invariati rispetto a 97f8948. Nessuna autorizzazione alla pubblicazione.
