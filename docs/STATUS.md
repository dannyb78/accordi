# STATUS · Stato operativo AC00

Aggiornamento 28 dicembre 2026. Verificare sempre lo stato live prima di operare.

## Baseline
- Main di riferimento: `e8924c9a815ed19f8b171b511c9ed5aac18888f1` (#194).
- Produzione v0.7.2, build `official-52268796713-2`, revisione applicativa `f68bcfbbe3ead3077942f4873d76980b5fe5bbb0`, URL https://dannyb78.github.io/accordi/.
- Repertoire-data: `e5628b852044e2e68d9a59eff05e0d0b5b644df1`, revisione 2, 174 brani al checkpoint I06.
- Workflow ufficiali: official.yml, repertoire.yml, test-pr.yml. Demo/Preview e HTML autonomo dismessi.

## Accettazioni e riserve
M02 conclusa tecnicamente e funzionalmente; I08 accettata con riserva #137. C14 superato per decisione di Daniele, non per test HTTP. #163 chiusa. Timeout intermittente playlist-pwa e latenza repertorio in monitoraggio; rollback remoto non eseguito. Evidenze: [M02](20_consolidamento_m02.md), [I07](22_dismissione_legacy.md), #193.

## M03 in corso
M03.1 completata (#194 integrata, CI 52306343744 positiva). M03.2–M03.3 completate: 135 → 17 → 6 branch, 129 eliminati con lease SHA e verifica remota; #186/#184/#183/#156 chiuse senza merge. PR #101/#179/#180/#181 preservate. M03.4: #172 chiusa, #165 alta, #98 riallineata alla CI corrente; consolidamento documentale in corso. Prossimi: M03.5 workflow/#137/#98, M03.6 codice/script/dipendenze, M03.7 configurazioni/artefatti, M03.8 verifica finale. Nessuna pubblicazione.

## Backlog e ripresa
D61 #185 e notazione #165 alta priorità dopo M03; D58/D60 contratti tecnici da ratificare. #183/#172 chiuse, D56 integrata; #101 sospesa, RF21 fuori v0.8. Verificare [Issue](https://github.com/dannyb78/accordi/issues) e [roadmap](06_roadmap.md). Scout locale non pubblicabile senza autorizzazione. Instant per ricognizione/documentazione; Medium per modifiche tecniche non banali, High per criticità integrità/rollback. Nessun nuovo mandato applicativo implicito.
