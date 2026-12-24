# 01 · Requisiti approvati

| Priorità | Funzioni |
|---|---|
| Essenziale | RF01 catalogo automatico, RF02 ricerca, RF03 ChordPro, RF04 impaginazione originale, RF05 allineamento sillabico, RF06 trasposizione inclusi i bassi, RF07 autoscroll regolabile, RF08 accordi colorati |
| Alta | RF09 playlist JSON GitHub, RF10 editor playlist, RF11 navigazione, RF12 tonalità condivisa per brano sincronizzata tra dispositivi, RF13 offline, RF14 schermo acceso |
| Media | RF15 editor testuale con salvataggio su GitHub, RF17 modalità scura, [RF22 nascondere accordi](https://github.com/dannyb78/accordi/issues/40), importazione CRD (#76) |
| Bassa | RF16 selezione notazione italiana o internazionale, RF18 diagrammi, RF19 dimensione caratteri, RF21 controllo sintattico dei CRD, [RF23 velocità autoscroll e salvataggio preferenze](https://github.com/dannyb78/accordi/issues/67), [Indietro dal lettore web al catalogo](https://github.com/dannyb78/accordi/issues/46), import/export archivio musicale (#95) |
| Molto bassa | RF20 schermo intero, import/export playlist (#75), accordatore (#77), avviso aggiornamento PWA (#64) |

RF10 comprende creazione, rinomina, modifica, eliminazione delle liste e selezione dal catalogo. Riordinare o rimuovere una voce deve lasciare intatto il brano. RF11 mantiene l’ordine e la posizione corrente passando da un brano all’altro senza tornare all’elenco.

[RF21](https://github.com/dannyb78/accordi/issues/12) individua i CRD con errori di sintassi e indica file, riga e motivo. Distingue gli errori dalle sigle da verificare musicalmente. Il controllo è in sola lettura e non blocca la consultazione.

RF22 consente di leggere solo il testo e ripristinare gli accordi nella trasposizione corrente senza modificare il CRD. Il comando usa un'icona contestuale chitarra/microfono e mantiene la scelta in sessionStorage per la durata della sessione della scheda, anche durante navigazione e reload; una nuova sessione parte con gli accordi visibili.

RF23 (priorità bassa) estende RF12 con velocità autoscroll per riferimento composto, ripristinata all’apertura senza avvio automatico; Salva attivo per trasposizione o velocità modificate. Salvataggio solo esplicito dall'amministratore. L'uscita dal lettore, Indietro e navigazione playlist non mostrano conferma e non salvano: le modifiche non salvate sono temporanee. Nessun prompt in uscita, nessuna scrittura automatica; gestione errori/conflitti preserva la bozza finché resta aperta la lettura. Consultazione senza login, modifiche visitatore temporanee. [#67](https://github.com/dannyb78/accordi/issues/67).

RF12/RF23: impostazioni musicali pubbliche condivise, scrittura esclusivamente amministrativa D21; personalizzazione per utente rinviata al futuro login (D22).

RF24 · Rifinitura visiva dei comandi del lettore: icona musicale per la modalità suona, maggiore separazione tra i controlli, etichetta «Traspositore», stato cromatico Avvia/Pausa coerente con l'autoplay effettivo e rimozione del marchio di ripiego sopra il titolo in assenza di metadati. Nessuna modifica alle funzioni musicali, ai dati o alla persistenza RF22. Tracciamento: [#105](https://github.com/dannyb78/accordi/issues/105).


## Precisazione RF21 · 24 dicembre 2026
RF21 (#12): priorità bassa, milestone da definire. Strumento permanente per elencare i CRD non conformi del repertorio effettivo, indicare file, riga e motivo, distinguere anomalie sintattiche da dubbi musicali, consentire la scelta progressiva del prossimo brano da correggere manualmente e aggiornare l'elenco dopo le correzioni. Nessuna correzione automatica, nessun blocco della consultazione. Sede e modalità da decidere (strumento autonomo o integrato, eventualmente con editor CRD). Nessun audit del repertorio di prova richiesto. PR #101 conservata aperta e sospesa, senza merge o workflow; mandato AC01 revocato. Nessun impatto su M02.
