# 07 · Piano di collaudo

Per gli spostamenti confrontare numero, nomi relativi, modalità e SHA dei blob. Per il prototipo scegliere 10–15 brani con casi comuni e difficili e registrare commit, dispositivo, risultato atteso, osservato e anomalie.

| Ingresso | +2 semitoni | Controllo |
|---|---|---|
| D/F# | E/G# | Fondamentale e basso |
| G/B | A/C# | Alterazione del basso |
| B7/D# | C#7/E# | Grafia coerente con la tonalità |
| F6/9 | G6/9 | Suffisso invariato |
| B7/4 | C#7/4 | Nessun basso numerico |

Provare anche discesa, ripristino esatto e sigle ambigue come D/F#m. Non inventare note per input incompleti. Verificare allineamento, spazi, righe vuote, ritornelli, accordi consecutivi e strumentali a 360, 768 e 1280 px. Provare avvio, pausa e regolazione dello scorrimento. Annotare ogni perdita di testo o accordi come blocco del collaudo.

Prima dei rilasci successivi verificare rinomina con playlist, cache offline, conflitti tra dispositivi, revoca dei permessi e tentativi di scrittura fuori ruolo.

## RF01

npm test genera la build, esegue catalog.test.mjs e poi test.mjs. Verificare corrispondenza integrale fra registro, percorsi e indice, stabilità alla rigenerazione, metadati e ciclo di vita su file temporanei. Confrontare anche due catalog.json consecutivi byte per byte e il diff Git di songs/ con la base. Ricerca e apertura di tutti gli ID nell’interfaccia sono in #14.

## RF02

Con Node 24 e CHROMIUM impostato sul binario disponibile, eseguire `npm test`. In test.mjs e viewer.test.mjs aprire il file HTML con rete disabilitata a 360, 768 e 1280 px. Verificare che l’unica richiesta sia il documento locale. Confrontare elenco e ID con l’indice generato, poi per ciascuna apertura confrontare la stringa ricevuta dal lettore prima della divisione in righe con il CRD su disco. Controllare titolo e larghezza. Provare ricerca, omonimi, zero risultati, azzeramento, ritorno alla posizione e ID mancante.

Ripetere la regressione di sample.json e le prove dei comandi. Una seconda build in dist/fixture usa un registro temporaneo vuoto e due file sintetici con nome identico in cartelle diverse, artista accentato, HTML letterale e accordi ravvicinati.

## RF14
Con npm test eseguire le prove native e simulate separate in wake.test.mjs. Verificare sul dispositivo reale il superamento del timeout seguendo [la procedura RF14](11_utilizzo.md).

## RF13 · File autonomo

Con npm test, offline.test.mjs crea un contesto Chromium nuovo e offline per ciascuna larghezza. Copia il solo HTML in una directory temporanea, poi chiude la scheda e sostituisce il file allo stesso percorso senza svuotare il profilo. Passa dal repertorio reale alla build sintetica generata da buildFixture e infine ripristina la prima copia. Confronta gli ID visibili con l’intero indice atteso a ogni apertura. Verifica ricerca per file, titolo, azzeramento, trasposizione, testo e accordo sintetici, avvio e pausa sul brano lungo. Ammette solo la richiesta del documento locale. Elimina la directory temporanea al termine.

## Futura distribuzione web · verifiche obbligatorie

- RF14 su Motorola Edge 60 Neo con Chrome e Chords Viewer via HTTPS. Ripetere la [prova fisica](11_utilizzo.md) oltre il timeout, fra viste, dopo il ritorno in primo piano e dopo la disattivazione. La demo MDN non valida l’app.
- RF13 web da implementare e verificare. Dopo il primo caricamento online chiudere il browser, disconnettere la rete e riaprire il sito. Provare ricerca, lettura, trasposizione e scorrimento. Verificare aggiornamento e coerenza di catalogo e sorgenti dopo la riconnessione.
