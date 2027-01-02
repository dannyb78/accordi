# #76 rev.1 — Contratto integrale importazione singolo CRD (v0.8.5)

Consolidamento documentale AC05, 2 gennaio 2027. Autorità Daniele; conferente AC00. Baseline progettuale eba1e3f46c0fedb695f537e83bd1a20aa84aa9e3; baseline consolidamento e28f987399605e7864e0449289a6382548b2ae6b.

## Decisioni vigenti e regola di lettura

Daniele ha approvato esplicitamente tutte le opzioni A del rapporto progettuale #76 rev.1:

| ID locale | Decisione approvata |
|---|---|
| D01 | Creazione diretta su main e distribuzione automatica |
| D02 | Anteprima in sola lettura; modifica successiva tramite editor D73 |
| D03 | Blocco dei duplicati byte-identici nella stessa raccolta, senza eccezione di conferma |
| D04 | CRD, CHO, CHOPRO e CHORDPRO |
| D05 | Accettazione del rischio residuo di concorrenza con controlli e arresto |

Il rapporto integrale sottostante è conservato senza riscrittura per tracciabilità. Le decisioni sopra prevalgono sulle formulazioni propositive, alternative e richieste di approvazione storiche: in particolare §4.1 (estensioni approvate), §4.4 (blocco obbligatorio), §4.8 (rischio accettato), §5 (alternativa A), §10 e §11 (decisioni acquisite). P01–P04 conclusi; nessun test eseguito, nessun parere specialistico esterno acquisito. I01–I06 autorizzati da Daniele nel successivo raccordo conclusivo AC00 in fondo al documento; I07 riservato. Nessuna nuova progettazione. Autorizzazione Daniele del 2 gennaio 2027 limitata a consolidamento integrale, branch e PR documentale, senza merge o pubblicazione. Raccordo con [governo](25_governo.md) e [STATUS](STATUS.md).

## Rapporto progettuale originale (storico, da leggere con le decisioni vigenti sopra)

# **AC05 → AC00 | Importazione singolo CRD – v0.8.5**

**Mandato #76, rev.1 – Progettazione funzionale e tecnica**\
Data: 2 gennaio 2027\
Autorità: Daniele\
Baseline assegnata: `eba1e3f46c0fedb695f537e83bd1a20aa84aa9e3`

## **1. Presa in carico e indirizzo progettuale**

Il mandato conferito in questa chat rende operativa la proposta contenuta in `docs/25_governo.md`. Le indicazioni documentali precedenti al conferimento sono da considerarsi storiche.

D73 risulta definitivamente accettato. L'editor CRD costituisce quindi una base funzionale e tecnica consolidata da riutilizzare.

La soluzione proposta per v0.8.5 si fonda su quattro principi:

- Importare un solo file per operazione, senza sovrascrivere brani esistenti.
- Riutilizzare anteprima, validazione conservativa e autenticazione dell'editor.
- Delegare la registrazione del nuovo UUID alla pipeline vigente, senza generarlo nell'applicazione.
- Distinguere il caricamento su GitHub dalla distribuzione e dalla disponibilità effettiva del brano nel repertorio.

Non sono previste nuove dipendenze, servizi, modifiche ai formati dati o anticipazioni delle funzionalità offline future.

### **Stato ufficiale verificato**

| Elemento                         | Stato                                  |
| -------------------------------- | -------------------------------------- |
| Main live                        | `eba1e3f4`, coincidente con il mandato |
| Produzione documentata           | v0.8.4                                 |
| Repertoire-data live             | `c2f887b0`                             |
| Revisione repertorio documentata | 12, schema 2                           |
| Issue #76                        | Aperta                                 |
| PR aperte                        | Nessuna                                |
| D73                              | Concluso e accettato                   |

Non emergono interferenze con PR operative concorrenti. La lista live dei workflow non è risultata accessibile attraverso il relativo endpoint, ma il codice del workflow repertorio è stato acquisito direttamente dalla baseline.

## **2. P01 – Riutilizzo dei contratti esistenti**

L'importazione deve essere una nuova modalità di acquisizione del sorgente, non un secondo editor indipendente.

