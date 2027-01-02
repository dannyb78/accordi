# 01 · Requisiti approvati

| Priorità | Funzioni |
|---|---|
| Essenziale | RF01 catalogo automatico, RF02 ricerca, RF03 ChordPro, RF04 impaginazione originale, RF05 allineamento sillabico, RF06 trasposizione inclusi i bassi, RF07 autoscroll regolabile, RF08 accordi colorati |
| Alta | RF09 playlist JSON GitHub, RF10 editor playlist, RF11 navigazione, RF12 tonalità condivisa per brano sincronizzata tra dispositivi, RF13 offline, RF14 schermo acceso, RF15 editor testuale con salvataggio su GitHub (#164), RF16 notazione italiana o internazionale (#165) |
| Media | RF17 modalità scura (#166), [RF22 nascondere accordi](https://github.com/dannyb78/accordi/issues/40), importazione CRD (#76) |
| Bassa | RF20 schermo intero (#168), RF19 dimensione caratteri, [RF23 velocità autoscroll e salvataggio preferenze](https://github.com/dannyb78/accordi/issues/67), [Indietro dal lettore web al catalogo](https://github.com/dannyb78/accordi/issues/46), import/export archivio musicale (#95) |
| Molto bassa | RF18 diagrammi (#167), import/export playlist (#75), accordatore (#77), avviso aggiornamento PWA (#64) |

RF10 comprende creazione, rinomina, modifica, eliminazione delle liste e selezione dal catalogo. Riordinare o rimuovere una voce deve lasciare intatto il brano. RF11 mantiene l’ordine e la posizione corrente passando da un brano all’altro senza tornare all’elenco.

[RF21](https://github.com/dannyb78/accordi/issues/12) superato da D63: bonifica straordinaria del repertorio, senza strumento permanente.

RF22 consente di leggere solo il testo e ripristinare gli accordi nella trasposizione corrente senza modificare il CRD. Il comando usa un'icona contestuale chitarra/microfono e mantiene la scelta in sessionStorage per la durata della sessione della scheda, anche durante navigazione e reload; una nuova sessione parte con gli accordi visibili.

RF23 (priorità bassa) estende RF12 con velocità autoscroll per riferimento composto, ripristinata all’apertura senza avvio automatico; Salva attivo per trasposizione o velocità modificate. Salvataggio solo esplicito dall'amministratore. L'uscita dal lettore, Indietro e navigazione playlist non mostrano conferma e non salvano: le modifiche non salvate sono temporanee. Nessun prompt in uscita, nessuna scrittura automatica; gestione errori/conflitti preserva la bozza finché resta aperta la lettura. Consultazione senza login, modifiche visitatore temporanee. [#67](https://github.com/dannyb78/accordi/issues/67).

RF12/RF23: impostazioni musicali pubbliche condivise, scrittura esclusivamente amministrativa D21; personalizzazione per utente rinviata al futuro login (D22).

RF24 · Rifinitura visiva dei comandi del lettore: icona musicale per la modalità suona, maggiore separazione tra i controlli, etichetta «Traspositore», stato cromatico Avvia/Pausa coerente con l'autoplay effettivo e rimozione del marchio di ripiego sopra il titolo in assenza di metadati. Nessuna modifica alle funzioni musicali, ai dati o alla persistenza RF22. Tracciamento: [#105](https://github.com/dannyb78/accordi/issues/105).

## Stato audit · 25 dicembre 2026
RF12 (#22) e RF23 (#67) accettate e chiuse dopo collaudo utente; RF19 e RF22 completate. RF21 (#12) superato da D63; storico in decisioni e Issue #12. #132 bozze offline invariata.

## AC00 · Consolidamento amministrativo · 26 dicembre 2026

D63 (#12): bonifica completa del repertorio effettivo, priorità alta prima dell'implementazione D61. Audit temporaneo in sola lettura, correzioni controllate, dubbi musicali risolti con Daniele, confronto prima/dopo e regressione. Nessun tool permanente, workflow dedicato o modifica parser per compensare conversioni errate. Verificare sintassi ChordPro prima dei futuri caricamenti. PR #101 chiusa senza merge. Vedere D63 in decisioni.

RF16: priorità alta approvata il 28 dicembre 2026; implementazione dopo M03, preservando CRD, trasposizione, bassi e suffissi. Nessun contratto tecnico anticipato.

## AC00 · M03.4 · 28 dicembre 2026
D61 (#185) e RF16 (#165) ad alta priorità dopo M03, versione da ratificare. D56 (#172) completata; nessun nuovo requisito. #132 mantiene la priorità bassa della roadmap vigente.

## Aggiornamento AC00 · 30 dicembre 2026

D61 e RF16 sono completate. RF15 ha [priorità alta](https://github.com/dannyb78/accordi/issues/164#issuecomment-8170309517). AC05 definisce in E01 modifica del CRD, anteprima locale nel lettore, diagnostica degli accordi, gestione dei conflitti e pubblicazione remota separata. Preservare originali, UUID e riferimenti. L’importazione di un singolo CRD (#76) resta distinta a priorità media.

## Scarica PDF del brano — #241 (2 gennaio 2027)

Requisito approvato da Daniele: comando Scarica PDF nella schermata brano; in modalità Suona esporta testo e accordi, in modalità Canta solo testo. Priorità alta, milestone da ratificare. Preservare CRD e dati esistenti; rispettare LICENSING.md. Tonalità, notazione, impaginazione e disponibilità offline da definire in progettazione. [Issue #241](https://github.com/dannyb78/accordi/issues/241). Nessun mandato implementativo.

## Chatbot GPT integrato — #243 (2 gennaio 2027)

Requisito approvato da Daniele: interfaccia GPT per raccogliere segnalazioni di problemi e richieste funzionali da sottoporre a Daniele. Nessun intervento autonomo. Priorità bassa, post v1.0. In progettazione valutare riservatezza, autenticazione, sicurezza, raggruppamento e costi. [Issue #243](https://github.com/dannyb78/accordi/issues/243). Nessuna implementazione, servizio o spesa autorizzati.
