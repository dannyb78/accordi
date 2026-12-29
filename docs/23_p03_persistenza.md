# D61 P03 — Persistenza isolata, compatibilità e confine applicativo

29 dicembre 2026 · #185 · base P02 #205, 1e94db152e1adb66ae46f0444b0096cd2104eda7.
Nessuna migrazione operativa o pubblicazione.

## Generazioni e transazioni

- La generazione legacy `chords-repertoire` v1 rimane accessibile ai vecchi
  client, con le stesse chiavi e codec schema 1. La nuova usa
  `chords-repertoire-v2` v1, store snapshots/state e le stesse chiavi
  active/previous/pending/highWater. Nessuna deleteDatabase, upgrade del DB
  precedente, modifica delle sue copie o delle basi dati condivise.
- Primo accesso: acquisizione coerente delle quattro chiavi legacy in una
  transazione readonly; se il DB manca, abort della sua eventuale creazione.
  Una transazione readwrite nella destinazione scrive copie originali e marker
  `state/legacyImport = v1-copy-complete` insieme. Nessuna ricodifica.
  Se un'altra finestra ha completato l'import, la copia già committata prevale.
  Una destinazione non vuota senza marker (o marker alterato) blocca le scritture.
  Quota/abort non lascia marker o copia parziale; nuovo tentativo esplicito.
- Non si promette atomicità *tra* database: la fotografia sorgente ha il
  confine della sua transazione readonly; una finestra della app precedente
  può cambiare soltanto il suo DB dopo quel confine. Nessuna reimportazione
  successiva né sincronizzazione bidirezionale. Il rollback applicativo legacy
  legge le sue copie, non il DB nuovo. Non abbassare il canale remoto:
  la pubblicazione/rollback del repertorio deve utilizzare revisioni monotone.
- Record originali (anche danneggiati) sono conservati come dati non attendibili.
  La selezione/staging/attivazione verifica byte, manifest, mapping legacy e
  coerenza con highWater. Un corrotto/non mappato non viene letto come modello;
  fallback previous o incorporato. Non si azzera un watermark danneggiato.
  Riparazione e rollback restano espliciti, con le ratifiche A/B di D51.
- Il motore transazionale di I02 è condiviso mediante codec; nessun hash
  asincrono durante una transazione readwrite. CAS sullo stato e sui byte
  effettivi, guardia sincrona finale, highWater monotona e stesso hash idempotente.
  Il nuovo store rifiuta DB errato/non inizializzato e schema legacy ignoto.

## Integrazione P04 / P05

AC03 mantiene main.ts e playlist-ui.ts. Il nuovo modulo
`repertoire-session-v2.ts` espone:
- `createPersistentPackageRepertoireLoader(initialBytes, initialManifest, timeout?)`
  (byte UTF-8 originali verificabili, manifest schema 1/2; fallback entro timeout
  storage, pending non promosso all'avvio);
- `setupPackageRepertoireSession(loader, baseUrl, hooks)`, con gli stessi hook
  safe/adopted/changed; BroadcastChannel separato v2; orchestrazione di sessione,
  intervalli, rientro in libreria, gestione offline e gestione rollback condivisi.

P04 deve scegliere il percorso v2 per la build compatibile, conservare il
loader legacy per fixture non gerarchiche finché necessario e usare una
superficie strutturale readonly per le playlist (collections/resolve), senza
cambiare il formato dei riferimenti. Nessuna sostituzione del lettore durante
un'adozione peer. P05 fornisce manifest e testo UTF-8 esatti dell'embedded
snapshot, anche schema 1, non un'identità sintetica. Le fixture storiche non
vengono confuse con il repertorio ufficiale. Nessuna modifica al client
attualmente pubblicato.

## Verifiche

`npm run test:repertoire:p03` (integrato in test:repertoire-sync / CI D45):
T01–T04 Node (transport versionato, integrità, sessione simulata, mapping);
T05–T12 Chromium/IndexedDB nativo (import simultaneo, byte, generazioni,
staging concorrente, rollback, riapertura, fault quota simulato, corruzione,
fresh install, destinazione non marcata). Tipizzazione strict.
Esecuzione locale: 128/128 Node (112 regressioni + 12 P02 + 4 P03) e tsc
positivo. Il binario Chromium presente è un launcher con target
/usr/lib/chromium/chromium mancante; il primo test DB legacy si ferma in
launch. Nessun PASS DB nativo dichiarato: test P03 browser e regressioni
DB/PWA obbligatori sul candidato congiunto. Nessuna prova su profili reali.