| Componente                | Riutilizzo previsto                                   |
| ------------------------- | ----------------------------------------------------- |
| `editor-source.ts`        | Decodifica UTF-8 e conservazione dei byte             |
| `reader-render.ts`        | Anteprima condivisa con il lettore                    |
| `metadata.ts`             | Titolo, artista e tonalità                            |
| `editor-ui.ts`            | Componenti di anteprima e protezione della bozza      |
| `playlist-store.ts`       | Sessione amministrativa D21                           |
| `editor-github.ts`        | Principi di verifica identità e confinamento percorsi |
| `repertoire-pipeline.mjs` | Registrazione UUID e pubblicazione                    |
| Loader repertorio         | Acquisizione e attivazione sicura                     |

**Vincolo tecnico importante:** l'attuale trasporto dell'editor accetta esclusivamente aggiornamenti CRD con SHA del blob esistente. Non consente la creazione di nuovi file.

Questo comportamento deve essere preservato. L'importazione richiederà un'operazione distinta di creazione, con controlli specifici, senza rendere facoltativo lo SHA nel percorso di aggiornamento dell'editor.

## **3. P02 – Contratto funzionale proposto**

### **3.1 Accesso alla funzione**

Propongo il pulsante **Importa brano** nella Libreria, visibile esclusivamente durante una sessione amministrativa valida e online.

La Libreria è la sede più coerente perché l'importazione aggiunge un nuovo elemento al catalogo, mentre Modifica interviene su un brano già identificato.

### **3.2 Flusso utente**

Schema funzionale proposto

**Libreria**

Importa brano

**1. Selezione file**

**Esercizio.crd**

Singolo file locale

**2. Destinazione**

Pacchetto / Raccolta

**3. Anteprima e validazione**

## **Esercizio**

Anteprima sintetica

Do　　　 Sol

Testo di esempio

&#x20;Formato valido

&#x20;Destinazione disponibile

**4. Conferma**

Nome file, raccolta, diritti di distribuzione ed effetti della pubblicazione automatica.

Annulla

Importa

**Caricato su GitHub**

Registrazione e distribuzione in attesa

### **3.3 Comportamento dell'anteprima**

Propongo un'anteprima non modificabile nella prima versione dell'importazione.

Il file viene importato fedelmente; eventuali modifiche musicali o testuali potranno essere eseguite attraverso l'editor D73 dopo la registrazione del brano.

Questo evita di duplicare la gestione delle bozze e mantiene chiaramente distinte importazione e modifica.

### **3.4 Destinazione**

Il selettore deve mostrare esclusivamente raccolte attive, comprese nello scope ufficiale e appartenenti a pacchetti attivi.

La raccolta corrente può essere preselezionata, ma deve essere sempre esplicitamente visibile prima della conferma. Nessuna creazione di raccolte o cartelle personalizzate.

## **4. P03 – Contratto tecnico**

### **4.1 Formato, codifica e limiti**

Per mantenere la compatibilità con D73 propongo i seguenti vincoli.

| ID   | Elemento        | Contratto proposto                                                            |
| ---- | --------------- | ----------------------------------------------------------------------------- |
| IM01 | Formato         | Singolo file ChordPro testuale                                                |
| IM02 | Estensioni      | `.crd`, `.cho`, `.chopro`, `.chordpro`, senza distinzione maiuscole/minuscole |
| IM03 | Destinazione    | Estensione canonica `.crd`                                                    |
| IM04 | Codifica        | UTF-8 valido, con o senza BOM                                                 |
| IM05 | Dimensione      | Massimo 1 MiB                                                                 |
| IM06 | Lunghezza       | Massimo 1.600 righe                                                           |
| IM07 | Contenuto       | Non vuoto, privo di byte nulli                                                |
| IM08 | Fedeltà         | Conservazione integrale dei byte originali                                    |
| IM09 | Interpretazione | Parser e renderer esistenti                                                   |

I limiti dimensionali proposti sono coerenti con quelli dell'editor, così da evitare l'importazione di brani successivamente non modificabili.

File con codifiche differenti vengono rifiutati con una spiegazione comprensibile. Nessuna conversione silenziosa, normalizzazione dei terminatori di riga o bonifica automatica.

Le estensioni alternative sono una proposta progettuale, non un ampliamento già approvato.

### **4.2 Validazione musicale**

Occorre distinguere due categorie di anomalie.

| Anomalia                     | Comportamento                    |
| ---------------------------- | -------------------------------- |
| Codifica non valida          | Bloccante                        |
| File vuoto                   | Bloccante                        |
| Limiti superati              | Bloccante                        |
| Percorso non sicuro          | Bloccante                        |
| Destinazione non autorizzata | Bloccante                        |
| Accordo non riconosciuto     | Avviso                           |
| Titolo assente               | Nome file come titolo            |
| Artista assente              | Campo omesso                     |
| Tonalità assente             | Campo omesso                     |
| Direttive non riconosciute   | Comportamento del parser vigente |

