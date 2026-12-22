# v0.7 · Preferenze condivise per brano (RF12 e RF23)

D22 approvata da Daniele il 23 dicembre 2026. RF12 [#22](https://github.com/dannyb78/accordi/issues/22), alta: tonalità condivisa sincronizzata fra dispositivi. RF23 [#67](https://github.com/dannyb78/accordi/issues/67), bassa non bloccante: velocità autoscroll, Salva e conferma all'uscita. Lettura pubblica, scrittura solo amministratore D21; modifiche ospite temporanee. Nessuna modifica CRD. Login, ruoli e preferenze individuali rinviati.

## M01 · AC02

Verificare riuso dell'architettura playlist: documento JSON pubblico separato (preferences.json candidato), riferimento composto collectionId/songId, revisione SHA, validazione, trasporto con allowlist fissa, sessione PAT in memoria massimo 8 ore, nessun ampliamento permessi. Definire offset in semitoni, velocità, valori assenti/reset, effetti di modifiche alla sorgente, riferimenti obsoleti, conflitti, errori, perdita risposta e assenza di scritture automatiche. Definire snapshot coerente con catalogo e playlist, lettura offline, aggiornamento della sessione dopo salvataggio confermato e propagazione agli altri dispositivi dopo build/aggiornamento PWA. Proporre estensione trigger dati senza attivarla. Nessun dato personale o credenziale nel JSON. Predisporre separazione concettuale fra valori originali, condivisi, futuri individuali e temporanei senza implementare login o multiutenza. Prove sintetiche; nessun deploy, PAT reale, scrittura reale o modifica workflow senza consenso specifico. Presentare contratto e criteri ad AC00.

## M02 · AC01

Dopo accettazione M01, definire schema, validazione condivisa, documento iniziale vuoto, fixture sintetiche e contratto AC03/AC02. Preservare CRD, UUID e playlist.

## M03 · AC03

Integrare nel lettore ripristino delle preferenze e salvataggio esplicito secondo M01/M02. RF23: velocità ripristinata senza avvio scorrimento; comando Salva abilitato solo per differenze; richiesta Salva / Non salvare / Annulla durante navigazione interna con modifiche non salvate, incluso cambio brano playlist e Indietro. Annulla conserva lettura, Non salvare mantiene preferenze precedenti, Salva continua solo se confermato; errori/offline non perdono la bozza. Chiusura forzata della PWA non garantisce prompt personalizzato. Preservare comandi lettore e navigazione, permessi e gestione multiraccolta. Se RF23 risulta più complessa, completare prima RF12.

## M04 · AC02 e AC00

Regressioni 360/768/1280, omonimi, ripetizioni, ritiri e rinomine; due dispositivi, conflitti, errori, offline, logout e isolamento credenziali e integrità dati/cache. Prove sintetiche prima; collaudo reale e nuovo deploy soltanto previa autorizzazione. Preservare Preview v0.6b, D18, automazione di brani e playlist, registri e CRD. AC00 accetta #22 al termine; #67 separata finché non soddisfatta.
