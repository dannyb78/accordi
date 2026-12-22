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