Il contenuto deve essere sempre trattato come dato non attendibile, mai eseguito come HTML o script.

### **4.3 Nome e percorso del file**

Il nome originale viene proposto all'utente, con possibilità di modificare il nome di destinazione prima dell'importazione.

Il percorso fisico viene costruito dall'applicazione utilizzando esclusivamente la radice della raccolta acquisita dai registri Git autorevoli.

Esempio sintetico:

Alba.chordpro

songs/raccolta/Alba.crd

Il nome deve essere compatibile anche con Windows, privo di separatori, caratteri di controllo, segmenti riservati e sequenze utilizzabili per uscire dalla raccolta.

Nessuna rinomina automatica del file in caso di collisione.

### **4.4 Gestione dei duplicati**

Il contratto dati vigente stabilisce che copie e omonimi possono avere identità distinte. Pertanto il titolo non può essere utilizzato come identificativo univoco.

Propongo questa politica:

| Caso                                          | Comportamento                             |
| --------------------------------------------- | ----------------------------------------- |
| Stesso percorso già esistente                 | Blocco                                    |
| Nome equivalente per maiuscole/minuscole      | Blocco prudenziale                        |
| Contenuto byte-identico nella stessa raccolta | Avviso e blocco predefinito               |
| Stesso titolo, contenuto differente           | Avviso, importazione esplicita consentita |
| Stesso brano in altra raccolta                | Avviso, importazione consentita           |
| Percorso precedentemente ritirato             | Consentito se libero, con nuovo UUID      |
| Duplicato rilevato dopo la conferma           | Arresto senza sovrascrittura              |

Il confronto deve considerare anche i file presenti su GitHub ma non ancora distribuiti nello snapshot locale.

Non propongo algoritmi di riconoscimento musicale, confronti fuzzy o deduplicazione automatica: sarebbero sproporzionati rispetto alla funzionalità richiesta.

### **4.5 Identità e registrazione UUID**

La pipeline esistente è già predisposta per individuare nuovi CRD, registrarli e pubblicare lo snapshot.

Il flusso deve quindi rimanere:

**Importazione CRD**

Nuovo file su main

**Pipeline repertorio**

Registrazione nuovo UUID

**Pubblicazione schema 2**

Manifest e snapshot verificati

**Acquisizione PWA**

Attivazione al confine sicuro

**Brano disponibile**

SongRef definitivo, editor e playlist utilizzabili

L'applicazione non deve generare UUID provvisori, modificare direttamente `song-ids.json` o aggiungere brani artificialmente al catalogo attivo.

Non è opportuno riutilizzare l'overlay D73 per un brano nuovo: manca ancora il SongRef definitivo.

### **4.6 Diritti e autorizzazioni**

Questo è il principale requisito funzionale riservato a Daniele.

`LICENSING.md` distingue la licenza del software dai diritti sulle opere musicali. Inoltre, il caricamento sotto `songs/` su main può attivare automaticamente la distribuzione.

La conferma proposta deve quindi essere esplicita:

## **Conferma importazione**

File

**Esercizio.crd**

Destinazione

**Raccolta selezionata**

Il file sarà caricato sul repository GitHub e potrà essere distribuito automaticamente nel repertorio ufficiale.

Confermo di disporre delle autorizzazioni necessarie al caricamento, all'utilizzo e alla distribuzione del contenuto.

Importa e distribuisci

Bozza dell'interfaccia, non operativa.

La conferma non costituisce una verifica legale automatica dei diritti, ma rende esplicita la responsabilità dell'operazione.

Se l'utente dispone soltanto del diritto di utilizzo personale, non può procedere con questo flusso. L'importazione privata rimane fuori perimetro.

### **4.7 Autenticazione**

Riutilizzare integralmente D21:

- Sessione amministrativa valida.
- Token volatile e mai persistito.
- HTTPS e repository ufficiale.
- Nessuna estensione dei permessi senza autorizzazione.
- Nessuna nuova richiesta di autenticazione se la sessione è ancora valida.

La scadenza della sessione deve bloccare la scrittura, senza perdere il file già selezionato finché la schermata rimane aperta.

### **4.8 Persistenza e concorrenza**

Propongo di utilizzare la Contents API di GitHub con un'operazione dedicata alla sola creazione.

