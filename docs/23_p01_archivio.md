# D61 P01 — Archivio e identità

Issue #185, PR #204. Raccordo AC01/AC02 del 29 dicembre 2026; P02 PR #205
(head `1e94db152e1adb66ae46f0444b0096cd2104eda7`). Questo checkpoint
integra le decisioni D61/C01–C03 e sostituisce per P01 la precedente
ipotesi di mantenere la posizione fisica Palazzaccio. Non autorizza merge,
migrazione o pubblicazione.

## Registri sorgente e generazione

- `packages.json`: oggetto `version: 1` e array `packages`. Voci
  `packageId, label, status` con UUID permanente e stato `active` o
  `retired`. Un pacchetto attivo senza raccolte è ammesso nel registro.
- `collections.json`: array di `collectionId, packageId, label, root, status`.
  Un solo pacchetto per raccolta; UUID indipendente da etichetta, root,
  appartenenza. Una raccolta attiva può essere vuota (registro brani vuoto).
- `song-ids.json` nella radice di ogni raccolta accanto ai CRD. Conserva le
  coppie [songId, path logico] e i tombstone [songId, null]. Il path logico
  rimane `songs/<relativo alla radice della raccolta>.crd`, anche per file
  annidati; non contiene il nome del pacchetto o della cartella fisica.
- Il ritiro di pacchetto/raccolta conserva la voce nel registro; non
  riutilizzare i relativi UUID. Ritirare o trasferire le raccolte prima
  di ritirare il pacchetto. Il generatore esclude i ritirati; collisioni
  con tombstone, UUID duplicati, pacchetti inesistenti e radici attive
  sovrapposte sono errori. Ritiro e rinomina dei brani richiedono un
  aggiornamento esplicito del registro, senza deduzione automatica.
  Per i cambiamenti amministrativi manuali confrontare i registri con
  la revisione precedente: un singolo file non può rilevare cancellazioni
  storiche o riattivazioni deliberate di tombstone.
- Le radici sono relative alla base dei dati, non necessariamente sotto
  songs/; non accettano uscita dalla base, link, cartelle riservate o
  collisioni. La radice di ciascuna raccolta gerarchica è direttamente
  la cartella dei CRD, senza songs/ interno.
- `loadHierarchicalCollections(base='.', {readOnly=false}={})` in
  collections.mjs restituisce `{packages, collections}` con soli campi
  distribuiti: package `{packageId,label}`, collection
  `{packageId,collectionId,label,catalog,sources}`. I due array mantengono
  l'ordine dei rispettivi registri, filtrando i record ritirati e pacchetti
  senza raccolte attive; i cataloghi mantengono l'ordine dei path logici.
  Nessuna configurazione di disco, stato o registro è esposto. Anche
  l'archivio privo di raccolte attive è valido come input sorgente vuoto,
  non come snapshot pubblicabile.
- `loadCollections(base, options)` conserva la firma e la forma legacy,
  rimuovendo packageId per i dati gerarchici. Le configurazioni storiche
  senza packages.json e senza campi D61 leggono ancora root/songs e
  root/song-ids.json. Una configurazione gerarchica incompleta non
  ricade silenziosamente nel percorso legacy.
- Un solo generatore musicale, catalog.mjs: la scansione mappa il percorso
  fisico al logico. readOnly rifiuta UUID mancanti senza scritture;
  in modalità di registrazione le nuove assegnazioni restano differite
  fino al superamento delle validazioni di tutte le raccolte. Non è una
  transazione multi-file: P05 deve gestire la selezione e il commit
  coordinato dei registri; P03 riguarda invece IndexedDB.

## Palazzaccio, Scout e D63

Palazzaccio: package `e1e5c56e-8d4a-4659-bce3-55fc64b788ea`, collection
`e30de93f-54af-498e-9038-b7e550426937`. I 175 CRD e il registro sono
spostati in `songs/coro palazzaccio/coro palazzaccio/`; il registro
mantiene i byte originali (blob `6d0b3138dfc288f6facfbb9a21159598980ce8ff`),
175 UUID attivi e un ritirato. Nessuna modifica a playlist, preferenze,
sample.json o baseline audit D63.

Il confronto incrementale D63 usa SongRef + blob: risolvere la root
corrente da collections.json, rimuovere **solo** il prefisso logico
`songs/` dalla coppia del registro e unire il relativo alla root.
Confrontare il blob Git del percorso risultante con blobCandidate in
24_bonifica_crd_baseline.json. Per il layout storico resta
root + path logico. Lo spostamento fisico con blob e UUID invariati
non costituisce nuova modifica musicale.

Scout è esclusivamente locale. La configurazione reale deve stare in
una base dati privata separata (con i propri due registri); predisporre
tre radici distinte `songs/scout/01_CANTI_SCOUT`,
`songs/scout/02_CANTI_LITURGICI`, `songs/scout/03_CANTI_VARI`, ciascuna
con song-ids.json, UUID permanenti propri e raccolta nello stesso pacchetto.
Non introdurre questi UUID reali o file nel repository pubblico.
La regola /songs/scout/ di .gitignore è una salvaguardia aggiuntiva,
non un confine di autorizzazione. P01 scansiona solo le radici attive
esplicitamente configurate; P05 deve selezionare tramite allowlist
esplicita gli input autorizzati, prima di invocare P02 e costruire artefatti.

## Fixture, test e integrazione

archive-fixture.mjs: fixture sintetica A/B, quattro raccolte, sei brani,
UUID e contenuti equivalenti alla F03 P02; scoutFixture() genera solo
tre raccolte sintetiche, in una base temporanea. Nessun dato Scout reale.
archive-registry.test.mjs esegue P01-T01–T10 e la verifica dei registri
Palazzaccio; catalog.test.mjs importa la suite affinché sia compresa in
npm test senza cambiare package.json, di competenza P02.

Verifiche locali: P01 11/11, suite Node catalogo / raccolte / playlist /
preferenze / repertorio 93/93 (include P01); repertorio publish/pipeline
legacy sintetici e session/sync 53/53; P02 12/12 su copia separata
della PR #205. Integrazione locale del generatore effettivo con
encodeRepertoireV2: F03 equivalente, round-trip e determinismo positivi,
scope errato rifiutato. Palazzaccio: schema 1 rev.6 con sourceRevision
della baseline main riproduce esattamente i 250522 byte e SHA256
`a4b4386bd8171edb4572425e2dbe2877ebe959fe4d62dcbf751960b134872872`;
schema 2 rev.7 in memoria conserva tutti i 175 brani e relative sorgenti e 12/12
SongRef delle playlist. Nessuno snapshot scritto sul canale ufficiale.
npm test ha compilato la PWA e superato la fase Node, ma il browser
non è avviabile in questo ambiente: /usr/lib/chromium/chromium assente.
Nessuna regressione Chromium finale o CI Ready dichiarata positiva.

**Blocco integrazione:** repertoire.yml, repertoire-publish/pipeline,
allowlist e packaging esistenti non vengono modificati. La pipeline
ufficiale legacy è ancora vincolata al registro root e ai CRD sotto
songs/; P05 deve adattare la selezione del tree, i registri, l'elenco
dei moduli verificati (incluso archive-registry.mjs), la registrazione
degli UUID e le verifiche di packaging, conservando i test legacy.
Non integrare P01 isolatamente su main. Richiesto checkpoint AC00
con P02/P05, CI sul candidato integrato secondo D45 e autorizzazioni
separate per migrazione/distribuzione.
