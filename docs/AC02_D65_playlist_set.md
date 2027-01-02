# D65 rev.1 — Playlist con Set

**Data della ratifica:** 1 gennaio 2027  
**Autorità:** Daniele  
**Repository:** https://github.com/dannyb78/accordi  
**Baseline progettuale:** `9df51ea89d5213e665c82773f3bdd668c6f65309`  
**Issue:** #213  
**Destinatario:** AC00  
**Esito:** D65-A–G approvate integralmente, senza riserve.

## 1. Decisioni approvate

| ID | Decisione |
|---|---|
| D65-A | Documento unico v2, UUID permanenti dei Set, SongRef invariato. |
| D65-B | Migrazione delle playlist esistenti in un unico Set iniziale denominato Set 1. |
| D65-C | Set vuoti ammessi; eliminazione Set non vuoti con conferma esplicita. |
| D65-D | Spostamento continuo Su/Giù secondo la semantica descritta. |
| D65-E | Navigazione continua del lettore attraverso i Set. |
| D65-F | Client compatibile prima della migrazione reale, backup e rollback controllato. |
| D65-G | Piano P01–P07 e matrice T01–T27 come base implementativa. |

## 2. Contratto architetturale

### 2.1 Principio generale

L'introduzione dei Set deve riguardare esclusivamente il dominio delle playlist. Non richiede modifiche al modello del repertorio D61.

```text
Attuale · schema 1          Proposto · schema 2
Playlist                   Playlist
├ Brano A                  ├ Set 1
├ Brano B                  │ ├ Brano A
├ Brano A                  │ └ Brano B
└ Brano C                  └ Set 2
                             ├ Brano A
                             └ Brano C
```

Identità dei brani, ripetizioni e ordine esplicito conservati.

La gerarchia rimane distinta da Pacchetto → Raccolta → Brano. Un Set può contenere riferimenti a brani appartenenti a qualsiasi raccolta disponibile, come già avviene per le playlist.

### 2.2 Modello dati

Mantenere `playlists.json` come unico documento condiviso, introducendo `version: 2`.

```typescript
type PlaylistSet = {
  id: string
  title: string
  songs: SongRef[]
}

type Playlist = {
  id: string
  title: string
  sets: PlaylistSet[]
}

type PlaylistDocument = {
  version: 2
  playlists: Playlist[]
}
```

Il contratto `SongRef` resta invariato:

```typescript
type SongRef = {
  collectionId: string
  songId: string
}
```

| Elemento | Regola |
|---|---|
| UUID playlist | Permanenti, invariati |
| UUID Set | Nuovi, permanenti e univoci nel documento |
| Titoli | Stesse regole delle playlist attuali |
| Ordine playlist | Posizione nell'array |
| Ordine Set | Posizione nell'array |
| Ordine brani | Posizione nell'array del Set |
| Duplicati musicali | Ammessi, anche nello stesso Set |
| Riferimenti indisponibili | Conservati senza sostituzioni |
| Limite documento | 512 KiB UTF-8, come attualmente |
| Campi sconosciuti | Rifiutati dal validatore |

Non propongo UUID aggiuntivi per le singole occorrenze dei brani: la loro posizione nel Set è sufficiente, purché il contesto di navigazione sia stabile.

### 2.3 Esempio sintetico

```json
{
  "version": 2,
  "playlists": [
    {
      "id": "00000000-0000-4000-8000-000000000001",
      "title": "Celebrazione",
      "sets": [
        {
          "id": "00000000-0000-4000-8000-000000000002",
          "title": "Ingresso",
          "songs": [
            {"collectionId": "c1", "songId": "a"},
            {"collectionId": "c1", "songId": "b"}
          ]
        },
        {
          "id": "00000000-0000-4000-8000-000000000003",
          "title": "Finale",
          "songs": [
            {"collectionId": "c2", "songId": "c"},
            {"collectionId": "c1", "songId": "a"}
          ]
        }
      ]
    }
  ]
}
```

Gli identificativi sono esclusivamente sintetici. Il brano A compare intenzionalmente due volte.

## 3. Semantica delle operazioni

### 3.1 Gestione dei Set

| Operazione | Comportamento |
|---|---|
| Creazione playlist | Creazione con un Set iniziale vuoto |
| Creazione Set | Inserimento in fondo alla playlist |
| Rinomina Set | Modifica del titolo, UUID invariato |
| Ordinamento Set | Spostamento dell'intero Set, brani compresi |
| Eliminazione Set vuoto | Rimozione esplicita |
| Eliminazione Set non vuoto | Conferma con indicazione del numero di brani rimossi |
| Eliminazione ultimo Set | Consentita, playlist conservata |
| Inserimento brano | Nel Set selezionato |

L'eliminazione di un Set non vuoto deve essere consapevole e non comportare la cancellazione dei CRD.

### 3.2 Spostamento continuo dei brani

Lo spostamento Su/Giù opera all'interno del Set e attraverso i suoi confini.

Esempio dimostrativo originale: Set 1 = A, B, C; Set 2 = D, E; Set 3 = F. Spostando C verso il basso, Set 1 = A, B e Set 2 = C, D, E. Partendo invece dalla situazione iniziale, spostando D verso l'alto, Set 1 = A, B, C, D e Set 2 = E.

Regole:

- All'interno del Set, scambio con l'occorrenza adiacente.
- In fondo al Set, Giù trasferisce il brano all'inizio del Set successivo.
- In cima al Set, Su trasferisce il brano alla fine del Set precedente.
- Un Set vuoto può ricevere un brano.
- Nessun attraversamento ciclico tra primo e ultimo Set.
- Nessuna eliminazione automatica dei Set rimasti vuoti.

Questa soluzione rispetta il comportamento richiesto senza introdurre trascinamento, selezione multipla o ulteriori comandi di trasferimento.

## 4. Migrazione e rollback

### 4.1 Migrazione da v1 a v2

Ogni playlist esistente viene convertita in una playlist con un unico Set iniziale, denominato convenzionalmente «Set 1».

Esempio: Playlist P (A · B · A · C) → Playlist P → Set 1 (A · B · A · C). Stesso UUID playlist, stessi quattro riferimenti, stesso ordine, nuovo UUID del Set.