| Operazione                     | Editor D73            | Importazione #76         |
| ------------------------------ | --------------------- | ------------------------ |
| Oggetto                        | CRD esistente         | Nuovo CRD                |
| SHA blob nella richiesta       | Obbligatorio          | Assente                  |
| Sovrascrittura                 | Condizionata allo SHA | Vietata                  |
| UUID                           | Esistente             | Assegnato dalla pipeline |
| Registri modificati dal client | No                    | No                       |
| Destinazione                   | main                  | main                     |

Prima della scrittura occorre acquisire una revisione coerente dei registri, verificare la destinazione e controllare l'assenza del percorso.

Dopo la scrittura occorre verificare commit, percorso e byte effettivi.

La richiesta di creazione senza SHA deve fallire se nel frattempo è stato creato un file allo stesso percorso. Tale proprietà dovrà essere verificata esplicitamente durante il collaudo.

**Rischio residuo:** il controllo dei registri e la creazione del file non costituiscono un'unica transazione atomica. Una modifica concorrente della configurazione delle raccolte potrebbe intervenire tra preflight e scrittura.

Il contratto proposto prevede rilevazione della divergenza, arresto e riconciliazione, senza rollback automatico. L'accettazione di questo rischio per la nuova funzionalità richiede valutazione specifica; D72 non viene estesa implicitamente.

### **4.9 Stati dell'importazione**

| Stato                        | Significato                                 |
| ---------------------------- | ------------------------------------------- |
| File selezionato             | Nessuna scrittura                           |
| Validazione completata       | Importazione consentita                     |
| Caricamento in corso         | Richiesta inviata                           |
| Esito non confermato         | Verifica remota necessaria                  |
| Caricato su GitHub           | Sorgente confermato                         |
| In attesa di distribuzione   | UUID o snapshot non ancora acquisiti        |
| Distribuzione non confermata | Pubblicazione non verificabile              |
| Disponibile nel repertorio   | Snapshot attivo contenente il nuovo SongRef |

Non si deve dichiarare fallita la pubblicazione soltanto perché la sincronizzazione non è ancora avvenuta.

Nessun nuovo monitoraggio dei workflow è necessario nella v0.8.5.

### **4.10 Offline**

Propongo di mantenere il comportamento coerente con D73.

| Condizione                   | Comportamento                                          |
| ---------------------------- | ------------------------------------------------------ |
| Applicazione già offline     | Importa non disponibile                                |
| Perdita rete dopo selezione  | File conservato in memoria                             |
| Riconnessione                | Nuovo accesso D21 se necessario                        |
| Perdita rete durante PUT     | Esito incerto, verifica prima di riprovare             |
| Chiusura applicazione        | File temporaneo perso                                  |
| Importazione già distribuita | Brano disponibile offline secondo il contratto vigente |

Nessuna coda persistente, importazione differita o caricamento automatico alla riconnessione.

### **4.11 Recupero e rollback**

Occorre distinguere quattro situazioni.

| Situazione                              | Recupero                                                  |
| --------------------------------------- | --------------------------------------------------------- |
| Errore prima della scrittura            | Correzione e nuovo tentativo esplicito                    |
| Esito PUT incerto                       | Verifica del percorso e dei byte remoti                   |
| CRD caricato, pipeline non completata   | Conservazione del sorgente e diagnosi della distribuzione |
| Importazione confermata ma da annullare | Procedura amministrativa autorizzata separatamente        |

Dopo la registrazione UUID, un eventuale annullamento dovrà rispettare il contratto di ritiro dell'identificativo, preservando eventuali riferimenti già creati.

Il rollback locale dello snapshot non elimina il CRD da GitHub e non annulla la pubblicazione remota.

Non propongo un pulsante Elimina o Annulla importazione dopo il commit: introdurrebbe una nuova funzionalità distruttiva, estranea al mandato #76.

## **5. Alternative architetturali**

**A — Creazione diretta e pipeline esistente**

Un commit del nuovo CRD; registrazione e distribuzione affidate al workflow vigente.

Soluzione proposta

Minima complessità e massima continuità con l'architettura attuale.

**B — Commit atomico di CRD e registro UUID**

L'applicazione genera l'identificativo e modifica entrambi i file.

Non raccomandata: trasferisce al client responsabilità della pipeline e aumenta il rischio di concorrenza.

**C — Importazione mediante branch e PR**

Ogni brano viene proposto tramite una pull request.

Maggiore controllo preventivo, ma operatività più complessa e integrazione manuale.

