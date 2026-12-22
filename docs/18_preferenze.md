# v0.7 · Preferenze per brano (RF12 e RF23)

RF12 [#22](https://github.com/dannyb78/accordi/issues/22), alta: salvare e sincronizzare tonalità di Daniele fra dispositivi. RF23 [#67](https://github.com/dannyb78/accordi/issues/67), bassa: velocità autoscroll, comando Salva e richiesta di conferma all'uscita in presenza di modifiche. Sfruttare il contratto comune se semplice; RF23 non blocca RF12. Nessuna modifica alle sorgenti CRD. D03, D13–D15, D19 e D21 restano valide.

## M01 · AC02 (progettazione)

- Valutare architettura gratuita e semplice per dati personali riservati, distinti dal repository pubblico, dalle playlist e dagli asset PWA pubblicati. Non salvare preferenze reali in accordi/main, nel catalogo o negli snapshot pubblici, nemmeno se nascoste dall'interfaccia. Un repository privato dedicato è un'opzione da confrontare, non una scelta già autorizzata. Valutare accesso autenticato, permessi effettivi e granularità PAT, eventuali token distinti, disponibilità offline locale, costo, revoca, riuso dell'adapter D21 e rischi. Non introdurre multiutente, gestione multirepository del repertorio o servizi non approvati.
- Distinguere cache applicativa pubblica e dati personali locali. Definire lettura e sincronizzazione su due dispositivi di Daniele, stato/visibilità di sessione, lettura offline delle preferenze eventualmente già acquisite, separazione da sessioni ospiti, rimozione dei dati e logout; proporre eventuale persistenza locale dei soli valori non segreti e spiegare i rischi su dispositivi condivisi. Nessun token persistente. Nessun invio automatico in coda, gestione perdita risposta e conflitti. Per visitatori non autenticati, modifiche musicali temporanee senza scritture.
- Definire contratto di persistenza con riferimento composto (collectionId, songId), schema e revisioni, rappresentazione dell'offset in semitoni rispetto all'originale e, se semplice, velocità autoscroll, valori assenti/reset. Considerare modifica musicale della sorgente, rinomina e ritiro senza associazioni arbitrarie. Stabilire comportamento online/offline, eventuale refresh esplicito, rischio di pubblicazione e alternative. Evitare di ricostruire o pubblicare l'app a ogni cambio di preferenza privata.
- Proporre ad AC00 e Daniele raccomandazione, criteri di prova, costi e autorizzazioni eventualmente necessarie. Prove esclusivamente sintetiche e simulate; nessun repository nuovo, PAT, configurazione, scrittura reale o pubblicazione senza consenso. M01 non anticipa sviluppo RF15 o autenticazione multiutente.

## M02 · AC01, dopo accettazione architetturale

Definire schema e validazione condivisa, riferimenti composti, gestione conflitti, proprietà opzionali per RF23, fixture sintetiche e contratto AC03/AC02. Nessuna preferenza reale nel Git pubblico; nessuna modifica a CRD, UUID o playlist.

## M03 · AC03

Integrare nel lettore ripristino delle preferenze e salvataggio esplicito secondo M01/M02. RF23: velocità ripristinata senza avvio scorrimento; comando Salva abilitato solo per differenze; richiesta Salva / Non salvare / Annulla durante navigazione interna con modifiche non salvate, incluso cambio brano playlist e Indietro. Annulla conserva lettura, Non salvare mantiene preferenze precedenti, Salva continua solo se confermato; errori/offline non perdono la bozza. Chiusura forzata della PWA non garantisce prompt personalizzato. Preservare comandi lettore e navigazione, permessi e gestione multiraccolta. Se RF23 risulta più complessa, completare prima RF12.

## M04 · AC02 e AC00

Regressioni 360/768/1280, omonimi, ripetizioni, ritiri e rinomine; due dispositivi, conflitti, errori, offline, logout e protezione dati/cache. Prove sintetiche prima; collaudo reale e nuovo deploy soltanto previa autorizzazione. Preservare Preview v0.6b, D18, automazione di brani e playlist, registri e CRD. AC00 accetta #22 al termine; #67 separata finché non soddisfatta.