La migrazione deve verificare:

- Identico numero di playlist.
- Identici UUID e titoli delle playlist.
- Identico ordine delle playlist.
- Identica sequenza dei SongRef, comprese ripetizioni e voci indisponibili.
- UUID dei Set assegnati una sola volta nella migrazione persistente.
- Nessuna modifica a preferenze, CRD o registri.

Una playlist v1 vuota produce un Set iniziale vuoto.

### 4.2 Strategia di attivazione

Riprendere il principio già applicato con successo in D61: **prima il client compatibile, poi il nuovo formato dati.**

| Fase | Attività |
|---|---|
| M1 | Implementare lettura v1 e v2 nel nuovo client |
| M2 | Collaudare entrambi i formati con fixture sintetiche |
| M3 | Pubblicare il client compatibile, previa autorizzazione |
| M4 | Verificare l'aggiornamento dei dispositivi |
| M5 | Acquisire backup e SHA corrente di `playlists.json` |
| M6 | Migrare il documento reale con autorizzazione specifica |
| M7 | Verificare propagazione, identità, ordine e offline |

Prima della migrazione persistente, il client compatibile deve leggere v1 senza riscriverlo automaticamente. Le operazioni tradizionali possono continuare a utilizzare v1; le nuove operazioni sui Set restano indisponibili fino all'attivazione esplicita di v2.

Questo evita che una semplice apertura dell'app provochi una migrazione non autorizzata.

### 4.3 Rollback

| Scenario | Procedura |
|---|---|
| Problema prima della migrazione | Ripristino applicativo ordinario |
| Problema subito dopo la migrazione, senza ulteriori modifiche | Ripristino autorizzato del documento v1 originale |
| Problema dopo modifiche ai Set | Conservare prima il documento v2 corrente |
| Necessità di tornare a un client v1 | Conversione esplicita mediante concatenazione ordinata dei Set, previa accettazione della perdita della struttura |
| Conflitto durante il ripristino | Arresto, nessuna sovrascrittura |

**Riserva fondamentale:** una playlist v2 con più Set non è rappresentabile integralmente in v1. È reversibile mediante conservazione del documento v2, non mediante semplice conversione inversa.

Per questo raccomando di mantenere un client compatibile con entrambi i formati come prima opzione di recupero.

Non introdurre un secondo documento sincronizzato permanentemente: produrrebbe due fonti concorrenti e aumenterebbe il rischio di divergenza.

## 5. Persistenza condivisa e offline

L'architettura attuale è riutilizzabile.

| Componente | Intervento previsto |
|---|---|
| `playlists.ts` | Validazione, serializzazione, migrazione e operazioni pure v2 |
| `playlists.schema.json` | Definizione formale dei formati supportati |
| `playlist-store.ts` | Compatibilità con il nuovo documento, stesso trasporto |
| `playlist-ui.ts` | Gestione Set, navigazione e copia locale |
| `preferences.ts` | Nessuna modifica contrattuale |
| Repertorio D61 | Nessuna modifica contrattuale |

### 5.1 Salvataggio

Restano validi D21, D24 e D62:

- Sessione amministrativa unica, volatile, massimo otto ore.
- GET autenticata e SHA del blob iniziale.
- Salvataggio esplicito dell'intero documento.
- PUT condizionato allo SHA.
- Nessun merge automatico, retry cieco o coda offline.
- Conservazione della bozza in caso di errore.
- Riconciliazione mediante rilettura in caso di risposta persa.

La granularità del conflitto resta l'intero `playlists.json`, non il singolo Set. È una limitazione accettabile per il modello amministrativo attuale.

### 5.2 Cache e aggiornamento

Il codice vigente in `playlist-ui.ts` utilizza copie pubbliche validate in localStorage, snapshot incorporato e applicazione differita degli aggiornamenti.

Occorre mantenere questo comportamento, introducendo una separazione delle copie persistenti incompatibili per versione, senza cancellare preventivamente quelle precedenti.

Un client v1 non può leggere v2: deve conservare l'ultima copia v1 valida, non sostituirla con una playlist vuota. Non deve poter sovrascrivere il documento remoto v2.

Il client v2 deve funzionare offline con l'ultima copia valida disponibile. La migrazione di una copia locale non costituisce autorizzazione alla migrazione remota.

## 6. Impatto sul lettore e sull'interfaccia

### 6.1 Contesto di navigazione

Attualmente `Place`, in `playlist-ui.ts`, identifica la posizione mediante playlist e indice.

Propongo di estendere il contesto con:

```typescript
type PlaylistPosition = {
  playlistId: string
  setId: string
  index: number
}
```

L'indice identifica l'occorrenza nel Set, non il brano in assoluto. Questo permette di distinguere due ripetizioni dello stesso SongRef.

La navigazione durante l'esecuzione deve utilizzare una sequenza stabile, evitando che un aggiornamento remoto modifichi improvvisamente il brano precedente o successivo.

### 6.2 Navigazione musicale

- Precedente e Successivo attraversano i confini dei Set.
- I Set vuoti vengono saltati durante la lettura.
- Le voci indisponibili mantengono il comportamento vigente.
- Ogni apertura applica le preferenze del SongRef, senza accumulare trasposizioni o avviare automaticamente l'autoscroll.
- Indietro riporta alla playlist mantenendo il contesto del Set.

La navigazione continua nel lettore è distinta dal riordino continuo Su/Giù.

### 6.3 Interfaccia indicativa

```text
‹ Playlist                         Modifica
Celebrazione
3 Set · 6 brani
Ingresso                           2 brani
  1. Brano A
  2. Brano B
Offertorio                         1 brano
  1. Brano C
Finale                             3 brani
  1. Brano D
  2. Brano A
  3. Brano E
```

Schema indicativo della consultazione, non specifica grafica definitiva.

Non è necessario introdurre una schermata separata per ogni Set. La visualizzazione raggruppata nella playlist riduce i passaggi durante l'esecuzione musicale.

La progettazione grafica definitiva rimane di competenza AC03.

### 6.4 Importazione ed esportazione

| Funzione | Formato |
|---|---|
| Esporta singola playlist | Documento v2 con una playlist e tutti i suoi Set |
| Esporta tutte | Documento v2 completo |
| Esporta bozza | Documento v2 validato, senza credenziali |
| Lettura di documenti v1 | Compatibilità e conversione controllata |

