# 08 · Cronologia

## 21 dicembre 2026 · AC00-M01

- Trasferiti 168 CRD in songs/ conservando i blob originali. Rimosso bundle.min.js nel commit 8441309.
- Aggiunte istruzioni, specifiche e piano di verifica. Aperte le Issue da 1 a 6.
- Nessun rilascio applicativo. Prossima tappa AC03.

## 21 dicembre 2026 · AC03

- [Prototipo locale e prove](09_poc.md) su 12 brani. Parser con recupero conservativo, trasposizione, ripristino e scorrimento regolabile.
- Tre larghezze verificate in Chromium. Collaudo fisico in attesa. Nessuna pubblicazione.

### AC03 · 0.1.1
Commenti # nascosti, etichette delle strofe, recupero titolo incompleto e prova sintetica aggiornata. [Resoconto](09_poc.md).

### AC03 · Avvio v0.2
Accettazione v0.1 confermata da Daniele. Supporto ad aug e test dei comandi durante la lettura (#10). [Resoconto AC00](09_poc.md).

### AC03 · Backlog
Aggiunto RF21 a bassa priorità per il controllo sintattico dei CRD (#12). Nessuna modifica alle milestone o al codice.

## 22 dicembre 2026 · AC00

Consolidate v0.1 e v0.2 dopo la ripetizione dei test. Confermata la libreria con adattatore. Pianificate generazione e ricerca nel [piano v0.3](10_catalogo.md). Nessuna pubblicazione.

## 22 dicembre 2026 · AC01

RF01 (#4) genera il catalogo locale con registro di UUID, metadati condivisi e test. Nessun CRD modificato. [Passaggio ad AC03](03_data_model.md) per #14.

## 22 dicembre 2026 · AC03
Integrata la ricerca locale RF02 (#14) con apertura per ID e build autonoma completa. [Esito e collaudo](10_catalogo.md#collaudo-manuale-v03). Milestone in attesa di AC00.

## 22 dicembre 2026 · AC03 RF14
Comando di sessione per mantenere lo schermo acceso. [Verifiche e collaudo fisico pendente](11_utilizzo.md). v0.4 aperta.

## 22 dicembre 2026 · AC03 RF14 e RF13
Consolidato il collaudo RF14 con riserva Android su HTTPS. Verificate apertura, sostituzione e ripristino del file autonomo offline. [Esiti e limiti](11_utilizzo.md).

## 22 dicembre 2026 · AC00

Chiusa v0.4 locale per ripianificazione approvata. Anticipati HTTPS e PWA. Multiutente rinviato. Nessuna pubblicazione.

## 22 dicembre 2026 · AC02 · v0.5

[Demo HTTPS](15_pages.md) pubblicata alla revisione 8ca66a1. Completato il collaudo fisico di installazione, lettura offline e Wake Lock. La correzione [Indietro](https://github.com/dannyb78/accordi/issues/46) è integrata in main e resta da distribuire e verificare separatamente. Prossima tappa v0.6a, raccolte per cartella.

## 22 dicembre 2026 · AC00

Accettata v0.5 HTTPS/PWA per la demo D18 dopo verifica del run Actions e del collaudo M10. Correzione Indietro (#46) da collaudare alla prossima distribuzione. Avvio [v0.6a raccolte](16_raccolte.md). Nessun cambiamento operativo.

## 22 dicembre 2026 · AC00 v0.6a

Accettato il contratto M01 dopo PR #50 e controllo indipendente con dati sintetici. Avvio M02 AC03, M03 AC02 successivo. #43 aperta. Nessuna pubblicazione.

## v0.6a · AC03 M02
Selezione, stato per raccolta, riferimenti composti nella cronologia e pacchetto sorgenti D18. [Resoconto e collaudo](16_raccolte.md#collaudo-m02). Nessuna pubblicazione.

## 22 dicembre 2026 · AC00 v0.6a M02

Accettata M02 (PR #52, b665433) dopo verifica del perimetro integrato e del collaudo positivo di Daniele. Avvio [M03 AC02](16_raccolte.md#m02--accettazione-ac00-e-mandato-m03) per aggiornamenti e rollback offline della PWA sintetica multiraccolta. #43 aperta; #46 in attesa di distribuzione autorizzata e collaudo Android. Nessuna pubblicazione.

## 22 dicembre 2026 · AC02 e AC00 v0.6a

M03 superata (PR #54, 6f02484). AC00 verifica il perimetro delle modifiche, il codice delle prove e gli esiti documentati, senza rieseguire integralmente Chromium. Accettate M01–M03 e chiusa la milestone v0.6a (#43); #46 resta aperta per prossimo deploy autorizzato e collaudo Android. Avvio della progettazione #5 per la [v0.6b Playlist](17_playlist.md) (#55). Nessuna pubblicazione.

## 22 dicembre 2026 · AC00 Preview e v0.6b M01

Accettata Preview #57: PR #62 f86a464, job register/build/deploy del run 51129462405 riusciti, collaudo Daniele acquisito. #46 chiusa dopo prova Android. D18 invariata; codice Preview fissato, automazione solo dati. Integrata PR #63 e accettata progettazione #5 (D21), senza implementazione o credenziali. Prossimo M02 AC01 #55, #61 AC03 separata; #64/#65 priorità molto bassa.

## AC03 · Correzione indipendente #61
Corretto il riconoscimento di Dadd9 e della famiglia add. [Prove add e sus](07_test_plan.md) con bassi alternativi, sigle ambigue e ripristino. Nessuna pubblicazione.

## AC03 · Collaudo #61
Daniele conferma il collaudo positivo della correzione add e sus (PR #69, c3ead70). Rilascio rinviato alla prossima build applicativa autorizzata. Preview fissata a dd49f32, D18 invariata. Nessun blocco per le altre attività.

## 22 dicembre 2026 · AC00 v0.6b M02

Accettato contratto dati playlist (PR #71, e4eb2b4). Revisione dei file e verifica indipendente Node 24 dei quattro gruppi di test sintetici: tutti superati. Controllo TypeScript e schema riportati da AC01; non ripetuta regressione completa. M03 AC03 secondo docs/17_playlist.md; #55 resta aperta fino a M04 e collaudo. Nessuna pubblicazione.

## AC03 / AC00 · v0.6b M03

Accettata M03 (PR #73, #74, #78; merge 2d257fa) dopo verifica del diff, del contratto, degli esiti documentati e del collaudo locale positivo di Daniele su menu/editor. Non ripetute integralmente le prove Chromium da AC00. Avvio M04 AC02; #55 aperta. #75 e #76 bassa, #77 suggestione molto bassa, fuori milestone. Nessuna credenziale reale o pubblicazione.

## 23 dicembre 2026 · AC02 e AC00 v0.6b M04

Accettata M04 e chiusa v0.6b (#55). PR #80 e #81 integrate; Preview v0.6b applicativa 026f1e0, dati 54c299b, run 51191863405 e 51195600562 riusciti. Collaudo Daniele: PAT, salvataggio, secondo dispositivo, offline, add/sus, logout e revoca positivi. #65 soddisfatta e chiusa. Resta distinto il collaudo simulato di durata sessione, concorrenza e rollback. AC00 verifica i job, il diff e le evidenze senza nuova esecuzione integrale. Avvio v0.7 M01 AC02 (#22; #67 non bloccante). Nessun nuovo deploy da AC00.

## 23 dicembre 2026 · AC00 · Review grafica UI

Review aggregata PR #136: barra globale con indicatore connessione/sincronizzazione a quattro stati, indicatore aggiornamento PWA, Wake Lock monitor/lucchetto senza testo visibile; controllo update al ritorno in foreground e ogni 60 secondi online; comando «Aggiorna dati condivisi»; revisione app, snapshot dati fallback e timestamp build UTC nelle Impostazioni. Decisioni D37, specifica docs/04_ui_ux.md, roadmap e piano test aggiornati. Nessuna modifica ai dati musicali. Nessuna pubblicazione Preview implicita.

## 23 dicembre 2026 · Chiusura review grafica AC00

Integrata PR #136 (squash `8ba291ed56c4e51dc2bc58e8be8c927fa1db00d1`) dopo regressione completa riuscita nella run #51458304657: npm test 15/15, npm run test:web, Chromium 360/768/1280 e integrità del repertorio. Completate e chiuse le Issue #64, #85, #86, #100, #131 e #134. Preview non pubblicata: resta subordinata ad autorizzazione esplicita. Aperta Issue #137 ad alta priorità per ridurre le attivazioni ripetute dei workflow osservate durante gli aggiornamenti ravvicinati della PR.


## 24 dicembre 2026 · Chiusura pipeline Preview e disponibilità review UI

Completata la sequenza manuale Demo [#51531181700](https://github.com/dannyb78/accordi/actions/runs/51531181700) e Preview [#51531470396](https://github.com/dannyb78/accordi/actions/runs/51531470396) sul commit `e5002d9a0b0840790b7ce6832616248e94ed90db`. Tutti i job Preview (register, build, deploy) verdi. Verificati D18 e `sorgenti.zip`, 168 brani offline a 360/768/1280 px, test aggiornamento/UUID/rollback/cache, playlist e dati condivisi. Le correzioni pipeline D40–D42 sono accettate end-to-end. La UI aggiornata è disponibile in Preview; l'utente ha segnalato che richiede ulteriori correzioni, non ancora specificate. Nessuna ulteriore modifica grafica o pubblicazione autorizzata in questa fase.

## 28 dicembre 2026 · M03.1–M03.4
#194 integrata (main e8924c9, CI 52306343744 positiva). Pulizia remota autorizzata: 135 → 17 → 6 branch, 129 eliminati con lease SHA; main e repertoire-data invariati. #186/#184/#183/#156 chiuse senza merge, motivazioni nelle PR. Restano #101 sospesa e #179/#180/#181 repertorio. #172 chiusa, #165 alta, #98 riallineata a CI/pipeline ufficiale; 18 Issue aperte. Nessuna modifica applicativa, pubblicazione o cancellazione locale. Vecchio clone OneDrive da verificare prima della dismissione.

## 28 dicembre 2026 · Chiusura M03.5
M03.5 accettata da Daniele: #196 integrata (89414e1). D45: sei run Draft senza step, una regressione Ready positiva (#194). Run 52314409321 tentativi 1 e 2 sullo stesso head b256cd0: regressione e rivalidazione positive; preparazione/cache 40→22 s (npm hit in entrambe, Chromium miss→hit), regressione 417→411 s. Cache npm 33 MB, Chromium 308 MB; beneficio circoscritto, campione due run, cache PR non condivisa automaticamente fra PR. Mantenute entrambe solo CI PR; official e repertoire invariati. Nessun deploy.

## 29–30 dicembre 2026 · Riepilogo delle versioni accettate

- v0.8.0 · PR #209, D61 dopo la bonifica D63. Navigazione Pacchetto → Raccolta → Brano, schema 2 e repertorio revisione 7.
- v0.8.1 · PR #210. Selettori uniformati, countdown di cinque secondi, scala non lineare, notazione IT/INTL, layout adattivo e indicatore di aggiornamento con riavvio manuale.
- v0.8.2 · PR #211, `14d753a`. Barra in quattro gruppi, selettore Do/C e velocità predefinita per dispositivo. Collaudo di Daniele superato su entrambi i dispositivi (24/24).


## 1 gennaio 2027 · v0.8.3
Editor CRD D73, #219 integrata, [pubblicazione ufficiale](https://github.com/dannyb78/accordi/actions/runs/53157745854), revisione applicativa 680eef407f2f37b0d4e80db9e25db1f86e3bf7dc. T05/T06 accettati senza riserve da Daniele; repertorio ripristinato byte-identico e rev11 acquisita. #226/#227 consolidano chiusura; R01–R04 future UI. [Evidenze](AC05_D73_editor_crd.md).


## v0.8.4 — 2 gennaio 2027
Pubblicazione ufficiale [53227001687](https://github.com/dannyb78/accordi/actions/runs/53227001687), revisione cf0122abbc453f6990b04ea71622c580d8ec9d66. Client compatibile playlist v1/v2 (D65); dati reali ancora v1, repertorio rev11 e preferenze invariati. P07/M4–M7 e accettazione funzionale aperti.
