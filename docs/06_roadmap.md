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
| v0.6b [Playlist](https://github.com/dannyb78/accordi/issues/55) · pianificata | Prima progettazione scrittura [#5](https://github.com/dannyb78/accordi/issues/5), poi contratto dati, consultazione, editor per il solo amministratore e navigazione. [Piano operativo](17_playlist.md) |
| v0.7 RF12 | Tonalità sincronizzate su due dispositivi, priorità alta (#22) |
| v0.8 Editor | Modifica CRD e gestione conflitti |
| v0.9 Interfaccia | Affinamento e collaudo multidispositivo |
| v1.0 Consolidamento | Regressione e collaudo reale |
| Evoluzioni | Multiutente, ruoli e accesso riservato |

## Dopo v1.0 · [Repository separati e accessi](https://github.com/dannyb78/accordi/issues/41)

AC02 approfondirà la fattibilità prima di proporre lo sviluppo. Su fc19ed8 generate(root) ha prodotto due indici separati con UUID distinti e stabili alla rigenerazione per file sintetici omonimi in radici diverse. Dopo la base realizzata in v0.6a restano da verificare repository distinti e accesso per login. Proteggere anche sorgenti, indici e cache.

La correzione Indietro Android [#46](https://github.com/dannyb78/accordi/issues/46) è integrata ma resta da distribuire e collaudare sul dispositivo. Prima di ogni nuovo rilascio verificare il perimetro D18, senza pubblicare l’archivio reale. Il repository con i brani reali è tuttora pubblico; la valutazione della sua separazione e riservatezza precede qualsiasi proposta di distribuzione del repertorio reale. Non anticipa lo sviluppo multiutente.

## Attività parallela · v0.6a Preview personale (#57)

Preparare su decisione D20 una PWA di prova riservata con il repertorio di lavoro, senza riaprire v0.6a e senza sospendere v0.6b. Verificare aggiunte/modifiche ai CRD, stabilità dei riferimenti, procedura di aggiornamento e collaudo Android (#46). [Issue #57](https://github.com/dannyb78/accordi/issues/57). La demo pubblica D18 resta invariata. Prima di ogni distribuzione verificare il perimetro di riservatezza e ottenere il consenso specifico.
