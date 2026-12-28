# STATUS · Stato operativo AC00

Aggiornamento 28 dicembre 2026. Verificare sempre lo stato live prima di operare.

## Baseline
- Main di riferimento: `2ca13c6a7c09d327dfd63ba6bd455e6d07ececbd` (#197, baseline audit).
- Produzione v0.7.2, build `official-52268796713-2`, revisione applicativa `f68bcfbbe3ead3077942f4873d76980b5fe5bbb0`, URL https://dannyb78.github.io/accordi/.
- Repertoire-data: `e5628b852044e2e68d9a59eff05e0d0b5b644df1`, revisione 2, 174 brani al checkpoint I06.
- Workflow ufficiali: official.yml, repertoire.yml, test-pr.yml. Demo/Preview e HTML autonomo dismessi.

## Accettazioni e riserve
M02 conclusa tecnicamente e funzionalmente; I08 accettata; riserva #137 superata in M03.5. C14 superato per decisione di Daniele, non per test HTTP. #163 chiusa. Timeout intermittente playlist-pwa e latenza repertorio in monitoraggio; rollback remoto non eseguito. Evidenze: [M02](20_consolidamento_m02.md), [I07](22_dismissione_legacy.md), #193.

## M03 in corso
M03.1 completata (#194 integrata, CI 52306343744 positiva). M03.2–M03.3 completate: 135 → 17 → 6 branch, 129 eliminati con lease SHA e verifica remota; #186/#184/#183/#156 chiuse senza merge. PR #101/#179/#180/#181 preservate. M03.4: #172 chiusa, #165 alta, #98 riallineata alla CI corrente; consolidamento #195 integrato. M03.5 completata (#196); #137/#98 chiuse e 16 Issue aperte riconciliate. M03.6 audit statico completato: 88 file tecnici, 23 Markdown, quattro dipendenze dirette utilizzate, 29 file packaging allineati; nessuna modifica applicativa, conservati strumenti R3, nessuna nuova regressione. M03.7: eliminazione automatica head branch attivata da Daniele e verificata via API; tre residui #195–197 eliminati con lease, sei branch preservati, quattro PR aperte. Tre workflow attivi invariati, due artefatti Pages a scadenza automatica, nessuna Release. Protezioni branch non leggibili via connettore (403); tag non verificabili. Prossimo: M03.8 verifica finale e conferma auto-eliminazione della PR di consolidamento. Nessuna pubblicazione.

## Backlog e ripresa
D61 #185 e notazione #165 alta priorità dopo M03; D58/D60 contratti tecnici da ratificare. #183/#172 chiuse, D56 integrata; #101 sospesa, RF21 fuori v0.8. Verificare [Issue](https://github.com/dannyb78/accordi/issues) e [roadmap](06_roadmap.md). Scout locale non pubblicabile senza autorizzazione. Instant per ricognizione/documentazione; Medium per modifiche tecniche non banali, High per criticità integrità/rollback. Nessun nuovo mandato applicativo implicito.

## Evidenze M03.5
M03.5 accettata da Daniele: #196 integrata (89414e1). D45: sei run Draft senza step, una regressione Ready positiva (#194). Run 52314409321 tentativi 1 e 2 sullo stesso head b256cd0: regressione e rivalidazione positive; preparazione/cache 40→22 s (npm hit in entrambe, Chromium miss→hit), regressione 417→411 s. Cache npm 33 MB, Chromium 308 MB; beneficio circoscritto, campione due run, cache PR non condivisa automaticamente fra PR. Mantenute entrambe solo CI PR; official e repertoire invariati. Nessun deploy.
