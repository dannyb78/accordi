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

## P06-B · acquisizione reale

Daniele ha confermato i diritti e autorizzato il caricamento. Commit
`fcbba918c6d4b9337ff5ccb7a7754cf03ebb84a7` nella PR #209. Verifica
dell'albero remoto rispetto a P06-A: 94 file modificati/aggiunti nei soli
percorsi approvati, nessuna cancellazione. 175/175 corrispondenze dei blob
D63 e degli identificativi, registro Palazzaccio con una identità ritirata.
87 corrispondenze UUID–percorso Scout (23/24/40), due pacchetti e quattro
raccolte; playlist e preferenze invariate.

Pacchetto Scout `f3494dcd-ffce-47c9-a06f-dbc5736f10d8`; raccolte
`7605fb91-37ff-496f-8552-efdb92bfd38e`,
`6a6535eb-582d-4545-a589-239b13c4f978`,
`965b5457-275c-4305-b012-d79bad6441b6` nell'ordine ratificato.
Il repertorio ufficiale remoto resta schema 1 revisione 6:
nessuna attivazione schema 2 o pubblicazione Pages.

La regressione D45 include il test PK reale con archivio upstream fissato.
Il test aggiunge alla fixture storica due scenari del client v0.8.0, l'uno
con fallback Palazzaccio schema 1 e l'altro con il modello gerarchico
schema 2 del checkout (262 brani al checkpoint), entrambi in modalità
fixture e con servizi remoti bloccati. Verifica hash, ricostruzione ZIP,
avvisi, worker offline e selezione delle raccolte. Gli esiti CI vengono
registrati nella PR e in #185 al termine, distinguendo prove simulate e
native.

## P07 · preflight e checklist sui dispositivi

Da eseguire dopo l'accettazione tecnica e le autorizzazioni distinte AC00.
Nessuna operazione di distribuzione è implicita nella regressione PR.

| Fase | Motorola Edge 60 Neo e Samsung Tab S9 FE |
| --- | --- |
| Prima del rilascio | Annotare versione, build, revisione, 175 brani, playlist e preferenze; mantenere i dati del sito. |
| Client v0.8.0 con schema 1 | Aprire la PWA esistente online, attendere il worker; chiudere e riaprire al termine della lettura. Verificare versione/build, revisione 6, 175 brani, riferimenti, preferenze, offline e riapertura. |
| Gate dati | Con client compatibile verificato su entrambi, eseguire il dry-run manuale activate-schema2 con SHA client approvato. Controllare numerazione, scope e integrità; richiedere autorizzazione alla pubblicazione dati. |
| Schema 2 attivo | Verificare revisione nuova, due pacchetti, 175/23/24/40 brani; ricerca e posizione per raccolta, passaggio fra pacchetti, cronologia e apertura da playlist. |
| Lettore e offline | Trasposizione, velocità/autoscroll, Wake Lock in primo piano; chiusura e riapertura in modalità aereo; quattro raccolte e brani da playlist accessibili; riconnessione e riferimenti conservati. |
| Sicurezza della sessione | Se il nuovo repertorio arriva a lettore aperto, nessuna interruzione, attivazione al confine sicuro della libreria senza refresh. |
| Dati condivisi | Verificare aggiornamento senza rebuild applicativa e nessuna perdita di riferimenti. Una prova di modifica reale richiede autorizzazione specifica al dato. |

Una revisione effettiva diversa da 6 o un nuovo main richiedono
rivalidazione del preflight. R1 schema 1 resta acquisito; le prove di
rollback schema 2 in CI usano Git e IndexedDB isolati. Nessun rollback
remoto reale o cancellazione dati per il collaudo ordinario.

### Prima CI sul commit Scout

Run 52571409014: positivi P03-T05–T12 (Chromium/IndexedDB nativo),
P04-B05 a 360/768/1280 px e regressioni fino a I05. Il run si ferma
nel test D45 sull'elenco dei percorsi protetti, che non comprendeva
packages.json e repertoire-scope.json nell'asserzione attesa.
Correzione limitata al test, conservando ed estendendo la protezione.
Il successivo run deve rieseguire la regressione completa e collaudare
i tre scenari PK con l'archivio upstream verificato.