L'importazione interattiva non risulta implementata nella baseline. Non propongo di anticiparla dentro D65.

Il contratto v2 potrà essere utilizzato successivamente per recuperare le playlist provenienti dal precedente software, senza perdere la suddivisione in Set. Tale recupero rimane un'attività distinta dalla migrazione delle playlist già presenti in Chords Viewer.

## 7. Casi limite

| Caso | Comportamento atteso |
|---|---|
| Playlist senza Set | Valida, consultabile, modificabile |
| Set senza brani | Valido |
| Titoli identici | Ammessi, identità tramite UUID |
| UUID Set duplicato | Documento rifiutato |
| Brano ripetuto nello stesso Set | Tutte le occorrenze conservate |
| Brano ripetuto in Set differenti | Tutte le occorrenze conservate |
| Raccolta indisponibile | SongRef conservato |
| Spostamento verso Set vuoto | Trasferimento consentito |
| Spostamento oltre estremità playlist | Comando disabilitato |
| Eliminazione Set con brani | Conferma esplicita |
| Documento oltre 512 KiB | Salvataggio bloccato, nessun troncamento |
| Aggiornamento durante lettura | Differito al confine sicuro |
| Aggiornamento durante modifica | Bozza conservata, conflitto gestito |
| Documento remoto invalido | Ultima copia valida conservata |
| Versione futura sconosciuta | Nessuna scrittura o conversione implicita |
| Rollback repertorio | Playlist invariate, riferimenti rivalutati |
| Modifica CRD | SongRef invariato, contenuto aggiornato tramite repertorio |

## 8. Piano implementativo P01–P07

| ID | Blocco | Attività |
|---|---|---|
| P01 | Contratto dati | Schema v2, validatori, compatibilità v1, invarianti e fixture. |
| P02 | Migrazione e rollback | Conversioni controllate, verifica delle identità, backup e procedure. |
| P03 | Persistenza e sincronizzazione | Store, cache, conflitti, isolamento versioni e attivazione. |
| P04 | Editor e gestione Set | Creazione, rinomina, eliminazione, ordinamento e spostamento continuo. |
| P05 | Lettore e navigazione | Contesto Set, ripetizioni, cronologia, confini e preferenze. |
| P06 | Regressione integrata D45 | Candidato unitario, API simulate, browser, offline e packaging. |
| P07 | Distribuzione e migrazione reale | Client compatibile, attivazione dati e collaudo sui dispositivi. |

Raccomandata una PR implementativa unitaria per P01–P06, con sottoattività autonome secondo D71. P07 deve mantenere autorizzazioni distinte per pubblicazione e migrazione reale.

## 9. Matrice di accettazione T01–T27

| ID | Verifica | Tipo |
|---|---|---|
| T01 | Lettura valida v1 e v2 | Unitario |
| T02 | Rifiuto strutture e versioni invalide | Unitario |
| T03 | Migrazione con UUID playlist invariati | Unitario |
| T04 | Conservazione ordine e duplicati | Unitario |
| T05 | Conservazione riferimenti obsoleti | Unitario |
| T06 | Migrazione ripetuta senza duplicazioni | Unitario |
| T07 | Rollback con backup integro | Integrazione |
| T08 | Creazione, rinomina ed eliminazione Set | Browser |
| T09 | Ordinamento Set con contenuto invariato | Browser |
| T10 | Su/Giù all'interno del Set | Unitario/browser |
| T11 | Su/Giù attraverso i confini | Unitario/browser |
| T12 | Trasferimento verso Set vuoti | Unitario/browser |
| T13 | Navigazione lettore tra Set | Browser |
| T14 | Ripetizioni e cronologia corrette | Browser |
| T15 | Preferenze e autoscroll invariati | Regressione |
| T16 | Salvataggio remoto con SHA corretto | API simulata |
| T17 | Conflitto tra due amministrazioni | API simulata |
| T18 | Timeout, perdita risposta e logout | API simulata |
| T19 | Client v1 davanti a documento v2 | Compatibilità |
| T20 | Client v2 davanti a documento v1 | Compatibilità |
| T21 | Offline, riapertura e aggiornamento | PWA reale locale |
| T22 | Aggiornamento differito durante lettura | PWA |
| T23 | Esportazione singola e completa | Unitario/browser |
| T24 | Assenza credenziali persistenti | Sicurezza |
| T25 | Isolamento CRD, repertorio e preferenze | Regressione |
| T26 | Packaging e ricostruzione I03 | CI D45 |
| T27 | Collaudo Motorola e Samsung | Manuale reale |

Nessun test implementativo eseguito nel mandato di progettazione.

## 10. Regressione D45

La baseline contiene già le suite necessarie per estendere il collaudo senza introdurre nuove infrastrutture.

| Suite | Adeguamento |
|---|---|
| `playlists.test.mjs` | Schema, migrazione, invarianti e operazioni Set |
| `playlist-ui.test.mjs` | Editor, navigazione, esportazione |
| `playlist-pwa.test.mjs` | Compatibilità, concorrenza, cache e rollback |
| `shared-data-pwa.test.mjs` | Indipendenza playlist/preferenze |
| Suite repertorio P02–P04 | Conservazione contratti D61 |
| Suite editor CRD | Conservazione D73 |
| Suite release | Packaging e ricostruzione |

Comando conclusivo vigente:

```bash
npm run test:ci -- ARCHIVIO_UPSTREAM
```

Mantenere Node 24, Chromium e archivio upstream verificato I03.

Verificare le tre dimensioni già adottate: 360, 768 e 1280 px.

La PR deve rimanere Draft durante lo sviluppo e diventare Ready soltanto sul candidato completo. La CI deve verificare il candidato effettivo di integrazione e rivalidarlo al termine.

Non propongo modifiche ai workflow, riduzioni di copertura o nuovi servizi.

## 11. Evidenze, limiti e continuità

Fonti tecniche della progettazione: README, AGENTS, STATUS, governo, Issue #213, documenti 03, 17, 18 e 23, moduli playlist, lettore, persistenza, test e CI della baseline indicata.