**D — Importazione locale con sincronizzazione futura**

Il nuovo brano viene memorizzato sul dispositivo prima della distribuzione.

Fuori perimetro: richiederebbe nuovi contratti di persistenza e sincronizzazione.

La soluzione A è preferibile, subordinatamente all'approvazione della politica di distribuzione e del rischio residuo di concorrenza.

## **6. P04 – Piano implementativo proposto**

L'implementazione dovrà essere oggetto di un mandato successivo, unitario e articolato nei seguenti blocchi.

Sequenza delle dipendenze

1. **I01 – Acquisizione e validazione**

   Selettore file, limiti, codifica, conservazione byte, metadati e percorso sicuro.
2. **I02 – Destinazione e duplicati**

   Registri autorevoli, raccolte ammesse, confronto percorsi e contenuti.
3. **I03 – Interfaccia e anteprima**

   Ingresso dalla Libreria, renderer condiviso, conferma e diritti.
4. **I04 – Persistenza**

   Operazione dedicata di creazione, D21, preflight, verifica successiva e gestione esiti incerti.
5. **I05 – Distribuzione e disponibilità**

   Riconoscimento della registrazione e dello snapshot attivo senza alterare la pipeline.
6. **I06 – Collaudo automatico**

   Test unitari, integrazione, browser, IndexedDB, concorrenza e regressione D45.
7. **I07 – Collaudo reale**

   Importazione autorizzata, distribuzione, dispositivi e verifica funzionale.

I01–I06 potranno essere accorpati in un unico mandato implementativo e in una sola PR.

I07 richiederà autorizzazioni specifiche, come avvenuto per D73.

## **7. Criteri di accettazione proposti**

| ID   | Criterio                                                   |
| ---- | ---------------------------------------------------------- |
| CA01 | Importazione accessibile soltanto ad amministratore online |
| CA02 | Selezione di un singolo file                               |
| CA03 | Rifiuto di formato, codifica o dimensioni non validi       |
| CA04 | Conservazione byte-identica del sorgente                   |
| CA05 | Anteprima equivalente al lettore a trasposizione zero      |
| CA06 | Metadati coerenti con il catalogo                          |
| CA07 | Avvisi musicali non bloccanti                              |
| CA08 | Nessuna esecuzione HTML/script                             |
| CA09 | Destinazione attiva e autorizzata                          |
| CA10 | Confinamento del percorso nella raccolta                   |
| CA11 | Nessuna sovrascrittura, anche concorrente                  |
| CA12 | Duplicati gestiti secondo politica approvata               |
| CA13 | Conferma esplicita dei diritti e della distribuzione       |
| CA14 | Nessuna scrittura prima della conferma                     |
| CA15 | Riutilizzo sicuro di D21                                   |
| CA16 | Un solo tentativo di creazione per conferma                |
| CA17 | Esito incerto riconciliato senza retry cieco               |
| CA18 | Nuovo UUID assegnato dalla pipeline                        |
| CA19 | UUID esistenti e registri preservati                       |
| CA20 | Playlist e preferenze immutate                             |
| CA21 | Stati di commit e distribuzione distinti                   |
| CA22 | Snapshot attivo non alterato dall'importazione             |
| CA23 | Attivazione secondo il confine sicuro vigente              |
| CA24 | Nessuna persistenza offline della bozza                    |
| CA25 | Protezione contro uscita accidentale                       |
| CA26 | Interfaccia utilizzabile sui dispositivi previsti          |
| CA27 | Nessuna regressione dell'editor D73                        |
| CA28 | Nessuna regressione generale D45                           |

## **8. Matrice dei test**

Tutte le prove seguenti sono **proposte**, non eseguite nel presente mandato progettuale.

