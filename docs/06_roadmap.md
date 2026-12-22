# 06 · Roadmap

Le milestone seguenti sono documentali. Lo stato delle singole attività è nelle Issue.

| Tappa | Condizione di uscita |
|---|---|
| M01 Avvio | Documentazione e struttura integrate con tutti i CRD invariati |
| v0.1 Prototipo · accettato | [Campione](https://github.com/dannyb78/accordi/issues/1), [parser e trasposizione](https://github.com/dannyb78/accordi/issues/2), [resa multidispositivo](https://github.com/dannyb78/accordi/issues/3) accettati |
| v0.2 Visualizzatore · chiusa tecnicamente | [Comandi e trasposizione](https://github.com/dannyb78/accordi/issues/10) verificati in Chromium |
| v0.3 Catalogo · chiusa e accettata | [Ricerca e apertura](https://github.com/dannyb78/accordi/issues/14) completate e [collaudo locale di Daniele](10_catalogo.md) superato. Prima di pubblicare verificare archivio, licenze, diritti e dati personali e chiedere autorizzazione |
| v0.4 chiusa | RF13 locale e RF14 tecnico accettati. RF12 ripianificato |
| v0.5 HTTPS e PWA · accettata (demo D18) | [Demo pubblicata](https://github.com/dannyb78/accordi/issues/28) con due esercizi sintetici. [Installazione, RF13 e RF14 su Android](15_pages.md) confermati da Daniele |
| v0.6a · accettata (M01–M03) [Raccolte](https://github.com/dannyb78/accordi/issues/43) | Cartelle, registri e indici indipendenti, selezione e isolamento offline. Compatibilità con raccolta singola. Collaudo HTML multiraccolta di Daniele e prove PWA multiraccolta M03 superati. Collaudo fisico Android alla prossima distribuzione autorizzata, separato dalla chiusura. [Piano operativo](16_raccolte.md) |
| v0.6b [Playlist](https://github.com/dannyb78/accordi/issues/55) · M01–M03 accettate | Progettazione scrittura [#5](https://github.com/dannyb78/accordi/issues/5), modello dati e interfaccia accettati. M04 AC02: integrazione API/worker, aggiornamenti snapshot, regressioni, preparazione collaudo reale previa autorizzazione. [Piano operativo](17_playlist.md) |
| v0.7 RF12 | Tonalità sincronizzate su due dispositivi, priorità alta (#22); predisporre estensione RF23 velocità e salvataggio preferenze (#67, bassa, non bloccante) |
| v0.8 Editor | Modifica CRD e gestione conflitti |
| v0.9 Interfaccia | Affinamento e collaudo multidispositivo |
| v1.0 Consolidamento | Regressione e collaudo reale |
| Evoluzioni | Multiutente, ruoli e accesso riservato |

## Dopo v1.0 · [Repository separati e accessi](https://github.com/dannyb78/accordi/issues/41)

AC02 approfondirà la fattibilità prima di proporre lo sviluppo. Su fc19ed8 generate(root) ha prodotto due indici separati con UUID distinti e stabili alla rigenerazione per file sintetici omonimi in radici diverse. Dopo la base realizzata in v0.6a restano da verificare repository distinti e accesso per login. Proteggere anche sorgenti, indici e cache.

La correzione Indietro Android [#46](https://github.com/dannyb78/accordi/issues/46) è integrata e collaudata sul Motorola nella Preview. Issue chiusa. D18 resta invariata; il perimetro di prova pubblico D20 non equivale a protezione degli accessi. Restano da valutare separazione e riservatezza del repertorio definitivo.

## Attività parallela · v0.6a Preview personale (#57) · accettata

Preview pubblica di prova autorizzata, automazione di dati e UUID collaudata (#57). Registro 168 attivi e un ritirato al momento dell’accettazione. Codice applicativo fissato e D18 invariata. Nessun aggiornamento applicativo automatico; per una nuova revisione occorre consenso.

## Correzioni non bloccanti

- #61 AC03 · Collaudo locale add/sus superato da Daniele. Includere il merge c3ead70 nella prossima build applicativa Preview autorizzata da AC00 e verificare Dadd9 online. Nessun rilascio dedicato. Il solo aggiornamento dei dati mantiene la revisione fissata.
- #65 AC03: intestazione lettore, priorità molto bassa.
- #64 AC02: avviso aggiornamento senza refresh, priorità molto bassa.

Nessuna anticipazione delle altre funzioni o pubblicazione implicita.

## Coda dopo il collaudo M03.1 · senza milestone assegnata

- Priorità bassa · [#75 Importare una playlist o tutte le playlist](https://github.com/dannyb78/accordi/issues/75). Prevedere anche l’esportazione singola. Esporta JSON ed Esporta bozza producono oggi il documento completo.
- Priorità bassa · [#76 Importare un brano da file](https://github.com/dannyb78/accordi/issues/76).
- Suggestione, priorità molto bassa · [#77 Accordatore](https://github.com/dannyb78/accordi/issues/77).

Restano in coda con la priorità già approvata RF16 notazione, RF18 diagrammi, RF19 dimensione del testo e RF22 visibilità degli accordi. Nessuno di questi interventi condiziona M04.