Rischi residui: compatibilità dei client precedenti, perdita della struttura dei Set in un eventuale downgrade v1, gestione della cronologia con occorrenze ripetute e isolamento delle copie locali. Non costituiscono impedimenti alla progettazione, ma richiedono verifiche specifiche prima della migrazione.

Limiti del lavoro progettuale: analisi statica e progettuale. Nessuna consultazione diretta di AC03 effettuata; il raccordo UI resta da acquisire. Nessun test esecutivo, nessuna verifica sui dati reali delle playlist e nessuna modifica documentale remota.

Impatto sulla roadmap: D65 può essere predisposta come prossimo blocco funzionale dopo v0.8.3, senza anticipare importazione, multiutenza o altre evoluzioni.

Modello consigliato: Instant per ratifica e consolidamento. Rivalutare Medium durante l'integrazione UI e High soltanto qualora emergano criticità concrete di migrazione, integrità o rollback, previa autorizzazione esplicita.

## 12. Nota di consegna ad AC00 (successiva alla ratifica)

La presente trascrizione raccoglie il contenuto progettuale approvato D65-A–G. Le rappresentazioni interattive sono convertite in esempi testuali; i riferimenti allo stato di proposta sono raccordati alla ratifica intervenuta. Nessuna nuova decisione progettuale.

Daniele ha autorizzato il consolidamento documentale e l'implementazione unitaria P01–P06, come comunicato da AC00. AC02 attende il raccordo con la baseline documentale consolidata prima di iniziare l'implementazione, senza necessità di una nuova autorizzazione di Daniele. P07, merge applicativo, pubblicazione e migrazione reale restano esclusi dal presente atto.

Nessuna modifica GitHub o implementazione effettuata per questa consegna.

### Evidenza esecutiva AC02 — 1 gennaio 2027

Candidato verificato: `c0a284937e77da1f2fd26fc7489d0247f7121b8d`, PR #230 Draft. Trasferimento manuale tramite connettore, identità verificata con `git hash-object` sui cinque file:

- playlist-sets.ts: `89700479621d4e59ed11ea59a337921a2e27f5d8`
- playlists.ts: `397582977483dee0c3349f16d718ee8c09491088`
- collections.ts: `1935b17fcdbd10e6d9671bacdbb7035d107bf0ff`
- metadata.ts: `ce3bfb443b9ae01a3bd3bb1af33525e695b8802f`
- playlists.test.mjs: `eaffa2b0c59083d00206a756bafe654af4da859b`

Node 22.16.0: `node --experimental-strip-types --test playlists.test.mjs`: 8 PASS, 0 FAIL, 0 skip, 0 cancelled (670.890909 ms). Suite originale della head, quattro test v1 e quattro D65. TypeScript 5.8.3: `tsc --noEmit --strict --target es2022 --module esnext --moduleResolution bundler --allowImportingTsExtensions playlist-sets.ts playlists.ts collections.ts metadata.ts`: exit 0, nessuna diagnostica. Configurazione locale esplicita, non build applicativa. Nessuna correzione ulteriore necessaria per questo nucleo.

Evidenze unitarie positive per T01–T06 (copertura v2 invalidi da ampliare), componenti pure di T08–T12, T16–T17 (solo preparazione SHA), T19–T20 (lettura/rifiuto), T07 e T21 (solo backup/cache sintetici). Non equivalgono a verifiche integrate, browser, API o PWA. T13–T15, T18, T22–T26 restano da verificare. TypeScript applicativo e regressione D45 Node 24/Chromium non eseguiti. Nessun blocco P01–P06 dichiarato concluso. Nessun dato reale modificato; P07 escluso. Prossimo blocco: verifica statica store/UI e collaudo integrato.


### Evidenza acquisita da Daniele — TypeScript applicativo, 1 gennaio 2027

Clone Windows della head `22ed081f4c8aba66224261adce1863c402c975ae`, Node v24.22.3, `npm ci` riuscito (20 pacchetti installati, 0 vulnerabilità riportate). Daniele ha trasmesso il transcript PowerShell dei tre comandi `npx tsc --noEmit --target es2022 --moduleResolution bundler --module esnext --strict --skipLibCheck --allowImportingTsExtensions` rispettivamente su `playlist-store.ts`, `playlist-ui.ts`, `main.ts`: nessuna diagnostica, ritorno al prompt. Codici di uscita non acquisiti esplicitamente. Evidenza positiva acquisita, non esecuzione diretta AC02. Nessuna correzione TypeScript necessaria sulla base del transcript. Restano test comportamentali, browser, API, PWA e regressione D45; nessun criterio integrato dichiarato concluso. PR Draft, esclusioni invariate.


### Evidenze Windows acquisite da Daniele — build e browser, 1 gennaio 2027

Head `c745cf325492bcb844ee385f3f1f33e64cdd2879`: `npm run build:web` positivo (TypeScript e Vite, 31 moduli); `node playlist-ui.test.mjs` exit 1 per omissione playlist-sets.ts nella fixture. Correzioni 4bb6fab e 3cf182b: inclusione del modulo nella fixture PWA e nella ricostruzione ufficiale. Head `3cf182bef4976b96acc8b4c803cf9d8386df175c`: Node 24.22.3, Edge Chromium, entrambe le fixture compilate, `node playlist-ui.test.mjs` exit 0. Transcript Daniele: anteprima senza finestre native OK; D65 Set API, preferenze PWA/API, simulation, api e pwa OK a 360/768/1280. Evidenza acquisita, non esecuzione diretta AC02. Copertura positiva dei casi effettivamente esercitati dalla suite; non equivale a completamento T01–T26. Restano estensioni v2 PWA, conflitti/rollback e regressione D45 integrale con archivio I03. Nessun dato reale, merge o pubblicazione. PR Draft.


### Regressione D45 Windows — evidenze incrementali 1 gennaio 2027