| Test | Oggetto                             | Metodo                | Criteri             |
| ---- | ----------------------------------- | --------------------- | ------------------- |
| T01  | Estensioni, file vuoti, limiti      | Unitario              | CA02–03             |
| T02  | UTF-8, BOM, EOL misti, Unicode      | Unitario              | CA03–04             |
| T03  | Metadati, accordi, contenuti ostili | Browser               | CA05–08             |
| T04  | Raccolte, scope, percorsi ostili    | Integrazione          | CA09–10             |
| T05  | Duplicati e collisioni              | Git simulato          | CA11–12             |
| T06  | Conferma e annullamento             | Browser               | CA13–14             |
| T07  | D21, scadenza, offline              | Integrazione          | CA01, CA15, CA24    |
| T08  | Due importazioni concorrenti        | Fault injection       | CA11, CA16          |
| T09  | Risposta PUT persa                  | Fault injection       | CA17                |
| T10  | Registrazione UUID                  | Pipeline sintetica    | CA18–20             |
| T11  | Pipeline fallita o ritardata        | Integrazione          | CA21–23             |
| T12  | Navigazione e chiusura              | Browser               | CA24–25             |
| T13  | Viewport e accessibilità            | Browser e dispositivi | CA26                |
| T14  | Regressione editor                  | Suite D73             | CA27                |
| T15  | Regressione complessiva             | CI D45                | CA28                |
| T16  | Importazione e distribuzione reale  | GitHub autorizzato    | CA04, CA11, CA18–23 |
| T17  | Apertura e disponibilità offline    | Dispositivi reali     | CA23, CA26          |

Il collaudo fisico deve includere PC, Motorola Edge 60 Neo e Samsung Tab S9 FE.

Per T16 propongo un CRD sintetico originale, esplicitamente autorizzato alla distribuzione, evitando l'impiego di opere con diritti incerti.

## **9. Rischi e dipendenze trasversali**

| Rischio                                    | Rilevanza | Mitigazione                          |
| ------------------------------------------ | --------- | ------------------------------------ |
| Distribuzione di contenuti non autorizzati | Alta      | Conferma preventiva esplicita        |
| Sovrascrittura concorrente                 | Alta      | Creazione dedicata senza SHA         |
| Modifica concorrente dei registri          | Alta      | Preflight, postflight e arresto      |
| Duplicato non ancora distribuito           | Media     | Verifica Git autorevole              |
| Pipeline ritardata o fallita               | Media     | Stati distinti e snapshot preservato |
| Perdita sessione durante PUT               | Media     | Riconciliazione senza retry          |
| File non modificabile dopo importazione    | Media     | Limiti coerenti con D73              |
| Ergonomia mobile                           | Media     | Riutilizzo UI e collaudo fisico      |

### **Raccordi specialistici**

| Ruolo | Aspetto da validare                                        |
| ----- | ---------------------------------------------------------- |
| AC01  | Duplicati, nomi, percorsi, identità e archivio             |
| AC02  | Creazione condizionata, concorrenza, pipeline e recupero   |
| AC03  | Posizionamento del comando, navigazione e coerenza grafica |
| AC00  | Contratto complessivo, dipendenze e mandato implementativo |

Questi raccordi sono proposti per la revisione del contratto. Non sono stati conferiti incarichi né acquisite nuove pronunce dagli specialisti.

## **10. Decisioni da sottoporre a Daniele**

Le opzioni A corrispondono alla proposta AC05. La conferma invia le scelte, senza autorizzare l'implementazione.

**D01 – Modalità di importazione**

Creazione diretta e distribuzione automatica

Branch e PR con approvazione preventiva

**D02 – Anteprima**

Sola lettura; modifica successiva tramite editor

Modificabile prima dell'importazione

**D03 – Duplicati identici nella stessa raccolta**

Bloccare l'importazione

Consentire dopo conferma esplicita

**D04 – Formati ammessi**

CRD, CHO, CHOPRO e CHORDPRO

Solo CRD

**D05 – Concorrenza dei registri**

Accettare rischio residuo con controlli e arresto

Richiedere soluzione transazionale più forte

Conferma decisioni progettuali

## **11. Rapporto conclusivo AC05 → AC00**

| Voce                           | Esito                                               |
| ------------------------------ | --------------------------------------------------- |
| P01 – Analisi contratti        | Completata                                          |
| P02 – Progettazione funzionale | Proposta completa                                   |
| P03 – Progettazione tecnica    | Proposta completa, decisioni riservate da acquisire |
| P04 – Piano e collaudo         | Predisposti                                         |
| Issue                          | #76, aperta                                         |
| Criteri proposti               | 28                                                  |
| Gruppi di test proposti        | 17                                                  |
| Modifiche repository           | Nessuna                                             |
| Nuovi branch, commit o PR      | Nessuno                                             |
| Test eseguiti                  | Nessuno, mandato progettuale                        |
| Impatto roadmap                | v0.8.5 invariata                                    |
| Modello                        | Instant                                             |

