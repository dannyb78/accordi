# v0.4 · Utilizzo musicale

> **I07 (28 dicembre 2026):** le istruzioni e le evidenze relative a HTML autonomo, Demo/Preview sono storiche. Per i comandi operativi e le prove correnti vale [I07](22_dismissione_legacy.md#html-autonomo) e il [README](../README.md).

> Aggiornamento [D13–D16](05_decisions.md). v0.4 chiusa, RF12 rinviato alla v0.7 per il solo amministratore. Il mandato precedente è conservato come storico. Per il piano corrente seguire la [roadmap](06_roadmap.md).

Priorità alta per tutte e tre le funzioni. L’ordine segue le dipendenze.

1. AC03 [RF14](https://github.com/dannyb78/accordi/issues/20). Schermo acceso con verifica su dispositivo reale oltre il timeout abituale. Indicare il supporto effettivo nella build locale.
2. AC03 [RF13](https://github.com/dannyb78/accordi/issues/21). Consolidare la lettura offline già disponibile. Provare apertura a freddo e sostituzione del file con una build aggiornata. Non assumere che il sito futuro sia già disponibile offline.
3. AC02 può studiare subito la [Issue #5](https://github.com/dannyb78/accordi/issues/5). Definire identità, archivio privato e conflitti prima della sincronizzazione [RF12](https://github.com/dannyb78/accordi/issues/22). Verificare su due dispositivi senza inserire dati personali nel repository pubblico. Il solo salvataggio locale non soddisfa RF12.

## Mandato AC03

Riprendi main e leggi README, AGENTS, specifiche, test e Issue #20. Su branch dedicato implementa solo RF14. Un solo tasto «Mantieni schermo acceso» disponibile nel catalogo e nel lettore. La scelta vale per tutta la sessione. Cambiare brano, cercare o tornare al catalogo non deve rilasciare il blocco né modificare la scelta. Disattivare ripristina il normale timeout. Alla nuova apertura partire disattivati. Usare Screen Wake Lock se disponibile, distinguendo la scelta dallo stato effettivo. Se il sistema sospende il blocco in background, richiederlo di nuovo al ritorno in primo piano solo se ancora selezionato. Verificare anche la disattivazione da una vista diversa da quella di attivazione. Gestisci indisponibilità e rifiuto senza interrompere la lettura. Verifica HTML autonomo e origine locale sicura, ripeti npm test e prepara HTML e prova pratica per Daniele. Aggiorna documenti e PR. Riferisci ad AC00 esiti, commit, limiti e prove ancora necessarie. Preserva dati e campione. Nessuna pubblicazione, configurazione o attivazione di servizi.

## RF14 · Prova pratica di Daniele

1. Aprire il file HTML in un browser. Verificare che il comando parta disattivato. Annotare dispositivo, browser, modalità di apertura e timeout abituale.
2. Attivare l'icona monitor/lucchetto nel catalogo. Il tooltip e il nome accessibile descrivono lo stato; l'evidenziazione compare soltanto quando il browser ha effettivamente concesso il Wake Lock.
3. Cercare e aprire un brano. Senza toccare lo schermo e con autoscroll fermo, attendere il timeout più almeno 30 secondi. Per un timeout di un minuto attendere almeno 90 secondi. Verificare che lo schermo rimanga acceso.
4. Passare a un’altra app e tornare. Controllare lo stato. Provare trasposizione e autoscroll, tornare al catalogo e aprire un altro brano. La scelta deve restare attiva.
5. Disattivare dal lettore. Senza interazioni verificare il ritorno al normale spegnimento. Ripetere attivando nel lettore e disattivando nel catalogo. Ricaricando il documento si riparte disattivati.
6. In caso di rifiuto o indisponibilità annotare lo stato mostrato e se è attivo il risparmio energetico. La consultazione rimane utilizzabile. Per riprovare dopo un rifiuto togliere e rimettere la spunta.

## Resoconto AC03 per AC00 · 22 dicembre 2026

Base 2e4fdb6 dopo PR #24, branch ac03/rf14, codice 8c03960. Seguita la [Issue #20 aggiornata](https://github.com/dannyb78/accordi/issues/20) per la sessione unica tra catalogo e lettore. Comando in index.html, main.ts e style.css. Gestione in wake.ts, prove in wake.test.mjs, test.mjs e viewer.test.mjs. Nessuna dipendenza aggiunta o modifica a brani, registro, campione e lockfile.

### Compatibilità e limiti

La [Screen Wake Lock API](https://developer.mozilla.org/en-US/docs/Web/API/Screen_Wake_Lock_API) richiede una pagina visibile e attiva in un [contesto sicuro](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Secure_Contexts). Un file locale può soddisfare questo requisito, ma il browser può rifiutare comunque. Verificare il browser che apre effettivamente il file, specialmente da gestori file Android o anteprime su tablet. [Compatibilità](https://caniuse.com/wake-lock) nei browser recenti Chrome ed Edge, Firefox e Safari, compresi Chrome Android e Safari iOS/iPadOS. Supporto API e concessione della singola richiesta sono distinti.

Il blocco riguarda lo spegnimento automatico durante la visibilità della pagina. Il sistema può revocarlo, ad esempio in risparmio energetico o con batteria scarica. Nessun tentativo ciclico, video o timer di mantenimento. Alla perdita di visibilità viene rilasciato il riferimento attivo. Al rientro si effettua una nuova richiesta se la scelta è ancora attiva. Le risposte tardive a richieste annullate vengono rilasciate.

### Verifiche

- npm test con Chromium headless 158 a 360, 768 e 1280 px superato. Regressione v0.3 con 504 aperture, tre test dati, campione di 524 righe e repertorio sintetico.
- API nativa senza modifiche ai permessi. Sia file locale sia origine localhost intercettata da Playwright senza server risultano sicuri. Richiesta rifiutata in entrambi i casi a tutte le larghezze. Nessuna conferma fisica dello schermo acceso.
- API e visibilità simulate separatamente. Verificati attivazione, cambio vista, disattivazione incrociata, rilascio del sistema, ripresa condizionale, risposta tardiva, rifiuto, assenza API, ricaricamento, autoscroll e trasposizione.
- RF14 attende il collaudo fisico. Nessuna pubblicazione. RF13, RF12 e chiusura v0.4 restano fuori da questa attività.

## RF14 · Consolidamento del collaudo

Daniele ha approvato la chiusura tecnica della [Issue #20](https://github.com/dannyb78/accordi/issues/20). Nessuna modifica al codice RF14.

| Prova fisica | Risultato |
|---|---|
| PC, Chrome, HTML scaricato e aperto direttamente | Attivazione riuscita |
| Motorola Edge 60 Neo, Chrome, HTML aperto da WhatsApp via content: | Rifiuto in modalità mobile e desktop. Anche il test minimo riporta NotAllowedError e permesso denied |
| Stesso telefono, [demo MDN via HTTPS](https://mdn.github.io/dom-examples/screen-wake-lock-api/) | Blocco attivo e schermo acceso oltre il timeout |

Il test HTTPS conferma la capacità del dispositivo. La causa esatta del rifiuto locale resta incerta. Alla prima distribuzione HTTPS autorizzata ripetere sul Motorola il collaudo sopra con Chords Viewer, compresi ritorno in primo piano e disattivazione. Nessuna pubblicazione autorizzata da questa decisione.

## RF13 · Lettura offline locale

Per consultare il repertorio senza rete serve solo il file ChordsViewer.html salvato sul dispositivo. Una copia consultabile dalla chat o da un servizio cloud potrebbe richiedere rete per il download. Conservare il file localmente e aprirlo nel browser. Tutto il repertorio è incorporato in chiaro nella copia. Non distribuirla.

### Prova pratica facoltativa

1. Salvare il file sul dispositivo. Chiudere le schede del visualizzatore e disconnettere la rete.
2. Aprire il file salvato, cercare un brano lungo, aprirlo e provare +, −, Avvia e Pausa.
3. Chiudere la scheda e riaprire il file. Verificare che ricompaia il catalogo completo.

### Aggiornamento

Per aggiornare il repertorio procurarsi una nuova build completa. Chiudere le schede aperte, sostituire il file e riaprirlo dal dispositivo. Verificare una variazione nota nel catalogo. Non ci sono aggiornamenti automatici. Un vecchio allegato o una scheda rimasta aperta può ancora mostrare la versione precedente.

RF13 riguarda questa copia autonoma. Non garantisce la disponibilità offline di un futuro sito. Nessun service worker, installazione o servizio aggiuntivo. La disponibilità del blocco schermo resta separata dalla lettura offline.

### Resoconto AC03 per AC00 · 22 dicembre 2026

Base 8375e6b. RF14 consolidato in 6796ac6. RF13 verificato con npm test e Chromium headless 158 a 360, 768 e 1280 px. Nove aperture offline su tre contesti puliti. Per ogni larghezza la sequenza di 168, 2 e 168 voci ha restituito gli ID attesi senza dati obsoleti o richieste esterne. Superate anche le 504 aperture della regressione, le prove dati, quelle del campione e le simulazioni RF14.

Modificati solo test.mjs, offline.test.mjs e documentazione. HTML rigenerato identico byte per byte a ChordsViewer-0.4-RF14.html. Nessuna modifica a sorgenti musicali, UUID, campione o dipendenze. Prove RF13 automatizzate, nessuna nuova attestazione su hardware fisico. Prossimo raccordo con AC00 per AC02 #5 prima di RF12. v0.4 aperta.

## AC00 · 22 dicembre 2026

Accettati RF13 per HTML autonomo con conferma pratica di Daniele e RF14 sul piano tecnico. AC00 ha ripetuto npm test su 18a57e3, con nove avvii offline e 504 aperture. Wake Lock nativo rifiutato in Chromium headless, simulazioni superate. Su Android via WhatsApp osservato anche un contesto non sicuro, senza prova di un legame con la disconnessione. Nessun espediente multimediale. Restano le [prove web](07_test_plan.md) e [RF12](12_rf12.md) per cui v0.4 resta aperta.