Head dbef153af688d0a49d9b292b36b1fe8f361b7cf1: transcript Daniele positivo per npm test, test:web (P04-B01 risolto, 13/13), test:repertoire-sync, repertoire-store, repertoire-recovery, multi-web, playlist-ui. playlist-pwa v1 positivo a 360/768/1280; v2 interrotto per selettore v1 nella fixture. Correzione esclusivamente test ce1c89a95815233612de63cf03b267581a28b5d8: transcript Daniele `node playlist-pwa.test.mjs` exit 0, sei esecuzioni positive v1/v2 a 360/768/1280. Concorrenza, scadenza, logout, risposta persa, worker, snapshot e rollback applicativo sintetico; conservazione Set verificata nei PUT v2. Non equivale a rollback reale dei dati utente o copertura integrale T01–T26. Restano shared-data-pwa e blocchi release/packaging D45, verifica finale integrale e riconciliazione criteri. Nessun merge o pubblicazione.


### D45 — completamento incrementale Windows

Transcript Daniele, head a7f4a620af3ff8a2806940393ce897f037d41dd2: shared-data-pwa 3/3; release Node 13/13 e Python 5/5; gruppo pipeline/registri/recovery 70 pass, 3 skip POSIX (R2 symlink, P05-T05, PIPE04), zero fail; Pages/legacy recovery Python 13/13; I056 preflight OK; packaging I03 legacy/client-v1/client-v2, 11 file identici per ricostruzione, ZIP senza dati musicali, browser online/offline con server fermo OK per tutte e tre le configurazioni. Warning Vite dimensione chunk non bloccante. Tutti i 14 blocchi D45 acquisiti incrementalmente; manca esecuzione integrale sulla head definitiva e runner Linux per skip POSIX. Schema 2 del repertorio nel packaging non equivale a prova specifica di snapshot playlist v2. Riconciliazione T01–T26 ancora necessaria; P07/T27 esclusi. Nessun merge, pubblicazione o migrazione reale.


### Riconciliazione T01–T26 prima della regressione finale

Evidenze incrementali precedenti conservate. Nuove fixture non ancora eseguite: f223805 (T02/T07), 76ca086 (T08/T10/T23), 20d6733 e 18c1b56 (T14/T22), 1030117 e 0a4bc73 (T19). Revisione statica dei percorsi e delle asserzioni, non equivalente a collaudo.

| ID | Evidenza acquisita / residuo |
|---|---|
| T01 | Unitario v1/v2 positivo |
| T02 | Negativi unitari positivi precedenti; estensione v2 da eseguire |
| T03 | UUID playlist conservati, unitario positivo |
| T04 | Ordine e duplicati, unitario positivo |
| T05 | Riferimenti obsoleti, unitario positivo |
| T06 | Idempotenza v2, unitario positivo |
| T07 | Backup/cache sintetici positivi; multi-Set da eseguire |
| T08 | Browser positivo parziale; eliminazione non vuota da eseguire |
| T09 | Browser riordino Set positivo |
| T10 | Unitario positivo; browser interno da eseguire |
| T11 | Unitario/browser positivo |
| T12 | Unitario/browser positivo |
| T13 | Browser attraversamento Set positivo |
| T14 | Ripetizioni positive; cronologia v2 estesa da eseguire |
| T15 | Preferenze e regressione browser positive |
| T16 | API simulata positiva |
| T17 | Concorrenza API/PWA v1/v2 positiva |
| T18 | Risposta persa, scadenza, logout PWA positivi |
| T19 | Rifiuto unitario e cache v1 positivi; adattatore v1 su remoto v2 da eseguire; non build storico integrale |
| T20 | Client compatibile v1 positivo |
| T21 | PWA locale v1/v2 positiva |
| T22 | Worker differito positivo; refresh pubblico durante lettura da eseguire in browser API simulata |
| T23 | Singola v2 positiva; completa/bozza da eseguire |
| T24 | Controlli token/cache positivi |
| T25 | Regressioni domini positive incrementalmente |
| T26 | I03 packaging positivo incrementale; D45 finale e Linux residui |

T27/P07 esclusi. PR Draft fino a verifica del candidato. Nessuna autorizzazione di merge, pubblicazione o migrazione reale. Raccordo grafico AC03 non acquisito. Nessuna modifica applicativa in questo blocco. Eseguire comando D45 ufficiale su Windows con archivio I03 verificato; acquisire exit code e integrità percorsi protetti. Tre skip POSIX da verificare su Linux.

### Evidenze acquisite 1 gennaio 2027 — Windows
Head 56e642b: D45 inizialmente arrestata per CHROMIUM non impostato; ripresa con Edge: npm test positivo (P02 12/12, unitari 106/106, editor 30/30), test:web positivo, sync unitari 30/30 e IDB positivi; repertoire-sync-ui arrestato alla riga 112 (fromServiceWorker falso), riesecuzione isolata RS01–RS07 positiva, causa intermittente non dimostrata. T02/T07 estesi positivi. Playlist UI inizialmente arrestata su aspettativa cronologia errata; ba9b27a corregge esclusivamente fixture rispettando replaceState. Su tale head, transcript Daniele: node playlist-ui.test.mjs exit 0, 16 blocchi positivi incluse nuove verifiche T08/T10/T14/T19/T22/T23 a 360/768/1280. T19 adattatore legacy, non build storica; T22 refresh API simulato, worker differito acquisito separatamente. Matrice precedente aggiornata da queste evidenze; resta D45 integrale sul candidato e CI Linux. Nessun merge, pubblicazione o migrazione.

### Checkpoint P06 — regressione Windows e CI ufficiale
1 gennaio 2027, head 8651fb4d: D45 exit 1, primi sei blocchi positivi, inclusi RS01–RS07 (precedente intermittenza non riprodotta), P03, DB01–64 e multi-web. Settimo blocco: embedded playlist-ui.test.mjs, timeout 4000 ms su Simula accesso nell'iframe; stessa suite positiva isolatamente su ba9b27a, codice applicativo invariato. Causa non dimostrata; nessuna modifica o attenuazione delle asserzioni. Blocchi 8–14 non raggiunti in questa esecuzione, evidenze incrementali precedenti conservate. D45 finale non accettata. Workflow test-pr.yml supporta dispatch manuale con pr_number=230 anche in Draft, regressione integrale Ubuntu e rivalidazione base/head/merge. Baseline 5e13b13a invariata al controllo, PR mergeable. Prossimo atto: dispatch ufficiale sul candidato, acquisizione esito e riconciliazione riserve; nessun ulteriore collaudo Windows ridondante. T27/P07, merge e pubblicazione esclusi. Consultazione AC03 non acquisita.

