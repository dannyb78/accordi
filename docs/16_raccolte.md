# v0.6a · Raccolte indipendenti

> **I07 (28 dicembre 2026):** le istruzioni e le evidenze relative a HTML autonomo, Demo/Preview sono storiche. Per i comandi operativi e le prove correnti vale [I07](22_dismissione_legacy.md#html-autonomo) e il [README](../README.md).

## Obiettivo e perimetro D19

Dopo v0.5 realizzare la base per più raccolte musicali configurabili nello stesso progetto, in vista di playlist e preferenze. La demo HTTPS pubblicata resta 8ca66a1; main comprende già la correzione Indietro (#46). Nessuna nuova pubblicazione. Conservare sia HTML autonomo sia build web isolata. La distribuzione web resta limitata ai due esercizi sintetici approvati in D18; le prove multiraccolta utilizzano dati sintetici locali separati. Configurazioni di accesso per login e repository separati rimangono in #41 dopo v1.0.

## Contratto proposto da verificare

- Raccolta: collectionId stabile e indipendente da nome o cartella, etichetta e radice configurata in build. Ogni radice contiene songs/ e song-ids.json, catalogo generato indipendente. La raccolta esistente può usare la radice attuale senza migrazione dei CRD.
- Riferimento al brano: coppia (collectionId, songId), con songId già persistente nel suo registro. Usare anche il percorso relativo nel contesto della raccolta per risolvere la sorgente. Nessuna risoluzione globale per solo nome, UUID o percorso. Consentire UUID identici fra raccolte indipendenti senza sovrascrivere. Conservare l'UUID ritirato e i 167 attivi.
- Una singola raccolta rimane selezionata implicitamente; nessun selettore visibile. Esempi e contratti in documentazione con dati sintetici. L'indice derivato non è fonte di identità.
- Una build web include esclusivamente le raccolte e i dati esplicitamente ammessi al rilascio, senza ripiego sulla radice locale. La configurazione privata di build non deve essere distribuita. Il selettore non costituisce un controllo degli accessi.

## M01 · AC01, Issue #43

Prima attività: analizzare il generatore e i contratti esistenti, proporre e implementare il modello dati/configurazione, riusare generate(root), preparare due radici di prova, integrare la generazione negli strumenti locali conservando la build per raccolta singola. Validare configurazione, identificativi, percorsi e registri. Documentare la risoluzione del riferimento composto, come aggiungere una raccolta, variare etichette e percorsi senza perdere l'identità, e il contratto condiviso da consegnare a AC03 e AC02. Non modificare la UI o distribuire contenuti per questa attività. Se necessario procedere in passi compatibili, evitando di rompere main.

### Criteri AC01

- La raccolta principale conserva tutti i 167 brani attivi, l'ID ritirato, i contenuti originali e gli UUID. Non introdurre dipendenze da questi conteggi nel codice.
- Due raccolte con stesso nome file, stesso titolo e stesso UUID: indici indipendenti e sorgenti distinte. Rigenerazione stabile, aggiunte e rinomine che preservano i riferimenti, errori chiari per configurazioni duplicate o dati mancanti. Verificare anche raccolta vuota, caratteri speciali e percorsi fuori radice.
- Ripetere regressioni locali e web quando l'ambiente lo consente. La build web D18 non deve acquisire altri dati. Documentare eventuali prove mancanti.

## M02 · AC03

Dopo approvazione del contratto da AC00, integrare selezione e ricerca limitata alla raccolta. Conservare filtro e posizione per raccolta, reset della trasposizione e arresto autoscroll a cambio brano, Wake Lock di sessione e comportamento Indietro della PWA. Provare cambio raccolta, omonimi, brani con stesso UUID in raccolte diverse, ritorno al catalogo, zero risultati, raccolta singola e apertura offline nelle due modalità di build. Lasciare all'utente un'interfaccia semplice. Nessuna playlist o sincronizzazione ancora.

## M03 · AC02 e AC00

AC02 controlla il perimetro di build web, l'inclusione degli asset, la coerenza di cache e cataloghi, aggiornamento interrotto e rollback. In prove sintetiche verificare che una versione nuova non mescoli sorgenti/indici appartenenti a raccolte o release differenti. Conservare manifest, ambito PWA, integrità, avvisi e sorgenti corrispondenti al rilascio. Ripetere il controllo di esclusione dell'archivio reale. Il controllo riguarda coerenza e isolamento logico, non la riservatezza fra utenti, da affrontare in #41.

AC00 accetta v0.6a dopo i test di regressione e il collaudo di Daniele su una build autorizzata. Alla prossima pubblicazione autorizzata verificare fisicamente #46, offline e Wake Lock su Android. Separatamente valutare con Daniele la riservatezza dell'archivio prima di qualsiasi proposta di distribuzione del repertorio reale. Il repository attuale resta pubblico. Non riscrivere la cronologia né cambiare visibilità. Issue #5 resta prerequisito della scrittura in v0.6b.

## Metodo

Branch dedicati e PR, piccoli interventi compatibili, aggiornamento #43 e documentazione. Resoconto a AC00 con decisioni motivate, contratto, file, commit, test ed esiti e limiti. Nessuna pubblicazione, configurazione o attivazione di servizi senza consenso specifico.

## M01 · Contratto implementato da AC01

La configurazione locale di build è `collections.json` alla radice del progetto. Esempio sintetico con due cartelle

```json
[
  {"collectionId":"b3d5eb5e-3410-4dc2-a16a-f7e08aee3413","label":"Prova A","root":"."},
  {"collectionId":"99d75333-a25b-408a-874d-bdf63d997052","label":"Prova B","root":"raccolte/b"}
]
```

La raccolta di prova esistente usa `.` con ID permanente `e30de93f-54af-498e-9038-b7e550426937`. La build locale richiede almeno una raccolta. Una raccolta può essere vuota. Solo l’adattatore locale in collections.mjs interpreta root. La posizione fisica non entra nelle chiavi o nei dati consegnati al lettore. Per una futura origine diversa basterà fornire lo stesso contratto logico, conservando entrambe le identità. Il trasporto remoto rimane in #41.

### Gestione

1. Creare una cartella dedicata con sottocartella songs/ e registro song-ids.json inizialmente pari a `[]`. Usare un percorso relativo con /, senza .. o collegamenti simbolici. Non collocare raccolte sotto songs/ di un’altra, né in dist, dist-web, public, node_modules o .git. Git non conserva cartelle vuote, quindi per una songs/ vuota versionare anche un file .gitkeep.
2. Generare una sola volta l’identificativo con `node -p "crypto.randomUUID()"`. Aggiungere una voce con UUID minuscolo univoco, label leggibile e root. Non riciclare UUID. Ogni registro conserva gli UUID dei brani, anche ritirati, della sola raccolta.
3. Per cambiare nome modificare solo label. Per spostare una raccolta trasferire insieme songs/ e registro e aggiornare root. Conservare collectionId e UUID interni. Per il singolo CRD seguire [la procedura del registro](03_data_model.md). Non scambiare registri tra raccolte.
4. Per una configurazione locale autorizzata usare direttamente loadCollections, controllare il catalogo e il diff dei registri prima del commit; per il canale ufficiale vale I05. Le nuove associazioni vengono scritte dopo la validazione di tutte le raccolte. Le scritture sono separate per registro. In caso di errore disco controllare i diff prima di riprovare.
5. La prima raccolta è la vista iniziale. I test storici usano la prima raccolta e il campione attuale. In caso di spostamento del campione rivedere anche i percorsi dei test storici.

### Contratto AC03

```ts
import { resolveSong, type Collection, type SongRef } from './collections.js'
declare const SONG_COLLECTIONS: readonly Collection[]
const ref: SongRef = { collectionId: selected.collectionId, songId: song.id }
const result = resolveSong(SONG_COLLECTIONS, ref)
```

- Ogni Collection contiene collectionId, label, catalog (array di Song) e sources (testi originali per percorso relativo interno). Il campo id di Song corrisponde a songId. Risultato della risoluzione { song, raw } oppure undefined se manca raccolta, brano o sorgente. Nessun ripiego su altre raccolte. I testi restano dati da visualizzare come testo.
- L’ordine serve alla presentazione. Ricercare nel solo catalogo selezionato. Con una raccolta selezionarla implicitamente. Per riferimenti persistenti usare sempre entrambi gli ID, anche con una sola raccolta.
- Vite espone SONG_COLLECTIONS alla build locale. M01 conserva SONG_CATALOG, SONG_CRDS e dist/catalog.json per la prima raccolta. Da M02 il lettore usa solo SONG_COLLECTIONS. Il manifesto derivato dist/collections.json contiene solo collectionId, label e index. Seguire index relativo a dist/ per trovare ciascun catalogo. Non confonderlo con collections.json di ingresso.

### Contratto AC02

build-web.mjs continua a escludere configurazione locale, registri e repertorio. In M02 coordinare l’eventuale passaggio a SONG_COLLECTIONS in entrambe le build creando per il web una raccolta in memoria con i soli due esercizi D18 e i loro ID opachi esistenti. Nessuna lettura della configurazione locale come alternativa. M03 dovrà verificare la coerenza di più raccolte sintetiche fra versioni offline. Nessun nuovo rilascio autorizzato.


## M01 · Accettazione AC00 e mandato M02

Approvato il contratto a 8b86577 (PR #50). Il confronto con 24223dd non include CRD, registro originale, lockfile, build web o workflow. Su copia dei moduli ottenuta dal connettore, AC00 ha verificato risoluzione di due sorgenti con UUID e percorso coincidenti, stabilità alla rigenerazione, cambio radice e riordino, ritiro e raccolta vuota, rifiuto di radice esterna senza aggiornare il registro. Regressioni complete riportate in #50 e #43. Non ripetuta l'intera regressione Chromium da AC00 per errore TLS durante il clone. M01 accettato tecnicamente.

### Mandato AC03

- Usare in main.ts il contratto Collection, SongRef e resolveSong. Selezionare per collectionId, aprire per riferimento composto, risolvere originali esclusivamente nella raccolta corretta. Eliminare dalla UI le associazioni globali per solo UUID/percorso; mantenere gli output compatibili utili ai test senza duplicare i dati nel bundle.
- Catalogo: mostrare un semplice selettore soltanto se esistono più raccolte; mantenere ricerca/posizione in sessione per raccolta, gestire raccolta vuota, risultati vuoti e riferimenti mancanti. Ritorno da lettore alla raccolta di provenienza; al cambio brano arrestare autoscroll e ripristinare trasposizione; conservare Wake Lock.
- PWA: conservare comportamento Indietro e Avanti, con riferimento composto anche in History API. Non aprire un brano di altra raccolta per coincidenza d'ID; gestire stati storici non risolvibili tornando in modo sicuro al catalogo. Non impedire l'uscita dal catalogo.
- Integrare entrambe le build. In build-web.mjs iniettare una sola raccolta demo in memoria con ID di raccolta stabile e i due ID brano D18 già esistenti. Non leggere collections.json o CRD locali nella pipeline di pubblicazione. Usare fixture multiraccolta esclusivamente per test locali separati, non per il pacchetto di rilascio. Se il lettore importa collections.ts, includerlo nel pacchetto sorgenti corrispondente e verificare la ricostruzione e l'esclusione dell'archivio.
- Verificare ricerca, commutazione, collisioni di UUID/titoli/percorsi, selettore nascosto per raccolta singola, raccolta vuota, history e ritorno al filtro e posizione, scorrimento/trasposizione, modalità offline. Ripetere npm test e npm run test:web alle tre larghezze. Consegnare un HTML autonomo di prova con due raccolte sintetiche chiaramente distinguibili; nessuna distribuzione pubblica.
- Aggiornare Issue #43, documentazione e PR; indicare ad AC02 il contratto effettivo, i cambiamenti di build, cache e pacchetto sorgenti. M03 verifica isolamento offline e aggiornamenti A/B/A su più raccolte. #46 resta in attesa di prossimo deploy e collaudo Android; nessun deploy autorizzato.

## Collaudo M02

La build locale generata da npm test in dist/multi/dist/ChordsViewer.html contiene esclusivamente esercizi sintetici. Mare e Montagna contengono ciascuna 21 voci. Da riempire è vuota. La demo web D18 non contiene questi dati.

1. In Mare cercare Prima luce. Il testo inizia sul pontile in Do. Premere + e Avvia, tornare al catalogo e controllare il filtro.
2. In Montagna cercare lo stesso titolo. Il testo ora inizia sul crinale in Re. Verificare 0 semitoni e Avvia. I due brani hanno UUID, titolo e percorso identici.
3. Cercare Porto in Montagna per ottenere zero risultati. Provare Da riempire, poi tornare in Mare. Il filtro precedente deve essere ancora presente.
4. Filtrare per Porto in Mare e per Vette in Montagna. Scorrere i due elenchi a diverse altezze e alternarli. Se il browser concede il Wake Lock, attivarlo e verificarne la continuità. Nel file usare Catalogo per tornare. La navigazione di sistema riguarda la versione web.

## Resoconto AC03 per AC00 e AC02

Base 0cc4470, branch ac03/m02, sviluppo 752bc8d. [Issue #43](https://github.com/dannyb78/accordi/issues/43). Nessun cambiamento a CRD, registri, sample.json, configurazione locale, dipendenze, workflow o worker. Nessuna distribuzione.

- main.ts, index.html e style.css gestiscono raccolta attiva, posizione e filtro per collectionId. Le righe portano sia la raccolta sia il songId. Apertura e rendering risolvono esclusivamente tramite resolveSong. L’import collections.js viene risolto da Vite e TypeScript in collections.ts evitando l’adattatore Node collections.mjs.
- History API conserva `{chordsViewerSong:{collectionId,songId}}` senza cambiare URL. Riferimenti assenti, non validi o precedenti con solo ID fanno tornare al catalogo con avviso. Nessuna voce aggiuntiva per il selettore. #46 resta aperta per la prova Android della prossima distribuzione autorizzata.
- build-web.mjs inietta una sola raccolta Demo in memoria con UUID stabile 5bd965e1-67ca-4944-ae2f-77edfcbee8a8 e i due ID demo-01 e demo-02 invariati. prepare-release.py include collections.ts e verify-demo.py ne controlla la corrispondenza ed esclude configurazione e adattatori locali.
- Prove in test.mjs, multi.test.mjs, viewer.test.mjs, wake.test.mjs, web.test.mjs e update.test.mjs. Node 24.24.0, Chromium headless 158, 360/768/1280 px. Superati i sei test dati, 501 aperture del repertorio, regressione del campione, sostituzione del file offline e prove su tre raccolte. Cronologia e cambio raccolta verificati anche dopo Indietro e Avanti. Wake Lock simulato continuo, richiesta nativa rifiutata in headless.
- PWA singola D18 verificata online su loopback e offline a server spento. Superati errori di trasferimento, corruzione e aggiornamento con ripristino A/B/A sulla demo singola. Pacchetto locale verificato con dieci file inclusi avvisi e sorgenti. Ricostruzione dal solo ZIP senza repertorio reale identica per tutti gli otto file della build web.

### Passaggio ad AC02 · M03

La risorsa JS include indici e testi delle raccolte ammesse nella stessa build. La cache continua a usare le impronte delle risorse della release. Nessun indice locale esterno è richiesto a runtime. In M03 provare su PWA sintetica separata aggiornamento interrotto, modifica o ritiro di una sola raccolta, collisioni fra raccolte, vecchie voci di cronologia e rollback offline. Verificare che ogni client usi esclusivamente dati della propria versione. La prova HTTP intercettata di M02 non esercita il worker multiraccolta. M03 e accettazione AC00 restano aperte.


## M02 · Accettazione AC00 e mandato M03

AC00 accetta M02 alla revisione b665433 ([PR #52](https://github.com/dannyb78/accordi/pull/52)). Daniele ha confermato il superamento di tutti i test pratici dell'HTML sintetico; esito registrato in #43. Esaminati il contratto integrato, il resoconto dei test automatici, il perimetro di build web e il confronto con 0cc4470. Nessuna modifica a CRD, registri, campione, dipendenze, workflow o worker. AC00 recepisce i test di AC03 senza ripetere l'intera regressione Chromium. Il contratto dei riferimenti composti e la selezione indipendente sono accettati. M03 e l'accettazione complessiva v0.6a rimangono aperti.

### Mandato AC02 · Criteri di accettazione M03

- Preparare una PWA sintetica multiraccolta locale, in un perimetro di test separato da dist-web destinata al rilascio, usando la stessa pipeline di risorse, impronte e service worker. Nessuna possibilità di includere accidentalmente fixture o repertorio locale nella distribuzione D18. Non modificare la configurazione di Pages o Actions.
- Provare due versioni diverse con almeno due raccolte, anche con titolo, percorso e UUID del brano coincidenti, ma sorgenti distinguibili. In B modificare alcuni dati, lasciare invariata una raccolta e ritirare una raccolta intera o un brano. Conservare le identità dei contenuti rimasti, aggiungere una raccolta o invertirne l'ordine per verificare la selezione per ID.
- Verificare installazione e avvio a freddo offline, ricerca, cambio raccolta e apertura corretta. Nessuna contaminazione di cataloghi, sorgenti e asset tra raccolte o revisioni. Un riferimento composto ritirato o obsoleto deve tornare in sicurezza al catalogo, senza risolvere brani omonimi altrove. Verificare History API.
- Simulare download interrotto e risorsa corrotta della versione B. A deve rimanere attiva e utilizzabile offline. Verificare aggiornamento riuscito con due client aperti su A, conservazione della lettura e trasposizione, nessuna ricarica forzata e attivazione coerente di B dopo la chiusura dei client precedenti. Ripetere apertura offline e ritiro dei contenuti non più autorizzati dalla configurazione della build di test.
- Verificare rollback A/B/A con revisione nuova, compresa apertura offline dopo ciascuna transizione. Controllare pulizia delle cache obsolete del solo ambito dell'app e conservazione delle cache estranee. Documentare che un client mai riconnesso mantiene la sua versione, e che l'isolamento logico non equivale a protezione degli accessi o revoca remota.
- Ripetere npm test e npm run test:web alle tre larghezze previste. Preservare HTML autonomo, demo singola D18, riproducibilità e ricostruzione dal pacchetto sorgenti; verificare esplicitamente l'esclusione dell'archivio reale e delle fixture dalla release. Limitare modifiche applicative alle necessità riscontrate, senza nuove dipendenze non giustificate.
- Aggiornare documentazione e Issue #43, PR dedicata, resoconto di prove e limiti per AC00. Non chiudere #43 prima dell'accettazione complessiva AC00. #46 resta aperta fino a distribuzione autorizzata e collaudo Android. Non pubblicare né modificare permessi, configurazioni o servizi. Nessuna anticipazione delle funzionalità rinviate.

## M03 · Esito AC02 su base f60e233

La pipeline esistente è sufficiente. In una copia temporanea di build-web.mjs il test sostituisce solo il valore di SONG_COLLECTIONS con il risultato di loadCollections. Restano invariati generazione degli asset, integrità, revisione, manifest e worker. Nessuna opzione di rilascio seleziona i dati di prova. Il sito locale /m03/ e i profili Chromium sono temporanei. La demo D18 conserva una sola raccolta.

| Revisione | Ordine | Variazioni |
| --- | --- | --- |
| A | Est, Ovest, Sud | Orbita M03 ha UUID, percorso e titolo identici e sorgente distinta in ogni raccolta. Extra è presente in Est e Ovest. |
| B | Ovest, Nord, Est | Ovest invariata. Nord aggiunta, Sud ritirata. In Est cambia Orbita e si ritira Extra mantenendo il suo UUID nel registro. |
| A ripristinata | Est, Ovest, Sud | CHORDS_RELEASE=m03-ritorno. Sette risorse identiche ad A, sw.js e chiave cache nuovi. |

[Protocollo M03](07_test_plan.md#m03--pwa-multiraccolta-locale) superato a 360, 768 e 1280 px. Dopo interruzione e corruzione di B rimane solo A nel proprio ambito. Con due client la lettura e la trasposizione restano stabili durante entrambe le transizioni. Alla riapertura offline ogni catalogo corrisponde alla revisione attivata. Il riferimento valido di Est apre il testo aggiornato anche dopo il riordino. I riferimenti ritirati o incompleti tornano al catalogo con avviso senza aprire omonimi. Le cache obsolete vengono eliminate e quella estranea resta intatta.

Superati anche npm test e npm run test:web, verifica dei 167 CRD, HTML autonomo, verifica locale D18 e ricostruzione da sorgenti.zip con otto file identici. La copia dello ZIP contaminata per prova è stata respinta. Nessuna modifica applicativa, ai brani, agli identificativi o alla distribuzione.

Un dispositivo che non si riconnette può conservare la vecchia versione finché il browser mantiene la cache. Il ritiro e il rollback richiedono ricezione e attivazione di una nuova revisione. Non revocano copie già salvate. Tutte le raccolte incluse sono leggibili nel pacchetto. La separazione logica non protegge gli accessi.

M03 sottoposta ad AC00 per l'accettazione complessiva v0.6a (#43). Resta aperto il collaudo Android #46 alla prossima distribuzione autorizzata.

## Accettazione complessiva AC00 · 22 dicembre 2026

M03 accettata alla revisione 6f02484 (PR #54). Verificati stato del merge, confronto con f60e233, protocollo, contenuto delle prove e resoconto in #43. Le differenze riguardano solo multi-web.test.mjs, verify-demo.py e due documenti; pipeline, worker, codice applicativo, CRD, registri, dipendenze e workflow invariati. Acquisiti gli esiti automatici di AC02 (due esecuzioni M03, regressioni e ricostruzione D18) senza nuova esecuzione integrale di Chromium da AC00. Il collaudo pratico HTML sintetico di Daniele è già acquisito in M02.

M01, M02 e M03 accettate; v0.6a chiusa nel perimetro locale e di verifica PWA su loopback. Architettura e D19 confermate. La prova fisica Android della prossima distribuzione (incluse #46, offline e Wake Lock) rimane separata e non è stata effettuata su v0.6a. La demo pubblicata D18 resta 8ca66a1; nessuna nuova distribuzione autorizzata. Nessuna revoca di copie offline e nessuna protezione degli accessi mediante isolamento logico. Prossima tappa v0.6b (#55), subordinata alla progettazione #5.
