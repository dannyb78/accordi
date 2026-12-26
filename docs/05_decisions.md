# 05 · Decisioni del 21 dicembre 2026

- D01 Consultazione pubblica tramite link. Il link non limita la visibilità. In futuro accesso riservato a un gruppo.
- D02 Collaboratori sulle playlist e solo Daniele sui brani. In futuro sola amministrazione di Daniele.
- D03 Tonalità di Daniele sincronizzate tra dispositivi. Preferenze di eventuali collaboratori da chiarire.
- D04 Ammessi servizi gratuiti aggiuntivi, con approvazione prima dell’attivazione.
- D05 ChordSheetJS prima candidata al collaudo. Rimosso il vecchio bundle su indicazione di Daniele.
- D06 Valutazione tecnica della scrittura delegata ad AC00.
- D07 Struttura e gestione ordinaria del repository autorizzate come indicato in AGENTS.md.
- D08 Scegliere il campione durante il prototipo. L’archivio è una copia di prova.
- D09 Bassi alternativi essenziali. Cambio di notazione a priorità bassa. Rinviare la pulizia delle sorgenti a dopo il collaudo.

## 22 dicembre 2026 · AC00

- D10 Confermata v0.1 dopo le prove di Daniele. Chiusa tecnicamente v0.2 con la verifica della Issue #10. Decisioni di avanzamento senza distribuzione.
- D11 Confermata ChordSheetJS 18.0.0 con adattatore e rendering personalizzato. Preferire per le nuove strofe `{start_of_verse: label="Nome"}` ed `{end_of_verse}`. Continuare a leggere `{Verse:Nome}`.
- D12 Prima catalogo locale (#4), poi integrazione (#14). Bonifica (#6) rinviata. RF21 (#12) resta a bassa priorità, indipendente dalla v0.3.

## Prima release · 22 dicembre 2026

- D13 Rinviare multiutente e ruoli. D02 resta una prospettiva futura.
- D14 Solo Daniele potrà salvare modifiche tramite autenticazione semplificata da verificare. Chiunque potrà trasporre sul proprio dispositivo senza alterare sorgenti o preferenze sincronizzate.
- D15 RF12 passa alla v0.7 con priorità alta. Chiusa v0.4 nel perimetro locale approvato.
- D16 Anticipare HTTPS e PWA alla v0.5. Pubblicazione e configurazioni richiedono consenso separato.

## AC02 · 22 dicembre 2026

- D17 Approvata GPL-2.0-only per il software Chords Viewer. Ambito e componenti esclusi in [LICENSING.md](../LICENSING.md).
- D18 Approvati esclusivamente i due esercizi sintetici per la prima distribuzione HTTPS. Attivazione, configurazioni e pubblicazione restano da autorizzare separatamente.

## Prima pubblicazione · 22 dicembre 2026

Daniele ha autorizzato la configurazione di GitHub Actions e Pages e la pubblicazione HTTPS dei due esercizi sintetici secondo D18. Resta escluso il repertorio reale. Il consenso riguarda questa prima distribuzione.

## AC00 · Pianificazione raccolte

- D19 Introdurre le raccolte per cartella in v0.6a prima delle playlist, così da definire subito i riferimenti per raccolta e UUID. Repository distinti e accesso per login restano dopo v1.0. D18 resta invariata.

## AC00 · Chiusura v0.5

Consolidate D17, D18 e D19. Accettata la demo dei due esercizi sintetici alla revisione pubblicata 8ca66a1 sulla base del workflow 51020025882 e del collaudo Android M10. Il consenso al primo deploy non si estende alle revisioni successive o al repertorio reale. Destinazione futura personale, familiare ed eventualmente per i musicisti del coro; una clausola informativa da sola non risolve i diritti sui brani. Il ritiro del file residuo di sincronizzazione è stato autorizzato e attuato, senza modifica della cronologia. Per uso riservato resta da valutare la separazione del codice dall’archivio, inclusi storico e cache.

## AC00 · Preview personale

- D20 Daniele approva la preparazione di una PWA di prova riservata v0.6a Preview con il repertorio di lavoro, anche per collaudare aggiunte e modifiche ai CRD nel repository. Attività parallela alla v0.6b, senza modificare D18 e senza anticipare multiutente o editor. Prima verificare soluzione HTTPS riservata, persistenza degli UUID e procedura di aggiornamento. Il repository attuale è pubblico: non aggiungere contenuti privi di autorizzazione alla pubblicazione; valutare una fonte di prova riservata. Approvazione della preparazione, non di pubblicazione, attivazione di servizi, cambi di permessi/configurazioni o cronologia. [#57](https://github.com/dannyb78/accordi/issues/57).

## AC00 · Consolidamento D20 e scrittura amministrativa

D20, integrazione approvata da Daniele: Preview temporanea pubblica su /accordi/preview/ con soli dati di prova non riservati, distinta da D18, codice fissato a dd49f32. Autorizzata automazione dei dati con contents: write esclusivamente per job register, commit automatico del solo song-ids.json; build in lettura, nessun force. Il consenso riguarda questo perimetro, non altri repertori o modifiche applicative. Nessuna riservatezza tramite URL. #57 accettata; protezione archivio e accessi restano da valutare.

- D21 Per v0.6b Daniele approva fine-grained PAT limitato al repository dannyb78/accordi, Contents read/write e Metadata read richiesto, accettando il rischio di scrittura su tutto il repository in fase di test. Sessione amministrativa in memoria massimo 8 ore, logout e nuova autenticazione a refresh/chiusura; scadenza effettiva PAT separata e revoca in GitHub a fine prova. Menu Impostazioni dal catalogo, consultazione playlist senza login; multiraccolta D19 invariata. Nessuna credenziale creata; prova reale, distribuzione o ampliamento dell’automazione richiedono consenso specifico. #5 accettata; dettagli in 17_playlist.md. Multiutente rinviato.

## 23 dicembre 2026 · Consolidamento D20–D21

Daniele ha autorizzato la Preview v0.6b, il trigger playlists.json e il collaudo reale con PAT limitato. App fissata a 026f1e0, D18 a 8ca66a1; autorizzazione contents: write del job register invariata. Pubblicazione e salvataggio reale collaudati; PAT di prova revocato da Daniele. Nessuna autorizzazione estesa alle preferenze private RF12/RF23 o a nuove revisioni applicative. La scelta iniziale di persistenza riservata per v0.7 è superata da D22.

## D22 · Preferenze condivise v0.7 · 23 dicembre 2026
Daniele approva preferenze musicali pubbliche per brano, leggibili senza login e modificabili soltanto dall'amministratore mediante D21. Riutilizzare il modello playlist con documento JSON separato (nome candidato preferences.json), riferimenti composti, SHA, snapshot offline e futura automazione autorizzata. RF12 alta, RF23 bassa non bloccante. Nessun dato personale o credenziale nel documento. Modifiche ospite temporanee. In futuro valutare login, ruoli e preferenze individuali: precedenza temporanea > individuale > condivisa > originale. D22 precisa D03 e supera il vincolo di riservatezza della v0.7, non autorizza nuovi deploy o workflow.

## D23 · Accettazione M01 v0.7 · 23 dicembre 2026
AC00 approva l'architettura AC02 (PR #84) con modifiche. Un solo preferences.json pubblico con trasposizione e velocità, identità composta collectionId/songId, salvataggio amministrativo D21 e snapshot offline. Non usare impronte del CRD per sospendere preferenze: rinomina e modifiche ai byte con UUID invariato conservano i valori, ritiro inattivo e omonimo con nuovo ID non eredita. Salva è esplicito e indipendente dall'uscita: nessun prompt, nessun invio automatico, modifiche non salvate temporanee. RF23 bassa non bloccante. UI: menu uniforme e revisione del controllo Always ON in coda, non bloccanti.

## D24 · Distribuzione indipendente dei dati condivisi · 23 dicembre 2026
Daniele approva la separazione di playlist e preferenze dalla build applicativa. In modalità --live-data, lettura pubblica GitHub Contents API limitata ai due JSON, scrittura D21 con SHA indipendenti, ultima copia locale validata aggiornata dopo conferma, snapshot incorporato come fallback. Nessuna credenziale persistente, nessuna scrittura automatica, nessun cambio automatico del brano o della sequenza durante la lettura. Sincronizzazione all'avvio e nelle condizioni previste, intervallo minimo cinque minuti tra tentativi automatici e comando Sincronizza ora. D24 supera la dipendenza dalla build per i due JSON, non D21–D23. M04.3 accettata tecnicamente (PR #93, ab48c86). Daniele autorizza M04.4: aggiornamento pin e workflow, pubblicazione Preview, PAT e scritture reali di prova/ripristino, rollback; mantenere i trigger JSON fino al collaudo positivo su due dispositivi, poi rimuoverli e verificare sincronizzazione senza build. Nessun nuovo permesso, costo o servizio. D18, CRD e UUID invariati. #22 e #67 aperte fino all'accettazione finale AC00.

## D25 · Roadmap e priorità · 23 dicembre 2026
Daniele approva il programma v0.8–v1.0 e successive con queste variazioni: RF20 fullscreen molto bassa; #76 importazione CRD media; #75 import/export playlist molto bassa; #95 import/export intero archivio musicale bassa e distinta dalle playlist; RF22 solo testo media. v0.8 editor/import CRD/controllo sintattico; v0.9 modalità scura, caratteri, fullscreen, notazione, solo testo, diagrammi; v1.0 consolidamento, import/export playlist e aggiornamenti PWA. AC00 colloca #95 in v1.0 come pianificazione operativa, specifiche da definire. Accordatore senza milestone. Login, ruoli, accessi riservati e preferenze individuali dopo v1.0. Priorità molto basse non bloccanti. Nessuna anticipazione della v0.8 prima della chiusura v0.7.

## D26 · Anticipazione operativa RF22 · 23 dicembre 2026

Su richiesta dell'utente si avvia in anticipo l'implementazione dell'Issue #40 come attività indipendente, senza modificare le altre milestone. Il lettore alterna accordi visibili/nascosti con icona chitarra/microfono. Stato iniziale visibile; scelta conservata in sessionStorage per la sessione della scheda, inclusi navigazione e reload. Una nuova sessione indipendente riparte con gli accordi visibili. Il comando non modifica CRD, playlist o preferenze condivise; il ripristino mostra gli accordi nella trasposizione corrente. In modalità canta non devono rimanere righe vuote o spazi verticali prodotti soltanto dagli accordi. L'anticipazione non equivale ad accettazione finale AC00 né autorizza una nuova pubblicazione.

## D27 · Accettazione RF22 e rilascio Preview · 23 dicembre 2026

AC00 conferma l'accettazione di RF22 dopo la prova d'uso: l'utente riferisce che modalità canta e persistenza per sessione funzionano perfettamente. PR [#104](https://github.com/dannyb78/accordi/pull/104) integrata in `main` con `6ad42b3ae0b384e3c491948966b3d050defab5f1`. Run di regressione [#51404861255](https://github.com/dannyb78/accordi/actions/runs/51404861255) verde (`npm test`: 15/15; `npm run test:web`: superato; Chromium 360/768/1280 px e regressioni offline superate). Preview pubblicata dal run [#51408408574](https://github.com/dannyb78/accordi/actions/runs/51408408574), deploy Pages riuscito: https://dannyb78.github.io/accordi/preview/. Issue #40 chiusa come completata. Le successive rifiniture estetiche sono isolate in [#105](https://github.com/dannyb78/accordi/issues/105) e non modificano la persistenza RF22.

## D28 · Rifinitura visiva del lettore · 23 dicembre 2026

Su richiesta AC00 si riorganizza la barra del lettore senza cambiare la logica musicale: nota al posto della chitarra per la modalità suona, spaziatura più ampia, etichetta «Traspositore», evidenza del pulsante Avvia/Pausa solo durante autoplay realmente attivo e rimozione del fallback «CHORDS VIEWER» sopra il titolo quando mancano metadati. La logica di stato del pulsante segue il medesimo principio di Always ON: colore attivo solo in presenza dello stato effettivo. PR [#106](https://github.com/dannyb78/accordi/pull/106) integrata in main con `c0cfce4af48a5e0a7fa15598b3cd4c7c1e0296ed`; run [#51411787732](https://github.com/dannyb78/accordi/actions/runs/51411787732) verde (npm test 15/15, npm run test:web superato, verifiche responsive e offline superate). Issue #105 completata. Nessun deploy: la pubblicazione Preview resta subordinata all'autorizzazione AC00.


## D29 · Pulizia tentativo RF22 · 23 dicembre 2026

La PR iniziale [#102](https://github.com/dannyb78/accordi/pull/102) è chiusa senza merge perché superata dalla PR [#104](https://github.com/dannyb78/accordi/pull/104), integrata e collaudata. La chiusura non modifica il codice in `main` e non richiede cherry-pick o recuperi. Il branch remoto `ac03/rf22-hide-chords-20261223` è stato eliminato dall'utente. La pulizia amministrativa del tentativo iniziale è completata.


## D30 · RF19 · Dimensione caratteri temporanea · 23 dicembre 2026

Su richiesta AC00 si anticipa l'implementazione di RF19 con l'Issue [#110](https://github.com/dannyb78/accordi/issues/110). Nel lettore sono previsti due controlli A− / A+ che ridimensionano insieme testo e accordi, preservando la proporzione tra i due. La scala è temporanea per sessione della scheda e usa sessionStorage; non viene salvata nelle preferenze condivise né in modo permanente. Prima implementazione: base 100%, passo 10%, limiti 70–150%. I limiti disabilitano il rispettivo pulsante. I controlli sono collocati nella barra strumenti della visualizzazione brano. Una futura dimensione predefinita salvabile in Impostazioni resta fuori ambito e richiede valutazione separata. Nessuna modifica a CRD, UUID, playlist o preferences.json.


## D31 · RF19 · Dimensione caratteri e pubblicazione · 23 dicembre 2026

AC00 conferma il rilascio di RF19: controlli A−/A+ nella barra del lettore, testo e accordi ridimensionati insieme, scala temporanea per sessione (100%, passo 10%, limiti 70–150%), senza preferenza permanente o modifica a preferences.json. Implementazione integrata con PR #111 (commit applicativo `928ada7893d21385a1472d3a1ee1baf5d1b9f909`), test automatici #51419252047 superati. Il workflow Preview è stato corretto con PR #112 (merge `406cdbc35392279c9b2ea366787af661f336350b`) per usare esplicitamente la revisione RF19 in entrambi i checkout. Pubblicazione autorizzata dall'utente ed eseguita dal run [#51422137909](https://github.com/dannyb78/accordi/actions/runs/51422137909), con registrazione dati, build, verifiche responsive/offline/PWA e deploy Pages tutti riusciti. L'utente ha confermato il completamento del test. Nessuna modifica a CRD, UUID, playlist o preferenze musicali condivise. La dimensione predefinita persistente resta una possibile evoluzione separata.


## D32 · Regressione automatica per PR documentali · 23 dicembre 2026

Su approvazione AC00 e con l'Issue [#120](https://github.com/dannyb78/accordi/issues/120), il workflow `.github/workflows/test-pr.yml` mantiene il trigger `pull_request` verso `main` e il job/check `test`, ma determina prima l'ambito dei file modificati. Se tutti i file sono Markdown sotto `docs/`, salta configurazione Node, installazione dipendenze/Chromium e regressione applicativa; se cambia qualsiasi altro file, esegue integralmente la suite. Le PR miste sono quindi collaudate. In caso di elenco vuoto o se `git diff` non riesce a determinare le modifiche, esegue i test per prudenza: il comando è protetto da un controllo esplicito, così la modalità `bash -e` non interrompe il job prima del fallback. `workflow_dispatch` continua sempre a eseguire la regressione completa. La scelta evita che il controllo richiesto scompaia o resti pending, mantenendo un esito del job anche per le PR documentali. Nessun test, asserzione, dato o workflow di pubblicazione viene rimosso o modificato. La PR [#119](https://github.com/dannyb78/accordi/pull/119), solo documentale, è stata integrata dopo annullamento della run automatica [#51430183926](https://github.com/dannyb78/accordi/actions/runs/51430183926). Implementazione PR [#121](https://github.com/dannyb78/accordi/pull/121), integrata con commit `c57ebe677c826ccf7a87d439448a0ac984c1bf57`; regressione completa superata dal run [#51431358107](https://github.com/dannyb78/accordi/actions/runs/51431358107): npm test 15/15, npm run test:web, viewport 360/768/1280 px e integrità del repertorio. La verifica specifica del percorso solo documentale è stata superata dalla PR [#122](https://github.com/dannyb78/accordi/pull/122), run [#51431776192](https://github.com/dannyb78/accordi/actions/runs/51431776192): job/check `test` verde, rilevato che tutti i file erano Markdown sotto `docs/`, con configurazione Node, installazione dipendenze/Chromium e tutte le suite applicative saltate intenzionalmente. Il filtro conserva quindi il controllo di merge senza eseguire la regressione non pertinente.


### D32 · Fallback prudenziale del confronto Git · 23 dicembre 2026

Verifica finale successiva alle PR #121/#122: il comando `git diff` è ora racchiuso in una condizione `if ! ...; then` che imposta `run_tests=true` e termina lo step di classificazione con successo se il confronto fallisce. Questo evita che la modalità `bash -e` termini il job prima del fallback. Nessuna modifica alla regola per le PR esclusivamente Markdown o alle suite.


## D33 · Nessuna esecuzione CI per PR esclusivamente documentali · 23 dicembre 2026

Su approvazione AC00 e con l'Issue [#125](https://github.com/dannyb78/accordi/issues/125), si raffina D32: il trigger `pull_request` del workflow `.github/workflows/test-pr.yml` usa `paths-ignore` per i file Markdown sotto `docs/`, sia al livello immediato sia nelle sottocartelle (`docs/*.md` e `docs/**/*.md`). GitHub non avvia quindi il workflow e non crea run/log per PR composte esclusivamente da questi documenti. Se una PR include anche un file non ignorato, il workflow si avvia e la regressione completa resta obbligatoria. `workflow_dispatch` rimane invariato e avvia sempre tutti i test. Il controllo interno D32 resta come difesa aggiuntiva per ogni esecuzione avviata. Nessun test viene rimosso; nessuna modifica a workflow di pubblicazione, applicazione o dati. Il repository è stato verificato senza branch protection e senza rulesets: l'assenza del check per PR solo docs non lascia quindi un required check pendente nella configurazione attuale.


### Esito D33 · PR #126 · 23 dicembre 2026

PR [#126](https://github.com/dannyb78/accordi/pull/126) integrata in `main` con squash commit `153a5716a466fad32f4d24a4826725f27e11a279`. La regressione completa è stata superata nella run [#51433779138](https://github.com/dannyb78/accordi/actions/runs/51433779138): installazione dipendenze/Chromium, regressione applicativa, web/PWA e integrità repertorio tutti verdi. La verifica operativa è stata completata dalla PR solo documentale [#127](https://github.com/dannyb78/accordi/pull/127): nessuna run del workflow è stata generata per il commit della PR. Issue #125 chiusa come completata.


## D34 · RF19 · Ridimensionamento del titolo · 23 dicembre 2026

Su approvazione AC00 e con l'Issue [#117](https://github.com/dannyb78/accordi/issues/117), i controlli A−/A+ applicano lo stesso fattore di scala a titolo, testo e accordi. Il titolo conserva la propria gerarchia visiva e la dimensione base responsive; restano invariati default 100%, passo 10%, limiti 70–150% e sessionStorage per la sessione della scheda. Nessuna preferenza permanente e nessuna modifica a CRD, UUID, playlist o preferences.json.

## D35 · UI · Allineamento del comando Modalità canta · 23 dicembre 2026

Su approvazione AC00 e con l'Issue [#128](https://github.com/dannyb78/accordi/issues/128), il comando Modalità canta viene allineato verticalmente alla riga degli altri controlli del lettore. La modifica è soltanto presentazionale: dimensioni, icone, accessibilità, stato, persistenza e logica RF22 non cambiano. La verifica responsive è inclusa nel collaudo della stessa PR della rifinitura RF19, mantenendo Issue e decisione distinte.

### Esito tecnico D34/D35 · PR #129 · 23 dicembre 2026

Le modifiche RF19 #117 e UI #128 sono implementate nella PR [#129](https://github.com/dannyb78/accordi/pull/129), mantenendo separate le Issue e le decisioni. La prima esecuzione [#51436025940](https://github.com/dannyb78/accordi/actions/runs/51436025940) ha correttamente rilevato il mancato allineamento desktop; l'asserzione non è stata indebolita. Dopo la correzione del layout, la regressione è passata nella run [#51437464689](https://github.com/dannyb78/accordi/actions/runs/51437464689). È stato poi aggiunto un controllo esplicito per un titolo molto lungo alla scala 150%, su tutti i viewport, superato nella run finale [#51437993472](https://github.com/dannyb78/accordi/actions/runs/51437993472).

La run finale ha completato con successo npm test (15/15), build web, npm run test:web, controlli Chromium a 360/768/1280 px, nuova sessione, gestione di interruzione/corruzione del precache, riavvio offline e integrità del repertorio (songs/ e song-ids.json invariati). La scala del titolo, i limiti A−/A+, la modalità canta RF22 e il test di overflow del titolo lungo sono inclusi nella suite browser. La pipeline Preview usa un checkout applicativo fissato: nella stessa PR #129 entrambi i riferimenti `app` in `.github/workflows/preview.yml` vengono aggiornati al commit collaudato `7f1f39114560d0c3fca17e2e22911e2dfab2e807`, che contiene RF19 e la correzione UI. In questo modo la successiva pubblicazione non ricostruisce la precedente versione RF19 priva della rifinitura del titolo e dell'allineamento. La PR [#129](https://github.com/dannyb78/accordi/pull/129) è stata integrata in main il 23 dicembre 2026 con squash commit `5dba2f79047cf2bf4c89e1e73c527fb5b18dea81`. La CI finale [#51440017373](https://github.com/dannyb78/accordi/actions/runs/51440017373) è verde: regressione applicativa, web/PWA, viewport e integrità del repertorio superati. Il workflow Preview è fissato al commit applicativo collaudato `7f1f39114560d0c3fca17e2e22911e2dfab2e807` in entrambi i checkout `app`. La Preview pubblica non è ancora aggiornata: richiede l'avvio manuale di `Preview HTTPS (repertorio pubblico di prova)` con `publish=true` e `revision` vuota. Issue #117 e #128 sono state chiuse come completate dopo il merge e la regressione automatica.

## D36 · Accettazione M04.4 e perimetro offline · 23 dicembre 2026

AC00 accetta M04.4 dopo l'integrazione della PR [#99](https://github.com/dannyb78/accordi/pull/99) e le verifiche post-merge: due salvataggi consecutivi su `preferences.json` e assenza di workflow push associati ai commit che modificano soltanto i JSON condivisi; sincronizzazione online tra dispositivi già confermata da Daniele; workflow manuale Preview #51441121741 completato con successo. La configurazione conserva i trigger push per `songs/**` e `song-ids.json`, oltre a `workflow_dispatch`. La loro attivazione effettiva tramite un nuovo push musicale non è stata ancora provata in questa sessione e resta una verifica operativa separata, non bloccante per l'accettazione M04.4.

Il comportamento corrente offline resta quello specificato in D21–D23: il passaggio offline termina la sessione amministrativa; le modifiche temporanee non salvate non diventano persistenti e la navigazione fuori dal brano le scarta. Non si introduce persistenza di token o scrittura server offline. La conservazione multi-brano delle bozze offline è demandata esclusivamente alla nuova Issue [#132](https://github.com/dannyb78/accordi/issues/132), con salvataggio locale soltanto dopo pressione esplicita di Salva e successiva sincronizzazione esplicita dopo nuovo login. Tale evoluzione non è requisito residuo né condizione di chiusura M04.4. RF12 #22 può essere pianificata separatamente; #67 resta distinta.

## D37 · Review grafica aggregata · menu, indicatori PWA e release · 23 dicembre 2026

AC00 approva di accorpare in un'unica review grafica le piccole attività UI già in coda, mantenendo separate le Issue per la tracciabilità. La consegna è la PR [#136](https://github.com/dannyb78/accordi/pull/136), che raccoglie #64, #85, #86, #100, #131 e #134.

- **Menu (#85):** mantenere le etichette testuali dei tre tab principali Libreria, Playlist e Impostazioni; il guadagno spaziale della variante solo icone è trascurabile. I controlli di stato e blocco sono invece solo icone.
- **Indicatore connessione (#134):** quattro stati: frecce circolari animate durante sincronizzazione/aggiornamento in corso; Wi-Fi acceso online e sincronizzato; Wi-Fi barrato acceso offline con repertorio locale pronto; Wi-Fi barrato con X attenuata offline senza repertorio locale. Tooltip e nomi accessibili descrivono lo stato. L'icona offline pronta è illuminata.
- **Aggiornamento PWA (#64):** controllo all'avvio, al ritorno in foreground e ogni 60 secondi solo online e con pagina visibile; icona dedicata attiva soltanto quando il nuovo worker è waiting. Nessun refresh forzato.
- **Wake Lock (#86/#134):** icona monitor/lucchetto all'estrema destra, nessun testo o spunta visibile; evidenziazione solo a blocco effettivamente acquisito. La logica di acquisizione/rilascio resta invariata.
- **Dati condivisi (#100):** rinominare il comando in «Aggiorna dati condivisi» senza cambiare letture, SHA o scritture; nessun PUT automatico.
- **Release (#131):** incorporare revisione applicativa, eventuale revisione snapshot dati di fallback e data/ora build UTC. Non confondere snapshot e dati live; nessuna richiesta di rete o telemetria.

Tutti e tre i controlli iconici non mostrano testo permanente; sono ammessi tooltip e nomi accessibili. Nessuna modifica a CRD, UUID, dati musicali, permessi o servizi. La Preview non viene pubblicata automaticamente; richiede autorizzazione esplicita separata.

### Esito D37 · integrazione e tracciabilità

La PR [#136](https://github.com/dannyb78/accordi/pull/136) è stata integrata in main il 23 dicembre 2026 con squash commit `8ba291ed56c4e51dc2bc58e8be8c927fa1db00d1`. La regressione completa finale [#51458304657](https://github.com/dannyb78/accordi/actions/runs/51458304657), associata al commit candidato `ebfc34b5fbde18de65e368f113fc64b425c12b53`, è riuscita. Le Issue #64, #85, #86, #100, #131 e #134 sono state aggiornate e chiuse. Nessuna pubblicazione Preview è stata avviata; resta necessaria autorizzazione esplicita. La sequenza di attivazioni ripetute dei workflow è tracciata separatamente nella Issue [#137](https://github.com/dannyb78/accordi/issues/137), priorità alta, senza anticiparne l'implementazione o modificare i trigger in questa consegna.


## D38 · Correzione del test di pubblicazione Preview · 24 dicembre 2026

La run Preview [#51459371861](https://github.com/dannyb78/accordi/actions/runs/51459371861) ha completato il job `register`, ma il job `build` è fallito nel test Playwright prima del deploy. Il test applicava il selettore `#connectionState` sia alla demo D18 (`/accordi/`) sia alla nuova Preview (`/accordi/preview/`), benché la demo esponga lo stato «Disponibile offline» e la Preview esponga `#connectionState[data-state]`. Il deploy è stato correttamente saltato; il log non dimostra un difetto del codice applicativo.

La correzione tracciata nella [Issue #139](https://github.com/dannyb78/accordi/issues/139) separa `demoReady` e `previewReady`, usando il testo previsto dalla demo e uno stato DOM opzionale/controllato per la Preview. Il workflow recupera `preview.test.mjs` da un checkout separato della revisione che ha avviato il workflow (`github.sha`), indipendente dal ref dati eventualmente selezionato e dal pin del codice applicativo. Viene eseguito anche `node --check` prima della suite.

Restano invariati codice applicativo e demo, pin applicativi, trigger, permessi, condizioni di pubblicazione, contenuti musicali e copertura delle verifiche. La correzione non affronta né modifica la strategia di attivazione dei workflow, che resta separata nell'Issue [#137](https://github.com/dannyb78/accordi/issues/137). La pubblicazione Preview continua a richiedere l'avvio manuale già previsto. La correzione è stata integrata con PR [#140](https://github.com/dannyb78/accordi/pull/140), squash commit `7d47b3c34a400a87a958534b23eeea2af79c3685`; la regressione automatica PR [#51460715826](https://github.com/dannyb78/accordi/actions/runs/51460715826) è riuscita integralmente (installazione dipendenze/Chromium, npm test, npm run test:web e integrità del repertorio). Issue #139 chiusa. Il workflow Preview non è ancora stato rieseguito dopo la correzione e resta il collaudo end-to-end necessario prima di dichiarare ripristinata la pubblicazione.


## D39 · Timestamp deterministico nei test di rollback Preview · 24 dicembre 2026

La run Preview [#51461571698](https://github.com/dannyb78/accordi/actions/runs/51461571698) ha superato la verifica principale della demo e della Preview (168 brani offline, viewport 360/768/1280) e si è fermata nel test A/B/rollback `preview-update.test.mjs`, durante il confronto byte-per-byte della build iniziale A con il ripristino R. La causa è il timestamp `builtAt` dei metadati release: viene incorporato nel bundle JavaScript e cambia a ogni build, modificando anche l'hash del nome asset. Il codice e i dati erano gli stessi; il test non isolava il timestamp variabile.

D39 mantiene il controllo byte-per-byte e rende deterministiche soltanto le build sintetiche: `build-preview.mjs` accetta `APP_BUILD_TIME` esplicito, mentre `preview-update.test.mjs` usa lo stesso timestamp fisso per A, B e R. Nel blocco `finally` il test elimina l'override e ricostruisce `dist/preview` con timestamp reale. Le build normali continuano a usare `new Date().toISOString()`. Entrambi i checkout applicativi del workflow Preview sono aggiornati alla revisione che contiene la correzione. Nessun cambiamento a dati, UUID, logica utente, trigger o perimetro di pubblicazione. Tracciamento: [Issue #141](https://github.com/dannyb78/accordi/issues/141). Esito implementazione: PR [#142](https://github.com/dannyb78/accordi/pull/142) integrata in main con squash commit `4786dd71d1e9b737cb82099be6f6794b2441a4c8`. La regressione PR [#51462446975](https://github.com/dannyb78/accordi/actions/runs/51462446975) è riuscita: installazione dipendenze/Chromium, regressione applicativa, regressione web/PWA e integrità del repertorio. La CI PR non esegue il test specifico Preview A/B/rollback; occorre confermarlo nella successiva esecuzione manuale del workflow Preview.


## D40 · Coerenza tra demo D18 pubblicata e checkout usato dalla Preview · 24 dicembre 2026

La run Preview [#51463206995](https://github.com/dannyb78/accordi/actions/runs/51463206995) ha superato `register`, preparazione dati, build della demo e build della Preview; si è arrestata in `prepare-preview.py:37` durante il confronto dei membri di `sorgenti.zip` con l'archivio online. Il deploy è stato correttamente saltato. La demo D18 appena pubblicata dalla run [#51462828669](https://github.com/dannyb78/accordi/actions/runs/51462828669) proviene dal commit `5767ceb0b639689793f28cf6e0216a00b5e33a71`, mentre il workflow Preview ricostruiva la demo dal vecchio pin `8ca66a106862c1a4606820374c3f876f25933041`. Nel frattempo il pacchetto sorgenti D18 è stato ampliato con i file di playlist e preferenze: i due ZIP non avevano più gli stessi membri.

La correzione aggiorna esclusivamente il checkout `demo` in `.github/workflows/preview.yml` al commit che ha prodotto la D18 attualmente pubblicata. La verifica resta rigorosa: confronta l'elenco completo dei membri e i byte di ogni file dello ZIP online, poi conserva esattamente lo ZIP pubblicato. Non vengono rimossi controlli né introdotte eccezioni. Il pin applicativo Preview, il test Playwright, i dati, UUID, trigger, permessi, demo pubblicata e logica applicativa restano invariati. Tracciamento: [Issue #143](https://github.com/dannyb78/accordi/issues/143). La correzione è considerata verificata soltanto dopo la regressione PR e una nuova esecuzione manuale Preview completa, con test e deploy riusciti; il merge non avvia la pubblicazione.


### Esito implementazione · PR #144 · 24 dicembre 2026

PR [#144](https://github.com/dannyb78/accordi/pull/144) integrata in `main` con squash commit `e43faf718566547a8b72772ebf434db40cd96d7d`; Issue [#143](https://github.com/dannyb78/accordi/issues/143) chiusa. La regressione PR [#51463739360](https://github.com/dannyb78/accordi/actions/runs/51463739360) è riuscita: regressione applicativa, web/PWA e controllo d'integrità del repertorio tutti verdi. Il workflow Preview non è stato avviato dal merge perché i trigger push restano limitati a `songs/**` e `song-ids.json`. **Resta la verifica end-to-end manuale**: avviare Preview con `publish=true` e `revision` vuota e confermare la corrispondenza ZIP D18, tutte le suite, A/B/rollback e deploy. Nessuna pubblicazione è stata avviata dalla PR.


## D41 · Build D18 riproducibile nella pipeline Preview · 24 dicembre 2026

La D18 deve poter essere ricostruita byte-per-byte dalla Preview senza indebolire i controlli. Il timestamp `APP_BUILD_TIME` incorporato nell'app non può dipendere dall'ora della singola esecuzione: entrambe le pipeline lo ricavano dalla data di commit del medesimo SHA sorgente. Il workflow Demo fissa il checkout a `${{ github.sha }}`; il workflow Preview ricostruisce D18 dallo stesso SHA e calcola lo stesso timestamp. Il timestamp è quindi metadato di build riproducibile riferito alla revisione sorgente, non l'ora effettiva di completamento del deploy. Restano obbligatori i confronti byte-per-byte di tutti i file D18, compreso `sw.js`, e il controllo completo dello ZIP. Per la nuova release la sequenza operativa è: merge della correzione, deploy manuale Demo, poi Preview manuale sullo stesso commit, senza commit intermedi. Nessun trigger, contenuto musicale, UUID o dato condiviso è modificato.


### Esito implementazione · PR #146 · 24 dicembre 2026

PR [#146](https://github.com/dannyb78/accordi/pull/146) integrata in `main` con squash commit `b78848d9a38e76e93ec57d442255a085cbc18df0`; Issue [#145](https://github.com/dannyb78/accordi/issues/145) chiusa. La CI [#51465293457](https://github.com/dannyb78/accordi/actions/runs/51465293457) è terminata con successo: `npm test`, `npm run test:web` e controllo d'integrità del repertorio tutti verdi. Nessun deploy è stato avviato dal merge. La pubblicazione della nuova build richiede, sul medesimo commit `main` senza commit intermedi, Demo manuale e poi Preview manuale; il confronto completo D18 e la suite Preview restano da verificare end-to-end.


## D42 · Test dati condivisi coerente con la UI · 24 dicembre 2026

La label accessibile del comando manuale di sincronizzazione approvata nella review grafica #136 è «Aggiorna dati condivisi». Il test `shared-data-pwa.test.mjs` deve interagire con il nome accessibile corrente, senza ripristinare o modificare la label UI. Il test viene aggiunto alla regressione CI delle PR, oltre a rimanere nella suite Preview, così eventuali divergenze tra test e interfaccia sono intercettate prima della pubblicazione. Entrambi i checkout applicativi del workflow Preview usano `${{ github.sha }}`, cioè la revisione sorgente della run, indipendente dal commit dati eventualmente selezionato con `DATA_REF`; anche il checkout test usa la stessa revisione. Nessuna modifica alla logica di sincronizzazione, grafica, playlist, preferenze, CRD o UUID; i deploy restano manuali.


### Esito implementazione · PR #148 · 24 dicembre 2026

PR [#148](https://github.com/dannyb78/accordi/pull/148) integrata in `main` con squash commit `c45b3d7d2b778202366897880736994c2d53eff8`; Issue [#147](https://github.com/dannyb78/accordi/issues/147) chiusa. La CI PR [#51467709782](https://github.com/dannyb78/accordi/actions/runs/51467709782) è verde: `npm test`, `npm run test:web`, `shared-data-pwa.test.mjs` e controllo integrità del repertorio. Il test dati condivisi ha superato i tre viewport 360/768/1280 px, compresi sincronizzazione esplicita, secondo dispositivo, risposta invalida e riapertura offline. La CI non effettua deploy. La verifica end-to-end Preview e la pubblicazione restano da eseguire manualmente.


## D43 · Chiusura tecnica della pubblicazione Preview e avvio della verifica UI · 24 dicembre 2026

AC00 conferma che la pipeline Preview è finalmente completata con esito positivo sul commit `e5002d9a0b0840790b7ce6832616248e94ed90db`. Sequenza manuale eseguita sul medesimo SHA: Demo [run #51531181700](https://github.com/dannyb78/accordi/actions/runs/51531181700), poi Preview [run #51531470396](https://github.com/dannyb78/accordi/actions/runs/51531470396). Tutti i job `register`, `build` e `deploy` della Preview sono verdi. Il controllo D18 riproducibile e il confronto di `sorgenti.zip` sono riusciti; Preview generata con 168 brani e verificata offline ai viewport 360/768/1280 px; test A/B, nuovo UUID, rollback/cache, suite playlist e suite dati condivisi completate. La riga `Registro incompleto` nel test A/B è l'asserzione negativa prevista, seguita dal completamento positivo del test.

La pubblicazione rende nuovamente disponibile la Preview per il collaudo della UI. L'utente segnala che la revisione grafica necessita di correzioni: lo stato tecnico della pipeline è quindi distinto dall'accettazione estetica/funzionale AC00. Nessuna nuova correzione grafica è autorizzata o definita da questa decisione; attendere le indicazioni dell'utente, poi tradurle in Issue e criteri verificabili, mantenendo separate le modifiche e aggregando quelle compatibili nella stessa review. Restano valide le regole AGENTS.md: branch dedicato, PR, test pertinenti, documentazione e nessuna pubblicazione senza autorizzazione esplicita.

## D44 · Review UI · icone coerenti e lettore responsive per modalità · 24 dicembre 2026

AC00 consolida la successiva revisione grafica in due attività distinte per tracciabilità, da implementare insieme in un'unica PR:

1. **Barra principale — Issue [#150](https://github.com/dannyb78/accordi/issues/150).** Uniformare dimensione visiva e allineamento dei tre controlli iconici di stato (connessione/sincronizzazione, aggiornamento PWA, Wake Lock), correggendo in particolare la centratura del monitor/lucchetto. Il pulsante Wake Lock può avere un'area leggermente più ampia, ma l'icona deve essere centrata. La correzione è globale, inclusi i viewport desktop; stati, tooltip, nomi accessibili, target e logiche restano invariati.
2. **Lettore — Issue [#151](https://github.com/dannyb78/accordi/issues/151).** Il layout deve adattarsi allo spazio realmente disponibile, non alla marca/modello o alla categoria di dispositivo. In Modalità accordi restano disponibili traspositore e autoscroll; sui viewport stretti i comandi occupano al massimo due righe e il controllo dell'autoscroll/velocità ha larghezza contenuta, senza allargarsi inutilmente a tutta riga. In Modalità Canta si nascondono traspositore e tutti i controlli dell'autoscroll; un eventuale autoscroll in corso viene fermato e non riparte automaticamente tornando alla modalità accordi. La tonalità già selezionata non viene azzerata. A−/A+ restano disponibili in entrambe le modalità e non vengono spostati accanto al titolo in questa fase.

La risposta responsive deve coprire un'ampia gamma di viewport e orientamenti, non essere calibrata sui dispositivi personali dell'utente. PC, tablet e smartphone sono casi d'uso, non categorie rigide nel codice. Conservare leggibilità, target accessibili e comportamento desktop già corretto. Nessuna funzione viene eliminata.

Le issue rimangono distinte e hanno criteri di accettazione propri; la loro implementazione viene aggregata in una sola PR della prossima review UI. Prima del codice si parte da una verifica visiva e automatica dei viewport rappresentativi; includere regressioni RF19/RF22, trasposizione, autoscroll, Wake Lock e navigazione. Nessuna modifica applicativa è stata ancora eseguita; nessuna pubblicazione Preview senza autorizzazione esplicita.

## D45 · Strategia CI Draft/Ready · 24 dicembre 2026

AC00 accetta CI01–CI06 (PR #161, squash 489055a986bd5d1e2a9d92460161afb56ecc6b34) e approva la strategia Draft/Ready: raggruppare gli aggiornamenti, test manuali intermedi disponibili, regressione automatica completa al passaggio Ready e ai successivi aggiornamenti rilevanti, concurrency invariata. Verificare head, baseline main e candidato effettivamente testato prima del merge; job saltati non equivalgono a successo. D32/D33, copertura, repertorio e trigger di pubblicazione/dati invariati. Implementazione in I04/I05 secondo i 14 criteri del piano M02; Issue #137 aperta fino a collaudo e misurazione. Nessuna anticipazione di I02 o modifica ai workflow. Consumo runner non ancora misurato.

## D49 · Audit backlog e riallineamento roadmap · 25 dicembre 2026

Daniele approva: RF16 (#165) media, RF20 (#168) bassa, RF18 (#167) molto bassa; #150 e #151 alta, #154 media, #163 alta, #98 bassa (misurare dopo M02), #41 molto bassa (dopo v1.0). RF21 (#12) bassa senza milestone, fuori v0.8, assorbe #6; PR #101 sospesa. RF19 e RF22 completate. RF12 (#22) e RF23 (#67) chiuse dopo collaudo utente su due dispositivi, salvataggio online, lettura senza login dopo sincronizzazione, riavvio offline, abbandono modifiche non salvate e reset. Latenza compatibile con D24, non misurata; #132 resta aperta. Nuove Issue #164–#168 tracciano requisiti già approvati. #155 e #157 chiuse per superamento architetturale, recupero selettivo PR #156 e versione/build/data invariati. #163 resta aperta: ripristino pubblicazione CRD e valutazione distribuzione leggera, scelta con AC00 prima di I02. Nessuna anticipazione v0.8, modifica applicativa o deploy. D45 ufficiale CI invariata; numerazione candidata D45–D48 della PR #153 da riconciliare prima del merge. D49 supera le sole priorità e pianificazioni incompatibili delle decisioni precedenti.

## D50 · I01bis – Distribuzione indipendente del repertorio · 25 dicembre 2026

Daniele approva la soluzione ibrida in M02: snapshot iniziale incorporato e aggiornamenti completi indipendenti, atomici; IndexedDB preferenziale previa verifica; intervallo automatico minimo cinque minuti; attivazione al ritorno alla libreria, nessuna interruzione della sessione musicale; comandi manuali distinti repertorio/dati condivisi; copie iniziale, attiva e precedente. Pages confermato per la PWA; destinazione repertorio da scegliere dopo confronto tecnico Pages/repository GitHub, privilegiando semplicità, affidabilità e assenza di nuovi costi. Valutare futura dismissione HTML autonomo, senza rimozione ora. Attendere M02 per #163, nessun ripristino temporaneo. D21–D24 e strategia D45 preservate; eventuali nuovi trigger repertorio da approvare in I05, non attivati ora. PR #153 prioritaria; I02 non avviata. Approvazione Daniele acquisita, accettazione definitiva AC00 confermata. Dettagli e criteri in docs/20_consolidamento_m02.md.

## D51 · Architettura tecnica del repertorio indipendente · 25 dicembre 2026

AC00 accetta definitivamente I02.0 a livello progettuale e assegna D51. D51.01 Raw preferenziale per repertorio, Pages per PWA; D51.02 branch tecnico dati nello stesso repository; D51.03 IndexedDB nativo; D51.04 manifest e snapshot completo schema 1; D51.05 revisione progressiva, SHA sorgente e SHA-256; D51.06 compatibilità per schema; D51.07 pubblicazioni serializzate e controllo transazionale; D51.08 rollback indipendente; D51.09 verifiche mirate senza prototipo separato; D51.10 preservare D21–D24, D45, D49, D50 e RP01–RP20; D51.11 isolare persistenza e sincronizzazione dei dati personali per futura gestione multiutente, senza anticipare login, #41, servizi o modifiche D24. Approvazione Daniele acquisita; dettagli e limiti in docs/20_consolidamento_m02.md. Nessuna implementazione, configurazione o pubblicazione autorizzata da questa registrazione.


AC00 · 25 dicembre 2026: I01bis/D50 e I02.0/D51 accettati definitivamente a livello progettuale e documentale. D51.01–D51.11 corrispondono alle proposte P06-D01–D11 approvate. Verifiche runtime residue confermate nelle fasi I02–I06; riprodurre P01/VT08 e chiarire incongruenza gzip 70485/70348 byte. I01.3/PR #153 prioritaria; nessuna implementazione I02 prima dell'accettazione I01. Nessuna pubblicazione autorizzata.

## D52 · Implementazione candidata review UI #150/#151 · 24 dicembre 2026

La PR unica #150/#151 uniforma le aree e la centratura delle tre icone di stato nella barra principale (Wake Lock leggermente più ampio, SVG centrato) e rende il lettore dipendente sia dallo spazio disponibile sia dalla modalità funzionale. In Modalità Canta vengono nascosti traspositore, Avvia/Pausa e cursore velocità; un autoscroll attivo viene fermato senza riavvio automatico. In modalità accordi i comandi restano disponibili, con cursore velocità contenuto e massimo due righe sui viewport stretti. A−/A+ e tonalità non cambiano. Nessuna regola è associata a marca/modello; nessuna modifica a dati musicali, playlist o preferenze. L'accettazione resta subordinata a CI e collaudo.


## D53 · Etichetta raccolta corrente e sospensione temporanea multiraccolta · 24 dicembre 2026

Su richiesta dell'utente, la raccolta attualmente configurata viene rinominata «coro Palazzaccio». La modifica riguarda esclusivamente il campo `label` in `collections.json`: `collectionId`, radice `.`, cartella `songs/`, `song-ids.json`, CRD, UUID e riferimenti restano invariati. La gestione multi-raccolta, già sviluppata e integrata in v0.6a, viene temporaneamente sospesa: non aggiungere né attivare una seconda raccolta e non ampliare la Preview. La ripresa richiederà una decisione separata prima della pubblicazione. Issue [#154](https://github.com/dannyb78/accordi/issues/154). La rinomina è verificata dai test di configurazione; nessuna modifica a playlist o preferenze.

La stessa revisione corregge la UI #150/#151: a viewport stretti i quattro controlli del lettore sono disposti in una griglia a due colonne/due righe; la larghezza della barra velocità è limitata a 120 CSS px. Il test di larghezza si applica ai viewport stretti, non impone un limite artificiale al layout desktop. Nessun breakpoint per marca/modello. La PR unica resta soggetta a regressione completa e accettazione; nessuna pubblicazione è autorizzata da D53.


## D54 · Sospensione temporanea review UI #150/#151 e rinomina raccolta · 24 dicembre 2026

Su richiesta dell'utente, la PR [#153](https://github.com/dannyb78/accordi/pull/153) viene lasciata aperta e non integrata; il branch conserva il lavoro candidato, inclusa la rinomina della raccolta corrente. La review è sospesa fino alla ripresa in una sessione successiva con modello più avanzato, prevista non prima del 27 dicembre. Nessuna ulteriore correzione, merge o pubblicazione va eseguita nel frattempo.

Motivo: la CI [#51568108959](https://github.com/dannyb78/accordi/actions/runs/51568108959) è fallita in `web.test.mjs` durante l'attesa di uno scroll effettivo (`scrollY > 0`) a 768 px. L'analisi indica che la fixture breve può non produrre overflow verticale a quel viewport; è stata quindi aggiunta nella PR una spaziatura artificiale controllata prima della prova autoscroll (commit `9274a43e23054f6d75e4049e834b0bebd07b1066`). Questa modifica non ha ancora una CI successiva verificata. I precedenti fallimenti hanno inoltre coinvolto asserzioni responsive, selettori SVG e sequenze di test non coerenti con i controlli nascosti in Modalità Canta: serve una revisione sistematica dell'intera suite, non altre correzioni isolate.

Stato di sicurezza: `main` resta a `160200dd1725788027b2663f4ee9fcc470fa6cb3`; PR #153 aperta, non integrata; nessun deploy avviato. Issue #150, #151 e #154 restano aperte. La rinomina «coro Palazzaccio» è presente soltanto nel branch della PR e non è ancora pubblicata. La multi-raccolta resta sospesa: non creare/attivare una seconda raccolta e non ampliare la Preview. Alla ripresa, riesaminare codice, CSS, fixture e test end-to-end, verificare tutte le larghezze e le transizioni Accordi/Canta, ottenere CI verde e accettazione prima del merge; discutere separatamente le raccolte prima di qualunque aggiornamento dell'app pubblicata.

## D55 · Ripresa anticipata UI #150/#151 e completezza dei controlli Modalità Canta · 24 dicembre 2026

Su richiesta dell'utente, il lavoro sulla PR #153 è ripreso nella stessa giornata per rendere disponibili le correzioni quanto prima. La revisione del codice ha individuato un controllo autoscroll residuo: `#speedReset` (ripristino velocità) restava visibile in Modalità Canta pur essendo nascosti Avvia/Pausa e il cursore. La regola `body.sing-mode #speedReset` lo nasconde e `web.test.mjs` verifica esplicitamente che non sia visibile. Non cambia la velocità memorizzata né la logica di autoscroll.

La CI completa [#51611749708](https://github.com/dannyb78/accordi/actions/runs/51611749708) sul commit `3d54d236de21ef8288d700f727371b2dfa17f185` è terminata con successo: regressione applicativa, web/PWA, dati condivisi/PWA e integrità del repertorio. La matrice responsive comprende 320, 360, 390, 480, 600, 768, 1024, 1280 e 1440 px.

La sospensione registrata in D54 è quindi terminata su richiesta dell'utente. PR #153 resta aperta e non integrata; nessun deploy è stato avviato. Passo successivo: collaudo Preview del branch e verifica visiva. Prima di integrare/pubblicare la versione definitiva si deve comunque riprendere con l'utente la decisione sulle raccolte; la multi-raccolta resta sospesa e la rinomina `coro Palazzaccio` è ancora soltanto nel branch.

Nota di riallineamento M02 - I01.3: le sezioni precedenti relative alla PR #153 documentano lo storico del candidato. La sospensione e' superata. Restano valide le decisioni ufficiali D45, D49, D50 e D51. Nessun merge o deploy prima delle verifiche e delle autorizzazioni previste dal piano M02.

### Aggiornamento tecnico I01.3 - 25 dicembre 2026

Riallineamento candidato sulla baseline main
b435735b66652c8d67a7b20ec5369d5ffd47f088.
Merge locale 4fab2b74ffebbdb0f779688910395a2956dea703.
Numerazione candidata D52-D55 da ratificare in AC00.
Breakpoint portato da 740 a 900 CSS px dopo rilevazione
di overflow a 768 px. Canta ultimo comando musicale.
Matrice automatica estesa da 9 a 12 viewport.
Nessuna modifica alle decisioni ufficiali D45, D49-D51.
CI definitiva e collaudo HTTPS ancora necessari.


### Accettazione collaudo I01.5 - 25/12/2026

Daniele accetta il collaudo HTTPS del candidato 2b5b7d9
e l'impaginazione transitoria. Le ottimizzazioni grafiche
residue sono rinviate a dopo M02, con priorita media.

Le suite integrative playlist-pwa e multi-web falliscono
anche sulla baseline b435735. Non risultano evidenze di
nuove regressioni imputabili alla PR #153.

Proposto ad AC00 il trattamento delle anomalie in I04.
Accettazione definitiva AC00 e merge ancora pendenti.
Decisioni D45, D49, D50 e D51 preservate.


## AC00 – D56 e backlog · 25 dicembre 2026

D56 ratificata: per RF06, con trasposizione diversa da zero, normalizzare B#→C, E#→F, Cb→B, Fb→E su fondamentale e basso alternativo, preservando altezza, suffissi, slash numerici e originali a zero. La regola prevale sui precedenti criteri enarmonici limitatamente a questi casi. #172 alta: T01–T05 accettate come analisi statica; caso Gloria del Gen non riprodotto, 525 combinazioni pianificate non eseguite. Implementazione AC03 autorizzata su branch dedicato, regressione e collaudo prima del merge, coordinamento I04 prima di accettazione M02. Baseline main 3c1365ecf9a3cf9a07c4f611076d4b44074d093d, aggiornata per nuovi CRD e UUID; nessuna modifica applicativa implicita.

Backlog approvato: #175 media, layout lettore dopo M02; #177 media, ritardo autoscroll 5 secondi dopo M02; #178 bassa, ritardo e font predefinito configurabili, inizialmente condivisi e in futuro per utente, dopo #177, milestone da definire. D51.11 preservata. Nessuna pubblicazione autorizzata.


## AC00 · Riconciliazione #173/#176 e verifica #183 · 25 dicembre 2026

D52–D55 ratificate; sospensioni storiche superate, D45/D49–D51 preservate. PR #153 integrata squash c4779b819942697eead2a0e10d788527b9628430; candidato df25d88792f28222ce0abd41ea20207680cd8aff, CI 51760837489 success, collaudo HTTPS locale 20/20 accettato. Successiva pubblicazione Demo/Preview e verifica PWA positive secondo Daniele, non riverificate indipendentemente. I04 deve investigare shared-data-pwa (timeout Windows, CI Linux positiva), playlist-pwa (timeout) e multi-web (AssertionError), riprodotti anche su baseline, senza riduzione copertura. #175 media dopo M02: raggruppare Avvia/Pausa e velocità, una riga ove possibile, tablet/orizzontale, Canta ultimo. I02 autorizzata in Instant, D50/D51 e RP01–RP20 invariati. #163 aperta fino a collaudo; nessuna anticipazione v0.8.

#172 (https://github.com/dannyb78/accordi/issues/172): segnalazione Gloria del Gen a −3, B# anziché C; preservare CRD, UUID, altezza, bassi e suffissi. D56 e intervento indipendente AC03 coordinato I04 prima dell'accettazione M02. PR #183, candidato 50f697ce110035a2463e1ffe177ab12bad63ac42, CI 51799029739 success: regressione applicativa, web/PWA, dati condivisi/PWA e integrità repertorio, nessuno step di test saltato. Le 525 combinazioni sono incluse nel candidato; esito del singolo contatore non verificato nei log. Accettazione tecnica con riserva: episodio specifico non riprodotto, collaudo pendente. Nessun merge #183 o deploy autorizzato; collaudo nella prossima sessione utile senza pubblicazione dedicata. #173 e #176 assorbite documentalmente dalla #182.


## AC00 · Analisi preparatoria D57–D60

### Issue #177

D57: attesa 5 s anche alla ripresa; stati fermo/attesa/scorrimento, conto numerico nel pulsante Avvia/Pausa. Annullare con pulsante, navigazione, cambio brano, Canta, secondo piano; nessun riavvio automatico o timer duplicato. Velocità, font, trasposizione e scroll manuale non annullano l'attesa; applicare velocità corrente all'avvio effettivo.
D58: scala 1–90 px/s, passo 1, default 5 anziché 28; metà corsa dedicata a 1–10 px/s, non lineare. Preservare valore fisico delle preferenze esistenti senza riscalatura. Contratto D22–D23, validazione, reset e compatibilità client precedenti da definire con AC02; collaudo ergonomico necessario.

### Issue #175

D59: soluzione A, gruppi funzionali affiancati, Avvia/Pausa e velocità adiacenti senza riquadro aggiuntivo; countdown integrato. Una riga ove possibile, massimo due su viewport stretti; Canta ultimo comando musicale. Conservare A−/A+, traspositore, reset e D52–D55; nessun salto dimensionale durante attesa o comparsa reset. Verifiche 320–1440 CSS px, smartphone/tablet e orientamenti.

### Issue #178

D60: ritardo 0–15 s, default 5, passo 1; font 70–150%, default 100%, passo 10%. A−/A+ temporanei conservati durante sessione; precedenza temporaneo > futuro individuale > condiviso > default. Lettura pubblica, scrittura admin D21, salvataggio esplicito, SHA indipendente, conflitti, ultima copia valida offline, nessuna modifica improvvisa durante sessione musicale. Distribuzione indipendente build, integrazione Aggiorna dati condivisi. Proposta settings.json v1 con autoscrollDelaySeconds e defaultFontPercent; contratto ed estensione D24 da valutare con AC02. D51.11 preservata, nessuna anticipazione autenticazione/multiutenza/servizi/costi.

AC00 · 25/12/2026: P01–P04 accettate sulla base del resoconto AC03 e approvazione Daniele. Implementazione solo dopo accettazione M02; priorità e milestone invariate. 47 criteri pianificati, nessun test runtime; dettaglio asserzioni e contratti prima dell'implementazione. Sequenza #177, #175 (possibile PR comune con commit e criteri distinti), #178 indipendente, collaudo integrato. AC02 valuterà D22–D24 senza interrompere M02. D58/D60 accettate funzionalmente, contratto tecnico pendente. Nessuna modifica applicativa o deploy.


## D61 · Gerarchia Pacchetto → Raccolta → Brano · 26 dicembre 2026

Daniele approva tre livelli: pacchetto come unità organizzativa e futura abilitazione per utente, raccolta come unità di consultazione musicale, brano con identità permanente. Canzoniere Scout: tre raccolte distinte abilitate/disabilitate insieme; Coro Palazzaccio compatibile come pacchetto con una raccolta. packageId permanente, appartenenza univoca della raccolta, percorsi fisici indipendenti dagli ID; preservare collectionId+songId, CRD, UUID, playlist e preferenze. Playlist tra raccolte abilitate; ricerca, cartelle, migrazione, UI e granularità aggiornamenti da definire dopo M02. Abilitazione non equivale a protezione delle sorgenti pubbliche; #41, login e multiutenza non anticipati. Issue #185 alta dopo M02, milestone da definire. Durante I02 solo verifica compatibilità evolutiva D50/D51/D51.11, senza riaprire blocchi. D53 resta valida per pubblicazione corrente.

## AC00 · Consolidamento amministrativo · 26 dicembre 2026

RF21 (#12): priorità bassa, fuori v0.8, milestone da definire. Strumento permanente per elencare i CRD non conformi del repertorio effettivo, indicare file, riga e motivo, distinguere anomalie sintattiche da dubbi musicali, scegliere progressivamente il prossimo brano da correggere manualmente e aggiornare l'elenco dopo le correzioni. Nessuna correzione automatica o blocco della consultazione. Sede e modalità da decidere (autonomo o integrato, eventualmente con editor CRD). Nessun audit del repertorio di prova. PR #101 aperta e sospesa, senza merge o workflow; precedente mandato AC01 revocato. Nessun impatto M02. Precisazioni recuperate dalla PR #160, superata da D49 e dal presente consolidamento.

D56 accettata tecnicamente e funzionalmente il 26/12/2026 sul candidato #183 50f697ce110035a2463e1ffe177ab12bad63ac42. CI 51799029739 positiva; collaudo Windows riportato: 15/15 unitari, 525 combinazioni, 516 aperture, regressioni offline, cronologia e Wake Lock positive. Daniele conferma 5/5 controlli visivi su Gloria (Buttazzo), non Gloria del Gen. Avviso Vite non bloccante. #183 e #172 aperte fino a integrazione coordinata I04. Nessun nuovo test eseguito da AC00 in questo consolidamento.

Ripresa ordinaria dopo sessioni TEMP: vincolo esclusivo Instant superato dalle nuove direttive approvate in AGENTS.md. Instant per coordinamento e documentazione, Medium per sviluppo ordinario, High per concorrenza/persistenza/rollback; escalation selettiva. M01, V01–V09, I01, I01bis e I02.0–I02.4 accettati; S01–S06 completati secondo raccordo AC02. Ultimo checkpoint acquisito I02.5c.1b, branch ac02/m02-i02-repertorio, revisione 485f1f63fcec33a2ff7b01cf7fd2fe24f7657d6d; da riverificare alla ripresa AC02. I02.5c.1c concorrenza, poi errori/quota, avvio/fallback/rollback e integrazione loader; I02.6–I02.7 da completare. Anomalie Windows storiche trattate in S01–S06 secondo raccordo, regressione finale I04 obbligatoria. D58/D60 contratti pendenti; D61 sola compatibilità durante M02. Nessuna anticipazione o pubblicazione.
