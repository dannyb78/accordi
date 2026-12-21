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
