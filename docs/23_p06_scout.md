# D61 · P06-A · 29 dicembre 2026

Candidato v0.8.0 per #185. Base 8f8bd76, composizione di #204 (1cae109), #205 (1e94db1), #206 (5ed027e), #207 (c823b67), #208 (2a37157). Restano aperte le PR specialistiche. Unica PR di integrazione verso main. Il layout P01 è attivo nel candidato. Scout online è un obiettivo approvato, subordinato alla verifica dei diritti per repository pubblico, distribuzione via Pages, snapshot scaricabili e copie offline. Anche una PR Draft espone al pubblico i file inviati.

## Riscontri preliminari locali

- Registro Palazzaccio spostato byte per byte, 175 identità attive e una ritirata. Corrispondenza dei 175 blob con la baseline D63, 12 riferimenti delle playlist risolti. Playlist e preferenze invariate.
- Rigenerazione schema 1 con SHA sorgente della revisione 6, manifest identico, 250522 byte, SHA-256 a4b4386bd8171edb4572425e2dbe2877ebe959fe4d62dcbf751960b134872872.
- Build web e P04-B04, 9 test runtime P04 e pipeline P05 con Git locale, 17 test catalogo e raccolte su entrambe le configurazioni. I controlli browser dei file usano la radice fisica della raccolta e il percorso logico del catalogo.
- Prova privata con 87 CRD sintetici oltre a Palazzaccio. Il vecchio scope rifiuta il modello esteso. Build v0.8.0 in modalità fixture con fallback schema 1 e 2, controllo dei due siti da 11 file e degli ZIP con soli sorgenti vendor simulati. Warning Vite di dimensione. Nessuna validazione del tarball upstream in questa prova.

## Preparazione locale dopo il via di AC00

Usare un clone pulito del commit P06-A con core.autocrlf=false e Node 24. Eseguire una sola volta dalla radice `node repertoire-p06-scout.mjs "C:\Users\danie\OneDrive\Documenti\GitHub\accordi-repertorio-test\Canzoniere Reparto Maestrale"`. Sul notebook la sorgente equivalente è `C:\Users\danie\Projects\accordi-repertorio-test`. Il programma opera senza rete. Usa le sole cartelle 01_CANTI_SCOUT, 02_CANTI_LITURGICI e 03_CANTI_VARI. Richiede 23, 24 e 40 CRD UTF-8 direttamente nelle rispettive cartelle. Se i conteggi sono cambiati, riconciliare prima l'inventario.

Conservare la directory privata indicata da out. È una preparazione esterna al checkout. Ignorare l'invito generico del generatore a committare i registri. Conservare il primo insieme di UUID verificato, senza rigenerarlo. In caso di errore non usare risultati parziali. Condividere solo conteggi, identificativi ed eventuali errori depurati.

## Passaggio successivo riservato ad AC02

Dopo verifica dei diritti e autorizzazione esplicita, confrontare nuovamente gli SHA e le differenze. Portare sullo stesso branch solo le aggiunte a packages.json, collections.json, repertoire-scope.json e le tre cartelle songs/scout con i CRD approvati e ciascun song-ids.json. Rimuovere in modo mirato il vincolo di ignore per i soli percorsi autorizzati. Esaminare lo staging file per file. Escludere copie di Palazzaccio, file privati e temporanei. Nessun caricamento in P06-A.

P06-B/P07 includono IndexedDB nativo, PWA e dispositivi, D63 incrementale, pacchetto upstream reale, D45 completa sul candidato finale e preflight di rilascio. Mantenere schema 1 fino alla distribuzione e verifica del client compatibile. Lo schema 2 richiede attivazione separata. La revisione 7 nelle prove è solo simulata.
