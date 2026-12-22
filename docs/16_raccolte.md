# v0.6a · Raccolte indipendenti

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
4. Eseguire `npm run build`, controllare gli indici e il diff dei registri prima del commit. Riavviare Vite se già in esecuzione. Le nuove associazioni vengono scritte dopo la validazione di tutte le raccolte. Le scritture sono separate per registro. In caso di errore disco controllare i diff prima di riprovare.
5. Fino a M02 mantenere la raccolta attuale al primo posto. La UI e i test storici usano il campione attuale e la build di compatibilità. In caso di spostamento del campione rivedere anche i percorsi dei test storici.

### Contratto AC03

```ts
import { resolveSong, type Collection, type SongRef } from './collections'
declare const SONG_COLLECTIONS: readonly Collection[]
const ref: SongRef = { collectionId: selected.collectionId, songId: song.id }
const result = resolveSong(SONG_COLLECTIONS, ref)
```

- Ogni Collection contiene collectionId, label, catalog (array di Song) e sources (testi originali per percorso relativo interno). Il campo id di Song corrisponde a songId. Risultato della risoluzione { song, raw } oppure undefined se manca raccolta, brano o sorgente. Nessun ripiego su altre raccolte. I testi restano dati da visualizzare come testo.
- L’ordine serve alla presentazione. Ricercare nel solo catalogo selezionato. Con una raccolta selezionarla implicitamente. Per riferimenti persistenti usare sempre entrambi gli ID, anche con una sola raccolta.
- Vite espone SONG_COLLECTIONS alla build locale. M01 conserva SONG_CATALOG, SONG_CRDS e dist/catalog.json per la prima raccolta. L’HTML attuale usa ancora solo questa. Il manifesto derivato dist/collections.json contiene solo collectionId, label e index. Seguire index relativo a dist/ per trovare ciascun catalogo. Non confonderlo con collections.json di ingresso.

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
