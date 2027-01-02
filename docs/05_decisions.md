# 05 · Decisioni

> Fonte storica integrale, incluse evidenze, decisioni superate e autorizzazioni circoscritte: [baseline 370aedc](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/05_decisions.md). I riferimenti storici non sono nuovi mandati. Per checkpoint e stati correnti consultare [STATUS](STATUS.md); per priorità [roadmap](06_roadmap.md).

## D01–D19 · Fondamenti e prime release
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
- D19 Introdurre le raccolte per cartella in v0.6a prima delle playlist, così da definire subito i riferimenti per raccolta e UUID. Repository distinti e accesso per login restano dopo v1.0. D18 resta invariata.
D02 è prospettiva futura (D13); D09 e D12 sono aggiornate dalle priorità D49. D18 riguarda soltanto la demo sintetica; le autorizzazioni storiche di prima pubblicazione non si estendono a nuove distribuzioni. [storico L31–41](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/05_decisions.md#L31-L41)

## D20–D24 · Preview, amministrazione, dati condivisi
- D20 Daniele approva la preparazione di una PWA di prova riservata v0.6a Preview con il repertorio di lavoro, anche per collaudare aggiunte e modifiche ai CRD nel repository. Attività parallela alla v0.6b, senza modificare D18 e senza anticipare multiutente o editor. Prima verificare soluzione HTTPS riservata, persistenza degli UUID e procedura di aggiornamento. Il repository attuale è pubblico: non aggiungere contenuti privi di autorizzazione alla pubblicazione; valutare una fonte di prova riservata. Approvazione della preparazione, non di pubblicazione, attivazione di servizi, cambi di permessi/configurazioni o cronologia. [#57](https://github.com/dannyb78/accordi/issues/57).

## AC00 · Consolidamento D20 e scrittura amministrativa

D20, integrazione approvata da Daniele: Preview temporanea pubblica su /accordi/preview/ con soli dati di prova non riservati, distinta da D18, codice fissato a dd49f32. Autorizzata automazione dei dati con contents: write esclusivamente per job register, commit automatico del solo song-ids.json; build in lettura, nessun force. Il consenso riguarda questo perimetro, non altri repertori o modifiche applicative. Nessuna riservatezza tramite URL. #57 accettata; protezione archivio e accessi restano da valutare.

- D21 Per v0.6b Daniele approva fine-grained PAT limitato al repository dannyb78/accordi, Contents read/write e Metadata read richiesto, accettando il rischio di scrittura su tutto il repository in fase di test. Sessione amministrativa in memoria massimo 8 ore, logout e nuova autenticazione a refresh/chiusura; scadenza effettiva PAT separata e revoca in GitHub a fine prova. Menu Impostazioni dal catalogo, consultazione playlist senza login; multiraccolta D19 invariata. Nessuna credenziale creata; prova reale, distribuzione o ampliamento dell’automazione richiedono consenso specifico. #5 accettata; dettagli in 17_playlist.md. Multiutente rinviato.
## D22 · Preferenze condivise v0.7 · 23 dicembre 2026
Daniele approva preferenze musicali pubbliche per brano, leggibili senza login e modificabili soltanto dall'amministratore mediante D21. Riutilizzare il modello playlist con documento JSON separato (nome candidato preferences.json), riferimenti composti, SHA, snapshot offline e futura automazione autorizzata. RF12 alta, RF23 bassa non bloccante. Nessun dato personale o credenziale nel documento. Modifiche ospite temporanee. In futuro valutare login, ruoli e preferenze individuali: precedenza temporanea > individuale > condivisa > originale. D22 precisa D03 e supera il vincolo di riservatezza della v0.7, non autorizza nuovi deploy o workflow.

## D23 · Accettazione M01 v0.7 · 23 dicembre 2026
AC00 approva l'architettura AC02 (PR #84) con modifiche. Un solo preferences.json pubblico con trasposizione e velocità, identità composta collectionId/songId, salvataggio amministrativo D21 e snapshot offline. Non usare impronte del CRD per sospendere preferenze: rinomina e modifiche ai byte con UUID invariato conservano i valori, ritiro inattivo e omonimo con nuovo ID non eredita. Salva è esplicito e indipendente dall'uscita: nessun prompt, nessun invio automatico, modifiche non salvate temporanee. RF23 bassa non bloccante. UI: menu uniforme e revisione del controllo Always ON in coda, non bloccanti.

## D24 · Distribuzione indipendente dei dati condivisi · 23 dicembre 2026
Daniele approva la separazione di playlist e preferenze dalla build applicativa. In modalità --live-data, lettura pubblica GitHub Contents API limitata ai due JSON, scrittura D21 con SHA indipendenti, ultima copia locale validata aggiornata dopo conferma, snapshot incorporato come fallback. Nessuna credenziale persistente, nessuna scrittura automatica, nessun cambio automatico del brano o della sequenza durante la lettura. Sincronizzazione all'avvio e nelle condizioni previste, intervallo minimo cinque minuti tra tentativi automatici e comando Sincronizza ora. D24 supera la dipendenza dalla build per i due JSON, non D21–D23. M04.3 accettata tecnicamente (PR #93, ab48c86). Daniele autorizza M04.4: aggiornamento pin e workflow, pubblicazione Preview, PAT e scritture reali di prova/ripristino, rollback; mantenere i trigger JSON fino al collaudo positivo su due dispositivi, poi rimuoverli e verificare sincronizzazione senza build. Nessun nuovo permesso, costo o servizio. D18, CRD e UUID invariati. #22 e #67 aperte fino all'accettazione finale AC00.
D20: Preview di prova pubblica, non riservata; la doppia distribuzione sarà superata da M02, non prima del collaudo autorizzato. D24 è attuata con D36; comando manuale rinominato da D37. D49 chiude RF12/RF23. [storico L43–64](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/05_decisions.md#L43-L64)

## D25 · Roadmap e priorità
Daniele approva il programma v0.8–v1.0 e successive con queste variazioni: RF20 fullscreen molto bassa; #76 importazione CRD media; #75 import/export playlist molto bassa; #95 import/export intero archivio musicale bassa e distinta dalle playlist; RF22 solo testo media. v0.8 editor/import CRD/controllo sintattico; v0.9 modalità scura, caratteri, fullscreen, notazione, solo testo, diagrammi; v1.0 consolidamento, import/export playlist e aggiornamenti PWA. AC00 colloca #95 in v1.0 come pianificazione operativa, specifiche da definire. Accordatore senza milestone. Login, ruoli, accessi riservati e preferenze individuali dopo v1.0. Priorità molto basse non bloccanti. Nessuna anticipazione della v0.8 prima della chiusura v0.7.
Le priorità incompatibili sono superate da D49; fa fede la [roadmap corrente](06_roadmap.md).

## D26 · Anticipazione operativa RF22 · 23 dicembre 2026

Su richiesta dell'utente si avvia in anticipo l'implementazione dell'Issue #40 come attività indipendente, senza modificare le altre milestone. Il lettore alterna accordi visibili/nascosti con icona chitarra/microfono. Stato iniziale visibile; scelta conservata in sessionStorage per la sessione della scheda, inclusi navigazione e reload. Una nuova sessione indipendente riparte con gli accordi visibili. Il comando non modifica CRD, playlist o preferenze condivise; il ripristino mostra gli accordi nella trasposizione corrente. In modalità canta non devono rimanere righe vuote o spazi verticali prodotti soltanto dagli accordi. L'anticipazione non equivale ad accettazione finale AC00 né autorizza una nuova pubblicazione.

## D27 · Accettazione RF22
RF22 accettata, PR #104 integrata e Preview collaudata, #40 chiusa. [storico L73–75](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/05_decisions.md#L73-L75).

## D28 · Rifinitura visiva del lettore · 23 dicembre 2026
Su richiesta AC00 si riorganizza la barra del lettore senza cambiare la logica musicale: nota al posto della chitarra per la modalità suona, spaziatura più ampia, etichetta «Traspositore», evidenza del pulsante Avvia/Pausa solo durante autoplay realmente attivo e rimozione del fallback «CHORDS VIEWER» sopra il titolo quando mancano metadati. La logica di stato del pulsante segue il medesimo principio di Always ON: colore attivo solo in presenza dello stato effettivo. PR #106 integrata, #105 completata. [storico L77–79](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/05_decisions.md#L77-L79)

## D29 · Pulizia tentativo RF22
PR #102 chiusa senza merge, branch eliminato dall'utente; superata dalla #104. [storico L82–84](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/05_decisions.md#L82-L84)

## D30 · RF19 · Dimensione caratteri temporanea · 23 dicembre 2026

Su richiesta AC00 si anticipa l'implementazione di RF19 con l'Issue [#110](https://github.com/dannyb78/accordi/issues/110). Nel lettore sono previsti due controlli A− / A+ che ridimensionano insieme testo e accordi, preservando la proporzione tra i due. La scala è temporanea per sessione della scheda e usa sessionStorage; non viene salvata nelle preferenze condivise né in modo permanente. Prima implementazione: base 100%, passo 10%, limiti 70–150%. I limiti disabilitano il rispettivo pulsante. I controlli sono collocati nella barra strumenti della visualizzazione brano. Una futura dimensione predefinita salvabile in Impostazioni resta fuori ambito e richiede valutazione separata. Nessuna modifica a CRD, UUID, playlist o preferences.json.

## D31 · Accettazione e pubblicazione RF19
PR #111 e #112 integrate; Preview autorizzata, collaudo utente positivo. Nessuna preferenza permanente. [storico L92–94](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/05_decisions.md#L92-L94)

## D32 · Regressione automatica per PR documentali · 23 dicembre 2026

Su approvazione AC00 e con l'Issue [#120](https://github.com/dannyb78/accordi/issues/120), il workflow `.github/workflows/test-pr.yml` mantiene il trigger `pull_request` verso `main` e il job/check `test`, ma determina prima l'ambito dei file modificati. Se tutti i file sono Markdown sotto `docs/`, salta configurazione Node, installazione dipendenze/Chromium e regressione applicativa; se cambia qualsiasi altro file, esegue integralmente la suite. Le PR miste sono quindi collaudate. In caso di elenco vuoto o se `git diff` non riesce a determinare le modifiche, esegue i test per prudenza: il comando è protetto da un controllo esplicito, così la modalità `bash -e` non interrompe il job prima del fallback. `workflow_dispatch` continua sempre a eseguire la regressione completa. La scelta evita che il controllo richiesto scompaia o resti pending, mantenendo un esito del job anche per le PR documentali. Nessun test, asserzione, dato o workflow di pubblicazione viene rimosso o modificato. La PR [#119](https://github.com/dannyb78/accordi/pull/119), solo documentale, è stata integrata dopo annullamento della run automatica [#51430183926](https://github.com/dannyb78/accordi/actions/runs/51430183926). Implementazione PR [#121](https://github.com/dannyb78/accordi/pull/121), integrata con commit `c57ebe677c826ccf7a87d439448a0ac984c1bf57`; regressione completa superata dal run [#51431358107](https://github.com/dannyb78/accordi/actions/runs/51431358107): npm test 15/15, npm run test:web, viewport 360/768/1280 px e integrità del repertorio. La verifica specifica del percorso solo documentale è stata superata dalla PR [#122](https://github.com/dannyb78/accordi/pull/122), run [#51431776192](https://github.com/dannyb78/accordi/actions/runs/51431776192): job/check `test` verde, rilevato che tutti i file erano Markdown sotto `docs/`, con configurazione Node, installazione dipendenze/Chromium e tutte le suite applicative saltate intenzionalmente. Il filtro conserva quindi il controllo di merge senza eseguire la regressione non pertinente.


### D32 · Fallback prudenziale del confronto Git · 23 dicembre 2026

Verifica finale successiva alle PR #121/#122: il comando `git diff` è ora racchiuso in una condizione `if ! ...; then` che imposta `run_tests=true` e termina lo step di classificazione con successo se il confronto fallisce. Questo evita che la modalità `bash -e` termini il job prima del fallback. Nessuna modifica alla regola per le PR esclusivamente Markdown o alle suite.

## D33 · Nessuna esecuzione CI per PR esclusivamente documentali · 23 dicembre 2026

Su approvazione AC00 e con l'Issue [#125](https://github.com/dannyb78/accordi/issues/125), si raffina D32: il trigger `pull_request` del workflow `.github/workflows/test-pr.yml` usa `paths-ignore` per i file Markdown sotto `docs/`, sia al livello immediato sia nelle sottocartelle (`docs/*.md` e `docs/**/*.md`). GitHub non avvia quindi il workflow e non crea run/log per PR composte esclusivamente da questi documenti. Se una PR include anche un file non ignorato, il workflow si avvia e la regressione completa resta obbligatoria. `workflow_dispatch` rimane invariato e avvia sempre tutti i test. Il controllo interno D32 resta come difesa aggiuntiva per ogni esecuzione avviata. Nessun test viene rimosso; nessuna modifica a workflow di pubblicazione, applicazione o dati. Il repository è stato verificato senza branch protection e senza rulesets: l'assenza del check per PR solo docs non lascia quindi un required check pendente nella configurazione attuale.
PR #126 integrata, #125 chiusa; PR #127 verifica assenza di run. [storico L112–114](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/05_decisions.md#L112-L114)

## D34 · RF19 · Ridimensionamento del titolo · 23 dicembre 2026

Su approvazione AC00 e con l'Issue [#117](https://github.com/dannyb78/accordi/issues/117), i controlli A−/A+ applicano lo stesso fattore di scala a titolo, testo e accordi. Il titolo conserva la propria gerarchia visiva e la dimensione base responsive; restano invariati default 100%, passo 10%, limiti 70–150% e sessionStorage per la sessione della scheda. Nessuna preferenza permanente e nessuna modifica a CRD, UUID, playlist o preferences.json.

## D35 · UI · Allineamento del comando Modalità canta · 23 dicembre 2026

Su approvazione AC00 e con l'Issue [#128](https://github.com/dannyb78/accordi/issues/128), il comando Modalità canta viene allineato verticalmente alla riga degli altri controlli del lettore. La modifica è soltanto presentazionale: dimensioni, icone, accessibilità, stato, persistenza e logica RF22 non cambiano. La verifica responsive è inclusa nel collaudo della stessa PR della rifinitura RF19, mantenendo Issue e decisione distinte.

D34/D35 integrate nella PR #129 con regressione finale positiva; evidenze [storico L125–129](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/05_decisions.md#L125-L129).

## D36 · Accettazione M04.4 e perimetro offline · 23 dicembre 2026
M04.4 accettata (PR #99): nessuna build automatica per i due JSON. Il comportamento corrente offline resta quello specificato in D21–D23: il passaggio offline termina la sessione amministrativa; le modifiche temporanee non salvate non diventano persistenti e la navigazione fuori dal brano le scarta. Non si introduce persistenza di token o scrittura server offline. La conservazione multi-brano delle bozze offline è demandata esclusivamente alla nuova Issue [#132](https://github.com/dannyb78/accordi/issues/132), con salvataggio locale soltanto dopo pressione esplicita di Salva e successiva sincronizzazione esplicita dopo nuovo login. Tale evoluzione non è requisito residuo né condizione di chiusura M04.4. RF12 #22 può essere pianificata separatamente; #67 resta distinta.
Per le prove dei trigger e le successive verifiche vedere [test plan](07_test_plan.md). [storico L131–135](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/05_decisions.md#L131-L135)

## D37 · Review grafica aggregata · menu, indicatori PWA e release · 23 dicembre 2026

AC00 approva di accorpare in un'unica review grafica le piccole attività UI già in coda, mantenendo separate le Issue per la tracciabilità. La consegna è la PR [#136](https://github.com/dannyb78/accordi/pull/136), che raccoglie #64, #85, #86, #100, #131 e #134.

- **Menu (#85):** mantenere le etichette testuali dei tre tab principali Libreria, Playlist e Impostazioni; il guadagno spaziale della variante solo icone è trascurabile. I controlli di stato e blocco sono invece solo icone.
- **Indicatore connessione (#134):** quattro stati: frecce circolari animate durante sincronizzazione/aggiornamento in corso; Wi-Fi acceso online e sincronizzato; Wi-Fi barrato acceso offline con repertorio locale pronto; Wi-Fi barrato con X attenuata offline senza repertorio locale. Tooltip e nomi accessibili descrivono lo stato. L'icona offline pronta è illuminata.
- **Aggiornamento PWA (#64):** controllo all'avvio, al ritorno in foreground e ogni 60 secondi solo online e con pagina visibile; icona dedicata attiva soltanto quando il nuovo worker è waiting. Nessun refresh forzato.
- **Wake Lock (#86/#134):** icona monitor/lucchetto all'estrema destra, nessun testo o spunta visibile; evidenziazione solo a blocco effettivamente acquisito. La logica di acquisizione/rilascio resta invariata.
- **Dati condivisi (#100):** rinominare il comando in «Aggiorna dati condivisi» senza cambiare letture, SHA o scritture; nessun PUT automatico.
- **Release (#131):** incorporare revisione applicativa, eventuale revisione snapshot dati di fallback e data/ora build UTC. Non confondere snapshot e dati live; nessuna richiesta di rete o telemetria.

Tutti e tre i controlli iconici non mostrano testo permanente; sono ammessi tooltip e nomi accessibili. Nessuna modifica a CRD, UUID, dati musicali, permessi o servizi. La Preview non viene pubblicata automaticamente; richiede autorizzazione esplicita separata.
D37 integrata (#136); ora per M02 si richiedono versione, identificativo build e data senza timestamp esatto. [storico L150–152](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/05_decisions.md#L150-L152)

## D38–D43 · Pipeline Demo/Preview (regole fino alla migrazione M02)
- D38: La correzione tracciata nella [Issue #139](https://github.com/dannyb78/accordi/issues/139) separa `demoReady` e `previewReady`, usando il testo previsto dalla demo e uno stato DOM opzionale/controllato per la Preview. Il workflow recupera `preview.test.mjs` da un checkout separato della revisione che ha avviato il workflow (`github.sha`), indipendente dal ref dati eventualmente selezionato e dal pin del codice applicativo. Viene eseguito anche `node --check` prima della suite.
- D39: D39 mantiene il controllo byte-per-byte e rende deterministiche soltanto le build sintetiche: `build-preview.mjs` accetta `APP_BUILD_TIME` esplicito, mentre `preview-update.test.mjs` usa lo stesso timestamp fisso per A, B e R. Nel blocco `finally` il test elimina l'override e ricostruisce `dist/preview` con timestamp reale. Le build normali continuano a usare `new Date().toISOString()`. Entrambi i checkout applicativi del workflow Preview sono aggiornati alla revisione che contiene la correzione. Nessun cambiamento a dati, UUID, logica utente, trigger o perimetro di pubblicazione. Tracciamento: [Issue #141](https://github.com/dannyb78/accordi/issues/141).
- D40: La correzione aggiorna esclusivamente il checkout `demo` in `.github/workflows/preview.yml` al commit che ha prodotto la D18 attualmente pubblicata. La verifica resta rigorosa: confronta l'elenco completo dei membri e i byte di ogni file dello ZIP online, poi conserva esattamente lo ZIP pubblicato. Non vengono rimossi controlli né introdotte eccezioni. Il pin applicativo Preview, il test Playwright, i dati, UUID, trigger, permessi, demo pubblicata e logica applicativa restano invariati. Tracciamento: [Issue #143](https://github.com/dannyb78/accordi/issues/143). La correzione è considerata verificata soltanto dopo la regressione PR e una nuova esecuzione manuale Preview completa, con test e deploy riusciti; il merge non avvia la pubblicazione.
- D41: La D18 deve poter essere ricostruita byte-per-byte dalla Preview senza indebolire i controlli. Il timestamp `APP_BUILD_TIME` incorporato nell'app non può dipendere dall'ora della singola esecuzione: entrambe le pipeline lo ricavano dalla data di commit del medesimo SHA sorgente. Il workflow Demo fissa il checkout a `${{ github.sha }}`; il workflow Preview ricostruisce D18 dallo stesso SHA e calcola lo stesso timestamp. Il timestamp è quindi metadato di build riproducibile riferito alla revisione sorgente, non l'ora effettiva di completamento del deploy. Restano obbligatori i confronti byte-per-byte di tutti i file D18, compreso `sw.js`, e il controllo completo dello ZIP. Per la nuova release la sequenza operativa è: merge della correzione, deploy manuale Demo, poi Preview manuale sullo stesso commit, senza commit intermedi. Nessun trigger, contenuto musicale, UUID o dato condiviso è modificato.
- D42: La label accessibile del comando manuale di sincronizzazione approvata nella review grafica #136 è «Aggiorna dati condivisi». Il test `shared-data-pwa.test.mjs` deve interagire con il nome accessibile corrente, senza ripristinare o modificare la label UI. Il test viene aggiunto alla regressione CI delle PR, oltre a rimanere nella suite Preview, così eventuali divergenze tra test e interfaccia sono intercettate prima della pubblicazione. Entrambi i checkout applicativi del workflow Preview usano `${{ github.sha }}`, cioè la revisione sorgente della run, indipendente dal commit dati eventualmente selezionato con `DATA_REF`; anche il checkout test usa la stessa revisione. Nessuna modifica alla logica di sincronizzazione, grafica, playlist, preferenze, CRD o UUID; i deploy restano manuali.
- D43: chiusura tecnica end-to-end con Demo/Preview sullo stesso SHA; distinta dall'accettazione UI. [storico L203–207](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/05_decisions.md#L203-L207)
Evidenze, casi negativi e PR: [storico L155–207](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/05_decisions.md#L155-L207). Per M02 valgono i criteri di [migrazione](20_consolidamento_m02.md).

## D44 · Review UI · icone coerenti e lettore responsive per modalità · 24 dicembre 2026

AC00 consolida la successiva revisione grafica in due attività distinte per tracciabilità, da implementare insieme in un'unica PR:

1. **Barra principale — Issue [#150](https://github.com/dannyb78/accordi/issues/150).** Uniformare dimensione visiva e allineamento dei tre controlli iconici di stato (connessione/sincronizzazione, aggiornamento PWA, Wake Lock), correggendo in particolare la centratura del monitor/lucchetto. Il pulsante Wake Lock può avere un'area leggermente più ampia, ma l'icona deve essere centrata. La correzione è globale, inclusi i viewport desktop; stati, tooltip, nomi accessibili, target e logiche restano invariati.
2. **Lettore — Issue [#151](https://github.com/dannyb78/accordi/issues/151).** Il layout deve adattarsi allo spazio realmente disponibile, non alla marca/modello o alla categoria di dispositivo. In Modalità accordi restano disponibili traspositore e autoscroll; sui viewport stretti i comandi occupano al massimo due righe e il controllo dell'autoscroll/velocità ha larghezza contenuta, senza allargarsi inutilmente a tutta riga. In Modalità Canta si nascondono traspositore e tutti i controlli dell'autoscroll; un eventuale autoscroll in corso viene fermato e non riparte automaticamente tornando alla modalità accordi. La tonalità già selezionata non viene azzerata. A−/A+ restano disponibili in entrambe le modalità e non vengono spostati accanto al titolo in questa fase.

La risposta responsive deve coprire un'ampia gamma di viewport e orientamenti, non essere calibrata sui dispositivi personali dell'utente. PC, tablet e smartphone sono casi d'uso, non categorie rigide nel codice. Conservare leggibilità, target accessibili e comportamento desktop già corretto. Nessuna funzione viene eliminata.

Le issue rimangono distinte e hanno criteri di accettazione propri; la loro implementazione viene aggregata in una sola PR della prossima review UI. Prima del codice si parte da una verifica visiva e automatica dei viewport rappresentativi; includere regressioni RF19/RF22, trasposizione, autoscroll, Wake Lock e navigazione. Nessuna modifica applicativa è stata ancora eseguita; nessuna pubblicazione Preview senza autorizzazione esplicita.

## D45 · Strategia CI Draft/Ready · 24 dicembre 2026

AC00 accetta CI01–CI06 (PR #161, squash 489055a986bd5d1e2a9d92460161afb56ecc6b34) e approva la strategia Draft/Ready: raggruppare gli aggiornamenti, test manuali intermedi disponibili, regressione automatica completa al passaggio Ready e ai successivi aggiornamenti rilevanti, concurrency invariata. Verificare head, baseline main e candidato effettivamente testato prima del merge; job saltati non equivalgono a successo. D32/D33, copertura, repertorio e trigger di pubblicazione/dati invariati. Implementazione in I04/I05 secondo i 14 criteri del piano M02; Issue #137 aperta fino a collaudo e misurazione. Nessuna anticipazione di I02 o modifica ai workflow. Consumo runner non ancora misurato.
Criteri T01–T14 nel [piano M02](20_consolidamento_m02.md).

## D49 · Audit backlog e riallineamento roadmap · 25 dicembre 2026
D49 aggiorna priorità e pianificazione senza cambiare i requisiti; consultare [roadmap](06_roadmap.md) e [requisiti](01_requirements.md). RF12/RF23 accettate e chiuse dopo collaudo due dispositivi; RF19/RF22 completate. #12 assorbe #6; #101 sospesa. #155 e #157 chiuse per superamento architetturale, recupero selettivo #156 invariato; #163 aperta fino a collaudo. D45 invariata; la numerazione D45–D48 del vecchio candidato non costituisce un nuovo insieme di decisioni ufficiali. D52–D55 successivamente ratificate. [storico L224–226](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/05_decisions.md#L224-L226)

## D50 · Repertorio indipendente
Soluzione ibrida: snapshot iniziale e aggiornamenti completi indipendenti atomici; minimo cinque minuti tra tentativi automatici, attivazione al ritorno alla libreria, comandi manuali distinti, copie iniziale/attiva/precedente. Pages per PWA, destinazione repertorio precisata in D51. Nessun ripristino temporaneo #163 né rimozione HTML autonomo ora. D21–D24/D45 preservate. Dettagli operativi e RP01–RP20 nel [piano M02](20_consolidamento_m02.md). [storico L228–237](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/05_decisions.md#L228-L237)

## D51 · Architettura tecnica del repertorio indipendente · 25 dicembre 2026

AC00 accetta definitivamente I02.0 a livello progettuale e assegna D51. D51.01 Raw preferenziale per repertorio, Pages per PWA; D51.02 branch tecnico dati nello stesso repository; D51.03 IndexedDB nativo; D51.04 manifest e snapshot completo schema 1; D51.05 revisione progressiva, SHA sorgente e SHA-256; D51.06 compatibilità per schema; D51.07 pubblicazioni serializzate e controllo transazionale; D51.08 rollback indipendente; D51.09 verifiche mirate senza prototipo separato; D51.10 preservare D21–D24, D45, D49, D50 e RP01–RP20; D51.11 isolare persistenza e sincronizzazione dei dati personali per futura gestione multiutente, senza anticipare login, #41, servizi o modifiche D24. Approvazione Daniele acquisita; dettagli e limiti in docs/20_consolidamento_m02.md. Nessuna implementazione, configurazione o pubblicazione autorizzata da questa registrazione.

## D52–D55 · UI responsive e raccolta corrente
La PR unica #150/#151 uniforma le aree e la centratura delle tre icone di stato nella barra principale (Wake Lock leggermente più ampio, SVG centrato) e rende il lettore dipendente sia dallo spazio disponibile sia dalla modalità funzionale. In Modalità Canta vengono nascosti traspositore, Avvia/Pausa e cursore velocità; un autoscroll attivo viene fermato senza riavvio automatico. In modalità accordi i comandi restano disponibili, con cursore velocità contenuto e massimo due righe sui viewport stretti. A−/A+ e tonalità non cambiano. Nessuna regola è associata a marca/modello; nessuna modifica a dati musicali, playlist o preferenze.
Su richiesta dell'utente, la raccolta attualmente configurata viene rinominata «coro Palazzaccio». La modifica riguarda esclusivamente il campo `label` in `collections.json`: `collectionId`, radice `.`, cartella `songs/`, `song-ids.json`, CRD, UUID e riferimenti restano invariati. La gestione multi-raccolta, già sviluppata e integrata in v0.6a, viene temporaneamente sospesa: non aggiungere né attivare una seconda raccolta e non ampliare la Preview. La ripresa richiederà una decisione separata prima della pubblicazione. Issue [#154](https://github.com/dannyb78/accordi/issues/154). La rinomina è verificata dai test di configurazione; nessuna modifica a playlist o preferenze.

La stessa revisione corregge la UI #150/#151: a viewport stretti i quattro controlli del lettore sono disposti in una griglia a due colonne/due righe; la larghezza della barra velocità è limitata a 120 CSS px. Il test di larghezza si applica ai viewport stretti, non impone un limite artificiale al layout desktop. Nessun breakpoint per marca/modello.
D54 (sospensione): superata da D55. D55 nasconde anche reset velocità in Canta; breakpoint finale candidato 900 CSS px, Canta ultimo comando musicale, matrice 12 viewport. D52–D55 ratificate, #153 integrata e collaudo accettato. D53 continua a limitare le raccolte pubblicate; non impedisce I02.7 con repertorio locale. [storico L239–294](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/05_decisions.md#L239-L294)

## D56 · Normalizzazione enarmonica
Con trasposizione diversa da zero, normalizzare B#→C, E#→F, Cb→B, Fb→E su fondamentale e basso alternativo, preservando altezza, suffissi, slash numerici e originali a zero. Prevale sui criteri precedenti limitatamente a questi casi. Accettata tecnicamente e funzionalmente il 26/12 sul candidato #183; integrazione coordinata I04 completata in M02; #183/#172 da riconciliare amministrativamente. [storico L297–308](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/05_decisions.md#L297-L308); [storico L337–337](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/05_decisions.md#L337-L337).

## AC00 · Analisi preparatoria D57–D60

### Issue #177

D57: attesa 5 s anche alla ripresa; stati fermo/attesa/scorrimento, conto numerico nel pulsante Avvia/Pausa. Annullare con pulsante, navigazione, cambio brano, Canta, secondo piano; nessun riavvio automatico o timer duplicato. Velocità, font, trasposizione e scroll manuale non annullano l'attesa; applicare velocità corrente all'avvio effettivo.
D58: scala 1–90 px/s, passo 1, default 5 anziché 28; metà corsa dedicata a 1–10 px/s, non lineare. Preservare valore fisico delle preferenze esistenti senza riscalatura. Contratto D22–D23, validazione, reset e compatibilità client precedenti da definire con AC02; collaudo ergonomico necessario.

### Issue #175

D59: soluzione A, gruppi funzionali affiancati, Avvia/Pausa e velocità adiacenti senza riquadro aggiuntivo; countdown integrato. Una riga ove possibile, massimo due su viewport stretti; Canta ultimo comando musicale. Conservare A−/A+, traspositore, reset e D52–D55; nessun salto dimensionale durante attesa o comparsa reset. Verifiche 320–1440 CSS px, smartphone/tablet e orientamenti.

### Issue #178

D60: ritardo 0–15 s, default 5, passo 1; font 70–150%, default 100%, passo 10%. A−/A+ temporanei conservati durante sessione; precedenza temporaneo > futuro individuale > condiviso > default. Lettura pubblica, scrittura admin D21, salvataggio esplicito, SHA indipendente, conflitti, ultima copia valida offline, nessuna modifica improvvisa durante sessione musicale. Distribuzione indipendente build, integrazione Aggiorna dati condivisi. Proposta settings.json v1 con autoscrollDelaySeconds e defaultFontPercent; contratto ed estensione D24 da valutare con AC02. D51.11 preservata, nessuna anticipazione autenticazione/multiutenza/servizi/costi.

AC00 · 25/12/2026: P01–P04 accettate sulla base del resoconto AC03 e approvazione Daniele. Implementazione solo dopo M03 e mandato esplicito; priorità e milestone invariate. 47 criteri pianificati, nessun test runtime; dettaglio asserzioni e contratti prima dell'implementazione. Sequenza #177, #175 (possibile PR comune con commit e criteri distinti), #178 indipendente, collaudo integrato. AC02 valuterà D22–D24 senza interrompere M02. D58/D60 accettate funzionalmente, contratto tecnico pendente. Nessuna modifica applicativa o deploy.
Vedere STATUS per i contratti pendenti.

## D61 · Gerarchia Pacchetto → Raccolta → Brano · 26 dicembre 2026

Daniele approva tre livelli: pacchetto come unità organizzativa e futura abilitazione per utente, raccolta come unità di consultazione musicale, brano con identità permanente. Canzoniere Scout: tre raccolte distinte abilitate/disabilitate insieme; Coro Palazzaccio compatibile come pacchetto con una raccolta. packageId permanente, appartenenza univoca della raccolta, percorsi fisici indipendenti dagli ID; preservare collectionId+songId, CRD, UUID, playlist e preferenze. Playlist tra raccolte abilitate; ricerca, cartelle, migrazione, UI e granularità aggiornamenti da definire dopo M02. Abilitazione non equivale a protezione delle sorgenti pubbliche; #41, login e multiutenza non anticipati. Issue #185 alta dopo M02, milestone da definire. Durante I02 solo verifica compatibilità evolutiva D50/D51/D51.11, senza riaprire blocchi. D53 resta valida per pubblicazione corrente.

## Chiusura e tracciabilità
RF21: specifica ufficiale in [01_requirements.md](01_requirements.md); autorizzazione #101 sospesa. Ripresa ordinaria e checkpoint in [STATUS](STATUS.md). [storico L333–339](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/05_decisions.md#L333-L339)

## Chiusura M02 e priorità successive · 28 dicembre 2026

D50/D51 operativi; #163 chiusa. Dismissione Demo/Preview e HTML autonomo approvata e attuata (#190/#191); recupero R3 documentato, non provato da remoto. C14 redirect rinunciato per decisione di Daniele, non test positivo. I08 accettata con riserva #137; evidenze nel piano M02 e docs/22_dismissione_legacy.md. RF16/#165 elevata ad alta priorità, insieme a D61/#185 dopo M03. Nessun nuovo mandato implementativo.

## D62 · Protezione progressiva repository · 28 dicembre 2026

Ruleset 30726196 attivo, verificato via API: solo main e repertoire-data, deletion e non_fast_forward, nessun bypass. Conservare scritture dirette D21–D24 e pipeline repertorio. PR obbligatorie, check vincolanti e altre protezioni rinviati a verifica architetturale dei flussi di scrittura; nessun nuovo servizio o costo. Daniele ha attivato il ruleset e verificato salvataggi e propagazione su Motorola, Samsung e desktop senza refresh dopo intervallo D24. AC00 ha verificato i commit dei due JSON. Pipeline con ruleset attivo verificata al successivo CRD reale; nessun test distruttivo o pubblicazione artificiale.

### D62 · Collaudo repertorio reale

Daniele conferma acquisizione automatica e apertura offline di Cristo speranza delle genti. Run 52358917797 success; UUID 679d25c0-66ec-4b7e-b19c-cd5e54c252cd registrato; main cbf4496e858adfdc1d11ab02d6f537aa8e66b070, repertoire-data 5e0919e2e5a9ff97f51489e27e364d2b5e0ee0fc, revisione 3. Ruleset invariato, nessuna build applicativa. Riserva pipeline D62 superata.

## D63 · Bonifica repertorio in sostituzione di RF21 · 28 dicembre 2026

Daniele approva la sostituzione del requisito permanente RF21 (D49 superata nel perimetro relativo allo strumento) con bonifica straordinaria #12, priorità alta prima dell'implementazione D61. PR #101 chiusa senza merge; nessun tool in app, workflow permanente, nuova dipendenza o costo. AC01 responsabile, AC03 supporto se necessario. A: sei CRD segnalati; B: audit temporaneo in sola lettura del repertorio effettivo (175 alla baseline); C: correzioni oggettive e risoluzione condivisa delle ambiguità; D: audit comparativo, rendering, trasposizione e integrità; E: integrazione e distribuzione autorizzate separatamente. Preservare testi, armonie, commenti, copyright, percorsi, UUID e riferimenti. Nessuna correzione indiscriminata o modifica parser per compensare conversioni errate. Verificare ChordPro prima di futuri caricamenti. Accettazione: zero anomalie sintattiche oggettive irrisolte, dubbi trattati esplicitamente con Daniele, evidenze e collaudo. Dettagli operativi in #12. D61 progettazione parallela, Scout locale.

## D61 · Ratifica A–G · 28 dicembre 2026
Daniele ratifica A–G e autorizza P01/P02 limitatamente a progettazione contrattuale e preparazione tecnica. H (v0.8.0) proposta non ratificata. Piano e vincoli in [23_pacchetti.md](23_pacchetti.md). D63 precede implementazione; R1 e modifiche applicative richiedono autorizzazione distinta.

## Raccordo AC00 · 30 dicembre 2026

- D63 completata prima di D61. La v0.8.0 è stata pubblicata e accettata (#185, PR #209). Superato il limite preparatorio P01/P02 del 28 dicembre.
- D57–D59 e RF16 attuate nelle PR #210 e #211. Per D58 valgono selezione 1–60 px/s, centro 10, default iniziale 15 e conservazione dei valori storici 61–90 fino a modifica esplicita. Il valore esplicito del brano prevale sul default locale anche se coincidente. [Preferenze](18_preferenze.md).
- D60 resta aperta (#178). La v0.8.2 anticipa solo il default locale della velocità.
- Per RF15 prevale sulla priorità storica di D25 la [conferma della priorità alta](https://github.com/dannyb78/accordi/issues/164#issuecomment-8170309517). Mandato AC05 limitato a E01. #76 resta a priorità media.


## D71 · Autonomia operativa specialistica · 31 dicembre 2026

Approvata da Daniele. Mandato unitario, sottoattività autonome, raccordo conclusivo; coordinamento preventivo AC00 per coinvolgimento di altri specialisti, decisioni trasversali o estensioni del mandato. Aggiornamenti documentali minori autorizzati, da rendicontare nel raccordo finale. Regole operative in AGENTS.md. Autorizzazioni di implementazione, integrazione, pubblicazione ed escalation non implicitamente estese.

## D72 · Editor CRD v0.8.3, contratto E02.2 · 31 dicembre 2026

Daniele approva CT01–CT13 e CE01–CE18 + CP01–CP15 (33 criteri), inclusa la riserva di concorrenza multi-file: Contents API con blob SHA e controlli registri prima/dopo, senza garanzia atomica CRD+registri; riesaminare prima di introdurre operazioni sui registri. Conservazione byte, gestione snapshot obsoleto, overlay volatile condizionato alla fattibilità e distinzione salvataggio/distribuzione approvati. AC05 autorizzata a completare E02.3–E02.4 autonomamente con tracciabilità dei criteri originari e riallineamento baseline D66. Issue #164 alta; E03 non autorizzata, #76 fase successiva. Nessun test implementativo eseguito.


## Raccordo D73 e D65 · 1 gennaio 2027
D73: Daniele accetta v0.8.3 senza riserve e conferma produzione; evidenze e pronunce in [D73](AC05_D73_editor_crd.md), #226/#227 integrate. R01–R04 future migliorie UI. D65: Daniele approva v0.8.4 per playlist con Set (#213), v0.8 aggregata aperta, #76 da collocare. Mandato di progettazione rev.1 in [governo](25_governo.md); nessuna implementazione autorizzata. Raccordo PM D55 B, non nuovo requisito.


## D65 rev.1 — Ratifica e autorizzazione implementativa · 1 gennaio 2027
Daniele approva integralmente D65-A–G senza riserve, contratto, piano P01–P07 e matrice T01–T27 nel [documento integrale](AC02_D65_playlist_set.md). Autorizza consolidamento documentale e AC02 P01–P06 (branch, commit, PR, test, documentazione), autonomia D71 e consultazione AC03. Esclusi merge applicativo, pubblicazione, migrazione reale, modifiche playlist utente e ampliamenti. [Mandato vigente](25_governo.md). Supera lo stato autorizzativo precedente; nessun test implementativo ancora eseguito.


## D65 — Accettazione tecnica e integrazione · 2 gennaio 2027
Daniele accetta P01–P06 con limiti T19/T22/T26, autorizza squash #230 (integrata in 96e44d00c1aa12e57cad797ec15974ebc0c1a917) e preparazione P07 AC00. A01 conclusa, F01–F03 differite. Pubblicazione, migrazione e dati utente esclusi. [Evidenze e piano](AC02_D65_playlist_set.md).


## D65 — M4–M6 · 2 gennaio 2027
Daniele accetta M4 senza riserve e autorizza M5/M6, concluse in abafad8381663e92a5ee004c7924b4dbc8e77ed3. [Evidenze](AC02_D65_playlist_set.md). M7/T27 e accettazione finale aperti.


## D65 — Accettazione funzionale definitiva · 2 gennaio 2027

Daniele, 2 gennaio 2027: accettazione funzionale D65/v0.8.4 senza riserve bloccanti, mantenimento in produzione; P07/M7/T27 conclusi. Limiti T19/T22/T26 preservati. Nessun nuovo mandato implementativo. Daniele autorizza consolidamento, integrazione documentale e chiusura #213. Quattro aree future da valutare in [roadmap](06_roadmap.md), nessuna implementazione autorizzata.

## Recupero playlist storiche e CI — 2 gennaio 2027

Daniele approva il candidato v2 (6 playlist, 22 Set, 172 inserimenti), esclusione test OK, conservazione UUID e sequenza Natale 2026, associazione Santo (come fuoco vivo) per Cresime 2025/2026 e Il Signore ci ha salvato all'UUID originario. Importazione autorizzata ed eseguita; collaudo 6/6 positivo. Per futuri caricamenti CI automatiche normali, senza skip ci né avvii manuali aggiuntivi; regola in AGENTS.md. Allineamento archivistico distinto e subordinato alla verifica dei diritti. [Evidenze](AC02_D65_playlist_set.md#recupero-playlist-storiche-r01r07--2-gennaio-2027).

## Allineamento CRD equivalenti — 2 gennaio 2027

Daniele conferma equivalenza dei due CRD e approva mandato AC01 rev.1 A01–A05, inclusa eliminazione duplicato e modifiche circoscritte al registro, subordinate alla verifica preventiva dei diritti. Preservare UUID originario e riferimenti. Nessun merge operativo o pubblicazione. [Mandato](25_governo.md#ac01--allineamento-crd-equivalenti-mandato-rev1-2-gennaio-2027).

## AC01 — Allineamento CRD equivalenti concluso (2 gennaio 2027)

A01–A05 accettate, #237 integrata in 9ed07ecf; Daniele autorizza distribuzione CRD completo, pipeline automatica 53291937014 PASS, repertorio rev.12 verificato. Mandato concluso, facoltà specifiche esaurite. [Evidenze](25_governo.md#ac01--chiusura-allineamento-crd-equivalenti-2-gennaio-2027). Nessuna pubblicazione applicativa.

## #76 — Collocazione v0.8.5 (2 gennaio 2027)

Daniele approva importazione singolo CRD #76 in v0.8.5 e successiva chiusura aggregata v0.8 dopo accettazione. Autorizzati riallineamento documentale, branch, commit, PR e integrazione documentale e predisposizione mandato progettuale. Nessuna implementazione autorizzata; altre priorità da ratificare. [Roadmap](06_roadmap.md).

## #76 rev.1 — decisioni locali di importazione v0.8.5 (2 gennaio 2027)

Rapporto conclusivo AC05 acquisito da AC00; progettazione P01–P04 conclusa e Daniele ha approvato cinque decisioni **locali** D01–D05 (non numeri del registro generale): D01 creazione diretta su main e distribuzione automatica; D02 anteprima di sola lettura e modifica successiva mediante editor D73; D03 blocco duplicati byte-identici nella stessa raccolta; D04 formati CRD, CHO, CHOPRO, CHORDPRO; D05 rischio residuo di concorrenza accettato con verifiche/arresto, senza retry né rollback automatici. Questa accettazione progettuale **non autorizza** sviluppo, scritture reali, integrazione o pubblicazione. [Raccordo e mandato predisposto](25_governo.md#76--raccordo-progettazione-conclusa-e-mandato-implementativo-proposto-2-gennaio-2027).

## #241 — Scarica PDF (2 gennaio 2027)

Daniele approva il requisito e la priorità alta, autorizzando Issue e consolidamento documentale. Milestone da ratificare; nessuna implementazione autorizzata. [Requisito](01_requirements.md#scarica-pdf-del-brano--241-2-gennaio-2027), [roadmap](06_roadmap.md).

## #243 — Chatbot GPT integrato (2 gennaio 2027)

Daniele approva il requisito, priorità bassa e pianificazione post v1.0; richieste sottoposte alla sua decisione, nessun intervento autonomo. Autorizzati Issue e consolidamento documentale, non implementazione, servizi o spese. [Requisito](01_requirements.md#chatbot-gpt-integrato--243-2-gennaio-2027).