### Checkpoint P06 — D45 Windows positiva, Linux negativa
Windows transcript 1 gennaio 2027, head 8651fb4d: CI REGRESSION OK, exit 0, 14/14 blocchi, gruppo pipeline 70/73 con tre skip POSIX; packaging e ricostruzione tre varianti positivi. Intermittenze precedenti non riprodotte, possibile contesa locale PM non dimostrata. CI manuale 53202461299 job 164752540100, head PR e7ec6ab, base 5e13b13a, merge corrente eb5609b3: primi sette blocchi positivi, playlist-pwa v1 tre risoluzioni positive; v2 360 fase snapshot/rollback fallisce, riga 317 reopenOffline, atteso Lista M04 A, osservato B, worker waiting e due cache (integrity 2 !== 1), timeout 30000 ms. Blocchi successivi e rivalidazione non eseguiti. Non attribuire a carico Windows; causa non determinata. Nessuna correzione applicativa o riduzione test. P06 sospesa limitatamente a diagnosi integrità rollback; richiedere High a Daniele prima di intervento. PR Draft, nessun merge/pubblicazione/migrazione. Consultazione AC03 non acquisita.

### Diagnosi e correzione circoscritta rollback PWA — 1 gennaio 2027

Daniele ha autorizzato High esclusivamente per la diagnosi e correzione dell'anomalia CI 53202461299, con PR Draft ed esclusioni P07/T27, merge, pubblicazione e migrazione reale confermate. Ripresa dalla head e477e4ab0b0124ddbe8c2cd8a63785115ecb32c5, base 5e13b13abc3859ddce9b5a36efba633b7cb5f53f.

**Causa tecnica dimostrata nella fixture.** Il codice originario di `playlist-pwa.test.mjs` attendeva tre condizioni asincrone del service worker tramite `waitForFunction(async ...)`: l'implementazione della versione bloccata Playwright 1.66.1 verifica la truthiness del risultato immediato (Promise), non il booleano risolto. Prova diretta con Chromium: `waitForFunction(async()=>false,undefined,{timeout:1000})` risolve `false` in 31 ms, senza continuare il polling. Anche la barriera `activation` poteva quindi terminare mentre il worker precedente era attivo e il rollback ancora waiting. Il log CI mostra esattamente B e due cache (B e rollback A), active activated/waiting installed, non una perdita di dati o una sostituzione di snapshot errata a worker A attivo.

**Riproduzione controllata:** prova circoscritta con `web/sw.js` originale, due build sintetiche, stesso URL e scope, un client B controllato ancora aperto. Worker A waiting, due cache; vecchia barriera terminata con false; riapertura prematura offline servita dal worker B. Chiusi i client B e osservata l'attivazione effettiva da una pagina fuori scope: active activated, waiting/installing null, unica cache A; riapertura offline servita dal worker A. Riproduzione diretta del meccanismo e del sintomo CI, non replica temporale esatta della singola corsa storica. Nessuna evidenza che richieda una modifica del worker o dell'applicazione.

**Correzione:** solo `playlist-pwa.test.mjs` (blob locale verificato `3c40e33e82b7378edb3fccf8e1df8f8f00a65c16`). Polling esplicito, sonda `page.evaluate` realmente attesa; prima di chiudere i client verifica active activated, waiting installed, installing assente e precisamente entrambe le cache attese; a client chiusi verifica active activated, nessun worker waiting/installing e unica cache della revisione prevista. Timeout preesistenti (6000 ms per attesa iniziale; 30000 ms per rollback/attivazione), nessun retry della navigazione, nessun aumento dei timeout o attenuazione delle asserzioni di snapshot, chiavi/cache, byte hash, segreti, concorrenza, preferenze, rollback, v1/v2 o tre viewport. Nessun cambiamento a `web/sw.js`, `web/offline.js`, applicazione, workflow, dipendenze o dati.

**Verifica diretta AC02:** Linux locale separato dal runner ufficiale, Node 24.24.0, `npm ci` riuscito, Playwright 1.66.1 (versione del lock), Chromium 158.0.8127.0 (binario temporaneo, non quello della CI 161.0.8219.4), `node --check playlist-pwa.test.mjs` e `git diff --check` positivi. `CHROMIUM=<binario locale> node playlist-pwa.test.mjs`: 6/6 PASS (v1/v2 a 360/768/1280 px), exit 0, incluso il caso CI v2 360 precedentemente fallito. Percorsi protetti puliti. D45 Windows integrale precedente conservata, nessuna nuova ripetizione Windows richiesta. Non equivale alla CI D45 ufficiale sul candidato aggiornato; T21/T22, rollback e integrità confermati nella suite mirata, T25/T26 e chiusura P06 subordinati al nuovo esito integrale Linux e alla rivalidazione del candidato.

**Rischio trasversale da segnalare ad AC00:** sono presenti callback asincrone `waitForFunction` anche in fixture preesistenti (ad es. repertoire-sync-ui, pwa-test-fixture, release-update). Non corrette nel presente mandato; la causa delle precedenti intermittenze Windows e D67 non si considera dimostrata per tali suite. Nessuna riduzione della copertura D45 né modifica dei workflow. Rientro a Instant consigliato: diagnosi e correzione D65 concluse; prossimo atto consentito, nuova CI ufficiale integrale Draft con `pr_number=230`, verifica del candidato effettivo e rapporto conclusivo solo se positivo. Esclusioni e riserve T19/AC03 restano invariate.

### Raccordo AC03 e completamento A01 — 2 gennaio 2027

AC00 ha comunicato il raccordo consultivo favorevole AC03 sulla head 083e1e8c3dbb2067cc75d60810b600388095d0a0 e disposto A01 nel mandato vigente; F01–F03 differite. CI 53205756613 positiva sul precedente candidato (14/14 D45, 73/73 pipeline, PWA 6/6); riserve T19/T22/T26 come nella descrizione PR. A01: commit 43fddfc e 2ef1131, nomi contestuali per Set e occorrenze, sezioni nominate mediante aria-labelledby, aggiornamento alla rinomina, simboli e operazioni invariati. Verifiche browser mirate integrate nelle tre risoluzioni della suite esistente; esecuzione non ancora acquisita. PR Draft fino a nuova D45 ufficiale e rivalidazione. Nessuna ripetizione Windows, modifica dati, merge, pubblicazione o P07/T27. Instant.


