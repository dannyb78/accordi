# STATUS · Stato operativo AC00

Aggiornamento 29 dicembre 2026. Verificare sempre lo stato live prima di operare.

## Baseline
- Main di riferimento `dce7604ed7a1e8c42f1b1ddaace3c52c6c8f4512`, PR #210 integrata, D61 accettata (#185 chiusa).
- Produzione v0.8.1, run ufficiale 52600301412 positiva, URL https://dannyb78.github.io/accordi/.
- Repertoire-data `bc02eb4bc81dbcc1d264d27506e3b6bb9025cd30`, schema 2 revisione 7, due pacchetti, quattro raccolte, 262 brani.
- Workflow ufficiali: official.yml, repertoire.yml, test-pr.yml. Demo/Preview e HTML autonomo dismessi.

## Accettazioni e riserve
M02 conclusa tecnicamente e funzionalmente; I08 accettata; riserva #137 superata in M03.5. C14 superato per decisione di Daniele, non per test HTTP. #163 chiusa. Timeout intermittente playlist-pwa e latenza repertorio in monitoraggio; rollback remoto schema 1 R1 successivamente accettato. Evidenze: [M02](20_consolidamento_m02.md), [I07](22_dismissione_legacy.md), #193.

## M03 · verifica conclusiva
M03.1 completata (#194 integrata, CI 52306343744 positiva). M03.2–M03.3 completate: 135 → 17 → 6 branch, 129 eliminati con lease SHA e verifica remota; #186/#184/#183/#156 chiuse senza merge. PR #101/#179/#180/#181 preservate. M03.4: #172 chiusa, #165 alta, #98 riallineata alla CI corrente; consolidamento #195 integrato. M03.5 completata (#196); #137/#98 chiuse e 16 Issue aperte riconciliate. M03.6 audit statico completato: 88 file tecnici, 23 Markdown, quattro dipendenze dirette utilizzate, 29 file packaging allineati; nessuna modifica applicativa, conservati strumenti R3, nessuna nuova regressione. M03.7: eliminazione automatica head branch attivata da Daniele e verificata via API; tre residui #195–197 eliminati con lease, sei branch preservati, quattro PR aperte. Tre workflow attivi invariati, due artefatti Pages a scadenza automatica, nessuna Release. #198 integrata (fa60f86), CI 52352962577 positiva, auto-eliminazione confermata. D62 ruleset attivo verificato, salvataggi e propagazione D24 positivi secondo collaudo Daniele; commit playlist/preferenze verificati. Protezioni classiche non leggibili via API (403); tag non verificabili via connettore. M03.8: confronto dalla chiusura M02 fino a #198 limitato a documentazione e CI; successivi due commit dati utente preservati. Sei branch, quattro PR, 16 Issue. M03 accettata da Daniele e #199 integrata; auto-eliminazione verificata. Verifica pipeline repertorio con D62 positiva (vedi collaudo). Nessuna pubblicazione.

## Backlog e ripresa
v0.8.1 collaudata da Daniele su Motorola Edge 60 Neo e Samsung Tab S9 FE (12/12); #210 integrata. Candidato v0.8.2 AC03, branch `ac03/v082-rifiniture-lettore`. [UI e collaudo](04_ui_ux.md#v082--rifiniture-lettore), [default locale](18_preferenze.md#v082--default-locale-della-velocità). D45, verifica fisica e autorizzazioni per merge e rilascio distinte. Prima di scrivere velocità 1–4 aggiornare tutti i dispositivi. Riavvio automatico da valutare separatamente. D60 rimane esclusa salvo il default velocità locale. Per D61 vedere la chiusura #185.

## Evidenze M03.5
M03.5 accettata da Daniele: #196 integrata (89414e1). D45: sei run Draft senza step, una regressione Ready positiva (#194). Run 52314409321 tentativi 1 e 2 sullo stesso head b256cd0: regressione e rivalidazione positive; preparazione/cache 40→22 s (npm hit in entrambe, Chromium miss→hit), regressione 417→411 s. Cache npm 33 MB, Chromium 308 MB; beneficio circoscritto, campione due run, cache PR non condivisa automaticamente fra PR. Mantenute entrambe solo CI PR; official e repertoire invariati. Nessun deploy.

### D62 · Collaudo repertorio reale

Daniele conferma acquisizione automatica e apertura offline di Cristo speranza delle genti. Run 52358917797 success; UUID 679d25c0-66ec-4b7e-b19c-cd5e54c252cd registrato; main cbf4496e858adfdc1d11ab02d6f537aa8e66b070, repertoire-data 5e0919e2e5a9ff97f51489e27e364d2b5e0ee0fc, revisione 3. Ruleset invariato, nessuna build applicativa. Riserva pipeline D62 superata.

## D61 · Checkpoint architetturale
A–G ratificate da Daniele; H versione v0.8.0 proposta. P01/P02 autorizzati solo per contratto e preparazione tecnica; AC01 priorità D63, AC02 coordinamento, AC03 in attesa del contratto. Nessuna implementazione o migrazione autorizzata; R1 separato. [Piano](23_pacchetti.md).

## D63 · Accettazione tecnica e integrazione · 29 dicembre 2026
PR #202 integrata, commit 8897b7550f2ff2c98b7327f011f1f952e7959773. Tree identico al candidato 2eabeae4950e89ecf0f74900f88af0ce16b4621d; 175 CRD, 17 corretti, registri e dati condivisi invariati. CI 52409061249 tentativo 2 positiva; Chromium reale 450/450 riportati da Daniele. Baseline audit accepted in docs/24_bonifica_crd_baseline.json. Pubblicazione verificata: run 52415092183 positiva, revisione 4 schema 1, sourceRevision 8897b7550f2ff2c98b7327f011f1f952e7959773, repertoire-data 52e9a76ab29d87cdf7205148ccc3ccedd46cee44. D61 P01/P02 riconciliazione ancora necessaria; nessuna autorizzazione implementativa implicita.