**Fonti ufficiali consultate:** [README](https://github.com/dannyb78/accordi/blob/eba1e3f46c0fedb695f537e83bd1a20aa84aa9e3/README.md?utm_source=chatgpt.com), [AGENTS](https://github.com/dannyb78/accordi/blob/eba1e3f46c0fedb695f537e83bd1a20aa84aa9e3/AGENTS.md?utm_source=chatgpt.com), [LICENSING](https://github.com/dannyb78/accordi/blob/eba1e3f46c0fedb695f537e83bd1a20aa84aa9e3/LICENSING.md?utm_source=chatgpt.com), STATUS, governo, contratto dati, piano repertorio, documento D73, [Issue #76](https://github.com/dannyb78/accordi/issues/76?utm_source=chatgpt.com), sorgenti e pipeline pertinenti.

**Valutazione conclusiva:** la funzionalità è realizzabile senza modifiche strutturali al modello dati e senza introdurre nuove infrastrutture. L'intervento più delicato è la creazione sicura del CRD attraverso il trasporto amministrativo, preservando integralmente le protezioni dell'editor esistente.

**Stato del mandato: decisione necessaria.** P01–P04 sono stati sviluppati come proposta unitaria. Restano da acquisire le decisioni riservate D01–D05 e la valutazione trasversale AC00, prima del consolidamento definitivo del contratto.

Instant rimane sufficiente per il raccordo progettuale. Nessuna escalation autonoma, implementazione o modifica al repository.

## Raccordo conclusivo AC00 e prescrizioni vigenti — 2 gennaio 2027

Autorità Daniele: approvazione cumulativa del recepimento integrale dei pareri AC01–AC03 e della valutazione AC00; autorizzati consolidamento nella PR #245, commit e squash merge previa verifica del candidato, conferimento I01–I06 ad AC05. Head consultata dai tre specialisti: 46e962c38bda8125cc14349f6ca1b5b89c21adb2. Pareri favorevoli, consultazioni concluse, nessun test eseguito. Le precisazioni seguenti prevalgono sulle formulazioni storiche, senza riaprire D01–D05 o cambiare IM/CA/T/I.

### AC01 — Archivio e catalogo
- Destinazione risolta per collectionId da packages.json, collections.json e repertoire-scope.json alla stessa revisione autorevole di main: pacchetto e raccolta attivi e inclusione nello scope. Nessuna lista statica; snapshot locale solo suggerimento. CA09–10/T04.
- P01: nome canonico .crd prima dei controlli; rifiutare separatori, caratteri di controllo e vietati, segmenti . e .., nomi riservati Windows anche con estensione (CON, NUL ecc.), spazi/punti terminali ambigui, directory/symlink/oggetti incompatibili. Nessuna rinomina, traslitterazione o normalizzazione silenziosa. Distinguere nome originale, canonico, percorso logico e fisico. IM02–03, CA10–11/T01,T04–05.
- P02: confronto byte originali prima di decodifica/trasformazione; BOM/EOL/spazi diversi non sono byte-identici. Ammesso hash blob Git calcolato correttamente. Nessun fuzzy o deduplicazione semantica. D03 blocco inderogabile stessa raccolta; omonimi diversi e copie in altra raccolta con avviso e consenso. IM08, CA04,06,12/T02–03,T05.
- P03: inventario ricorsivo completo dei CRD su main, inclusi non registrati/non distribuiti o dopo pipeline fallita; esclusi file solo in PR o storia salvo vincoli registro. Lettura incompleta blocca; presenza di CRD non registrato non è da sola incoerenza. CA11–12,18–19,21–22/T05,T10–11.
- P04: percorso libero con UUID ritirato (null) ammesso con nuovo UUID; percorso assente ma associato a UUID attivo blocca per incoerenza. Nessun UUID client, riattivazione o riferimento provvisorio; riconciliazione amministrativa separata. CA18–20,22,27/T04,T10,T14.
- P05: collisione esatta concorrente rifiutata; duplicato su nome differente, cambio radice/scope o registro incompatibile rilevati con arresto e riconciliazione. PUT incerto senza retry cieco. Postcommit arresto delle ulteriori operazioni client, non garanzia di arresto pipeline. CA11–12,16–19/T05,T08–10.
- Arresto per inventario/registri non acquisibili coerentemente, destinazione non autorizzata, percorso insicuro, collisione, duplicato, rischio UUID, divergenza non riconciliata, esito incerto, diritti non confermati. Limite: esame statico, nessuna scansione sistematica musicale o prova dinamica.

### AC02 — Architettura
1. Create-only GitHub dedicato senza SHA, distinto da aggiornamento D73 con SHA obbligatorio.
2. Sessione D21 e confinamento rigoroso delle nuove letture/scritture.
3. Preflight su revisione Git coerente, inventario completo e registri autorevoli.
4. Postflight su commit, percorso, byte, configurazione e collisioni.
5. Riconciliazione esiti incerti senza retry cieco o rollback automatico.
6. UUID esclusivamente dalla pipeline vigente.
7. Disponibilità solo dopo acquisizione dello snapshot attivo verificato.
8. Stato importazione raccordato al confine sicuro di attivazione.
CA09–12,15–24,27–28; T04–05,07–11,14–17. Esplicitare scenari concorrenti, esiti PUT incerti, inventario completo e confine sicuro. T08/T09 sintetici non sostituiscono T16 reale. Permessi/ruleset/variabile live non verificati direttamente; nessun test. Nessuna soluzione transazionale alternativa.

### AC03 — UI e lettore
- Importa brano sotto selettori Pacchetto/Raccolta, nessuna nuova navigazione principale o modifica barra lettore. Visibilità aggiornata per login/logout/scadenza/connettività. Selettore nativo singolo file, nome originale/finale e destinazione espliciti; filtro estensioni non sostituisce validazione.
- Anteprima condivisa metadata/renderCrd a trasposizione zero e notazione corrente, sola lettura, nessun comando modifica/preferenze/autoscroll/playlist, nessuna alterazione byte. Conferma diritti non preselezionata riferita a file e destinazione, comando inequivocabile Importa e distribuisci.
- Errori comprensibili per codifica, limiti, percorso occupato, duplicato bloccato, omonimo, sessione scaduta con file conservato, PUT incerto; avvisi musicali distinti dagli errori bloccanti, niente credenziali/dettagli superflui. Stati §4.9 distinti, niente percentuali fittizie, nuovi monitor o promesse temporali; apertura solo dopo SongRef definitivo.
- UI01 invalidare verifiche/conferma al cambio file/nome/destinazione (CA09–14/T04–06); UI02 proteggere da uscita accidentale con file acquisito e operazione non conclusa, non dirty() D73 (CA24–25/T12); UI03 preservare raccolta, filtro e posizione Libreria (CA25–26/T12–13); UI04 impedire invii multipli, distinguere esito incerto da errore definitivo (CA16–17/T08–09); UI05 accessibilità errori, conferme e stati (CA26/T13); UI06 preservare D73 (CA27/T14).
- Una schermata dedicata con sezioni progressive, senza wizard a quattro schermate. T13 automatico 360/768/1280 px; controlli coerenti con 44 px, etichette accessibili, focus iniziale/ordine/ritorno, Indietro, annunci errori/stati, niente overflow orizzontale/sovrapposizioni/comandi irraggiungibili. PC, Motorola Edge 60 Neo, Samsung Tab S9 FE verticale/orizzontale nella fase reale riservata I07. Nessun test ergonomico empirico ancora svolto.

### Valutazione trasversale AC00 e matrice
D03/CA12 impongono blocco inderogabile dei duplicati rilevati, non una garanzia atomica assoluta: D05 accetta finestra non transazionale su registri, collisioni case-insensitive e duplicati su percorsi differenti; create-only protegge il percorso esatto, da verificare realmente in T16. Postflight rileva divergenza e arresta ulteriori operazioni client, non garantisce di fermare la distribuzione automatica D01 già attivata. Nessun retry cieco, cancellazione o rollback automatico. Rischio UUID attivo su percorso assente bloccante. Nessuna riapertura D01–D05.
Integrare nei gruppi esistenti: T01 canonicalizzazione estensione; T02 byte/BOM/EOL; T03 omonimi/metadati e renderer; T04 registri incoerenti, nomi riservati, radici e scope; T05 inventario incompleto, CRD non distribuiti, collisioni case-insensitive; T06 conferma invalidata al cambio e annullamento; T07 D21 e rete; T08 concorrenti stesso percorso e percorsi diversi byte-identici, invii multipli; T09 PUT incerto e verifica byte/percorso; T10 UUID ritirati, percorso attivo assente, riferimenti preservati; T11 pipeline ritardata/fallita, CRD non registrati, snapshot e confine sicuro; T12 protezione file e navigazione; T13 accessibilità/viewport; T14 separazione create/update e regressione D73; T15 D45 obbligatoria. T16/T17 e parte fisica T13 riservati I07. Nessun nuovo ID CA/T, nessuna prova dichiarata superata. Nessuna modifica strutturale dati, servizi, dipendenze o pipeline necessaria.