## P07 — Preparazione AC00, 2 gennaio 2027
Daniele accetta tecnicamente P01–P06 con limiti T19 (adattatore, non build storica), T22 (prove separate), T26 (I03 senza ricostruzione specifica snapshot playlist v2). #230 squash 96e44d00c1aa12e57cad797ec15974ebc0c1a917, albero identico al merge candidato 1253cc265f4d844aa6f0be974b64bdccb45a359f, CI 53222758821 positiva; A01 conclusa, F01–F03 differite. Segnalazione fixture asincrone conservata, nessuna nuova assegnazione. P07 preparazione autorizzata ad AC00, non pubblicazione o migrazione.

### Baseline dati osservata
- playlists.json v1, blob 09848573d0de148173971d2c1ec2543ac7bcb616: 2 playlist, rispettivamente 4 e 8 riferimenti; preferences.json v1, blob 7cb4a67391271358d276810ef768653364ba3896, 1 voce.
- repertoire-data 6e8b6e6afc9654d3f91a29c7ff1c04d38886b04f, manifest schema 2 rev11, sorgente 23fcc2b48be671cf1409b8962e7f6c240a11eda1, snapshot snapshots/11/repertoire.json, SHA256 dichiarato 46d507d2931bbdbbf8390a63f737c957b74c88f9d66661e22507e2b0833e175e, 367070 byte. Hash snapshot non ricalcolato in questa preparazione.
- Produzione v0.8.3, nessuna scrittura dati. Baseline osservata non sostituisce il backup immediatamente precedente alla migrazione.

### Sequenza e gate
1. M3: previa autorizzazione specifica, fissare main e repertoire-data live, sharedCommit, sourceRevision, hash SHA256 effettivi dei tre input e versione v0.8.4; verificare selezione con official.yml. Dispatch esplicito main, publish=true solo autorizzato; regressione, packaging, browser e rivalidazione refs obbligatori. Conservare v1. Verificare release pubblicata e acquisizione client.
2. M4: Daniele verifica Motorola Edge 60 Neo e Samsung Tab S9 FE online/offline, aggiornamento worker dopo chiusura client, playlist v1 leggibili con ordine e ripetizioni, navigazione, preferenze, autoscroll, editor CRD; comandi Set indisponibili prima di v2. Nessuna riscrittura automatica. Identificare e aggiornare altri client amministrativi prima di M6. Arresto se client obsoleto o stato incerto.
3. M5: immediatamente prima di M6, sospendere modifiche concorrenti, acquisire copia byte-identica privata del v1, commit/blob SHA e SHA256, verificare leggibilità e ripristinabilità; conservare anche riferimento alla versione applicativa precedente. Non pubblicare copie supplementari. Backup effettivo non ancora eseguito.
4. M6: solo autorizzazione specifica. Convertire ogni playlist in un Set 1 con UUID nuovo e unico, preservare ID/titolo/ordine playlist e sequenza completa SongRef inclusi duplicati/indisponibili; confronto strutturale e validazione schema v2 prima della scrittura. PUT/commit condizionato allo SHA corrente; stop su conflitto o esito incerto, rilettura prima di ogni retry. Verificare remoto e diff limitato a playlists.json; preferenze, CRD e registri invariati. Nessun recupero playlist storiche in questo atto.
5. M7/T27: verificare propagazione su entrambi i dispositivi, identità/ordine, offline e riapertura, Set vuoti, creazione/rinomina/riordino/rimozione e attraversamento confini, ripetizioni, navigazione/ritorno, esportazione e accessibilità A01. Operazioni mutanti solo su fixture o dati di prova esplicitamente autorizzati, con ripristino verificato. Verificare refresh durante lettura e worker differito nel collaudo; distinguere limiti T19/T22/T26 da difetti reali. Nessuna accettazione implicita; Daniele pronuncia esito finale.

### Recupero
Prima di M6: mantenere v1 e ripristinare client precedente solo previa autorizzazione mediante procedura ufficiale, senza riscrivere storia. Dopo M6 senza modifiche: ripristino byte-identico v1 con SHA corrente e verifica propagazione, previa autorizzazione. Dopo modifiche v2: salvare prima v2 corrente e privilegiare client compatibile; ritorno a v1 mediante concatenazione perde struttura, richiede decisione esplicita. Non sovrascrivere conflitti; sospendere e riconciliare. T26: non assumere che packaging I03 dimostri ricostruzione v2; prima di eventuale pubblicazione con snapshot v2 richiedere verifica mirata. T19: non assumere sicurezza di scrittura di build storiche; aggiornare tutti i client amministrativi. P07/T27 non conclusi.


