# v0.4 · Utilizzo musicale

Priorità alta per tutte e tre le funzioni. L’ordine segue le dipendenze.

1. AC03 [RF14](https://github.com/dannyb78/accordi/issues/20). Schermo acceso con verifica su dispositivo reale oltre il timeout abituale. Indicare il supporto effettivo nella build locale.
2. AC03 [RF13](https://github.com/dannyb78/accordi/issues/21). Consolidare la lettura offline già disponibile. Provare apertura a freddo e sostituzione del file con una build aggiornata. Non assumere che il sito futuro sia già disponibile offline.
3. AC02 può studiare subito la [Issue #5](https://github.com/dannyb78/accordi/issues/5). Definire identità, archivio privato e conflitti prima della sincronizzazione [RF12](https://github.com/dannyb78/accordi/issues/22). Verificare su due dispositivi senza inserire dati personali nel repository pubblico. Il solo salvataggio locale non soddisfa RF12.

## Mandato AC03

Riprendi main e leggi README, AGENTS, specifiche, test e Issue #20. Su branch dedicato implementa solo RF14. Un solo tasto «Mantieni schermo acceso» disponibile nel catalogo e nel lettore. La scelta vale per tutta la sessione. Cambiare brano, cercare o tornare al catalogo non deve rilasciare il blocco né modificare la scelta. Disattivare ripristina il normale timeout. Alla nuova apertura partire disattivati. Usare Screen Wake Lock se disponibile, distinguendo la scelta dallo stato effettivo. Se il sistema sospende il blocco in background, richiederlo di nuovo al ritorno in primo piano solo se ancora selezionato. Verificare anche la disattivazione da una vista diversa da quella di attivazione. Gestisci indisponibilità e rifiuto senza interrompere la lettura. Verifica HTML autonomo e origine locale sicura, ripeti npm test e prepara HTML e prova pratica per Daniele. Aggiorna documenti e PR. Riferisci ad AC00 esiti, commit, limiti e prove ancora necessarie. Preserva dati e campione. Nessuna pubblicazione, configurazione o attivazione di servizi.