### M3 — Pubblicazione ufficiale, 2 gennaio 2027
Daniele autorizza M3 dalla baseline cf0122abbc453f6990b04ea71622c580d8ec9d66, senza migrazione v2 o modifiche dati. Run [53227001687](https://github.com/dannyb78/accordi/actions/runs/53227001687), build 164830880741 e deploy 164836709937 SUCCESS. Selezione immutabile conforme, D45 CI REGRESSION OK, D65 Set API 3/3, PAGES-BROWSER OK, PAGES-SITE OK (11 file), release.json SHA256 bf9babb8992500e39e7822811173daea1725c65b9b9974c3b53d3eee84bb9254; deployment esatto della revisione applicativa alle 01:21:32 UTC. Repertoire-data 6e8b6e6afc9654d3f91a29c7ff1c04d38886b04f rev11, playlist v1 blob 09848573d0de148173971d2c1ec2543ac7bcb616 e preferenze blob 7cb4a67391271358d276810ef768653364ba3896 invariati dopo deploy. Evidenza distribuzione da workflow, release.json pubblico non verificato indipendentemente. M3 conclusa; M4 da acquisire su Motorola e Samsung: versione aggiornata, due playlist e 12 riferimenti, ordine/navigazione, preferenze/autoscroll, editor CRD, offline, assenza riscrittura v2 e comandi Set indisponibili. Verifiche non mutanti. M5 backup effettivo non ancora eseguito; M6 esclusa fino a specifica autorizzazione. P07/T27 e accettazione funzionale aperti.


### M4–M6 — 2 gennaio 2027
Daniele accetta M4 senza riserve (14/14 PASS Motorola e Samsung), conferma modifica intenzionale preferenze e aggiornamento client amministrativi, autorizza M5/M6 e consolidamento. Backup Git immutabile 7f9d190d8e2bccc2eecea88a9e8cdd8cf615146a, blob v1 09848573d0de148173971d2c1ec2543ac7bcb616, confronto Base64 identico alla baseline pubblicata; nessuna copia supplementare, SHA256 già verificato in M3, non ricalcolato qui. M6 commit abafad8381663e92a5ee004c7924b4dbc8e77ed3, update ref nonforce con expected SHA, diff solo playlists.json, candidato validato per struttura e conversione inversa identica, rilettura remota v2 blob 199de7592b75dd3ca9bd3c44fe272425ae9735bb: 2 playlist, 2 Set 1, 4+8 SongRef, UUID playlist/titoli/ordine preservati. Nuovi UUID Set unici assegnati una volta. Preferenze fa079963403a3a7c4477c7d442648a98de7ca890 e repertoire-data 6e8b6e6afc9654d3f91a29c7ff1c04d38886b04f invariati. M5/M6 concluse; M7/T27 propagazione e collaudo reale da acquisire. Nessuna nuova pubblicazione. Test mutanti persistenti ulteriori richiedono autorizzazione specifica; usare bozze annullate per prove non persistenti. Limiti T19/T22/T26 conservati.


## D65 — Chiusura M7/T27 e accettazione funzionale (2 gennaio 2027)

Daniele, 2 gennaio 2027: accettazione funzionale D65/v0.8.4 senza riserve bloccanti, mantenimento in produzione; P07/M7/T27 conclusi. Limiti T19/T22/T26 preservati. Nessun nuovo mandato implementativo.

Prima sessione dichiarata da Daniele: 22/22 PASS su Motorola Edge 60 Neo e Samsung Tab S9 FE. Seconda sessione V01–V09: 9/9 PASS, V06 con osservazione non bloccante. Fixture TEST D65 autorizzata; creazione d4c75df2, modifica 88061569, riordino eadffbee. V05 inizialmente divergente per passaggio manuale omesso, riconciliata: Set B (1), Set A (3), spostamento valido in direzione opposta a quella proposta, UUID e tutti i SongRef preservati. V07/V08 positivi dichiarati. V09 verificato direttamente: main 23d634b5f1cd6afed5b04e6b02499031ae50810c, blob playlists.json 199de7592b75dd3ca9bd3c44fe272425ae9735bb, Base64 identico alla baseline 48dd7bd68d1a08b4cf7f43787ff74ee5c2be0300, diff complessivo vuoto; preferenze e repertoire-data invariati.

V06: client amministrativo aperto acquisisce dopo chiusura/riapertura; client offline non autenticato al ritorno online acquisisce dopo refresh manuale. Nessun aggiornamento automatico osservato; causa non accertata. Non equivale a prova specifica di refresh durante lettura o worker differito reale: T22 resta con evidenze separate. T19 adattatore legacy, non build storica; T26 packaging I03 non specifico snapshot v2, verifica mirata prima di futura pubblicazione con v2. Nessuna nuova pubblicazione. Future evoluzioni in roadmap, non autorizzate all'implementazione.

## Recupero playlist storiche R01–R07 — 2 gennaio 2027

R01: trascrizione acquisita dalla chat originaria (14 screenshot del 31 dicembre 2026), non riverificati direttamente da AC00. R02–R04: 6 playlist, 22 Set, 172 inserimenti; rimosso duplicato Come fuoco vivo in Pasqua 2024 veglia, Unknown Song associato a Il Signore è vivo. Daniele conferma Santo (come fuoco vivo).crd per Cresime 2025/2026 e equivalenza Il Signore ci ha salvato con Se conoscessi il dono di Dio (UUID fa7f9d54-3cd1-46cd-b51e-06ad42731f51). Secondo UUID assente nel registro a 32048cde; allineamento CRD separato, riserva diritti non sciolta. Natale 2026 conserva sequenza corrente e UUID playlist/Set; test OK esclusa su disposizione Daniele.

R05–R06: candidato approvato da Daniele; SHA256 dichiarato nel checkpoint 025ef8cbb9fcae75145050868f08205abb06da23abde881842da39b740015244. Controlli diretti: 28 UUID distinti, 172 riferimenti risolti nello snapshot rev11, sequenza Natale identica. Backup immutabile main 32048cdeabd53c4d13cf4940d05c18e506b7627b, blob 199de7592b75dd3ca9bd3c44fe272425ae9735bb, confronto Base64 positivo. Aggiornamento condizionato al blob SHA, commit dd28d19e4dc9fdf81896605a372b85fc657d360e, solo playlists.json, blob 79070ac88e5737289ace9f5e6a6cec8f8735112c; rilettura identica al candidato. Preferenze fa079963403a3a7c4477c7d442648a98de7ca890 e repertoire-data 6e8b6e6afc9654d3f91a29c7ff1c04d38886b04f invariati. Nessun rollback necessario. Ripristino futuro solo previa autorizzazione e verifica concorrenza, preservando eventuali modifiche successive.

R07: Daniele attesta 6/6 PASS (playlist, Set, ordine, Natale 2026, navigazione, assenza test OK). Verifica remota finale positiva. Conteggi playlist/Set/inserimenti: San Francesco 2022 1/7, Pasqua 4/30, Natale 3/25, Matrimoni 5/37, Cresime 4/34, Comunioni 5/39 (prima cifra Set, seconda inserimenti). Nessuna run push: test-pr solo PR, repertoire filtra percorsi repertorio, official solo dispatch. Nessun skip ci o dispatch aggiuntivo. Limiti: nessuna nuova suite applicativa completa; esecuzione del validatore ufficiale e ricalcolo hash riportati nel checkpoint precedente, non indipendentemente dimostrati dai risultati strumentali acquisiti. Controlli strutturali e integrità remota direttamente acquisiti. Recupero concluso, nessuna nuova pubblicazione.
