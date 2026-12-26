# STATUS · Stato operativo AC00

Aggiornamento: 26/12/2026. Snapshot verificato, non sostituisce la verifica live di branch, PR, Issue, workflow e autorizzazioni prima di operare. Fonte precedente: [raccordo AC00](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/20_consolidamento_m02.md#L125-L131).

## Baseline e candidati verificati in sola lettura

| Riferimento | Stato |
|---|---|
| main | d6cbd44261e06b087f03c58f8cdfb8a926864c98 |
| [PR #184](https://github.com/dannyb78/accordi/pull/184) | aperta, mergeable al controllo; branch ac00/d57-d60-specifiche, head 370aedc169d4f3985b3bf2bb11fca781e20b987d |
| AC02 | branch ac02/m02-i02-repertorio, head 485f1f63fcec33a2ff7b01cf7fd2fe24f7657d6d; 9 commit avanti rispetto a main, nessuno indietro; specifica docs/21_repertorio.md sul branch |
| [PR #183](https://github.com/dannyb78/accordi/pull/183) | aperta; head 50f697ce110035a2463e1ffe177ab12bad63ac42, D56 accettata ma integrazione pendente I04 |

## M02 · Checkpoint

- M01, V01–V09, I01, I01bis, I02.0–I02.4 accettati. S01–S06 completati secondo raccordo AC02.
- I02.5c.1b: checkpoint acquisito e head remoto confermato. Proseguire I02.5c.1c (concorrenza), poi errori/quota, avvio/fallback/rollback, integrazione loader; I02.6–I02.7 da completare. Consultare docs/21_repertorio.md sul branch effettivo. Collaudo I02.7 con directory locale accordi-repertorio-test, senza alterare repertorio ufficiale; D61 sola compatibilità.
- I03–I08 da eseguire secondo [piano M02](20_consolidamento_m02.md). #137/#163 aperte; I04 regressione completa, I05 approvazione trigger, I06 due dispositivi e migrazione, I07 dismissione, I08 accettazione. M03 pulizia dopo stabilizzazione.
- I01: #153 integrata squash c4779b819942697eead2a0e10d788527b9628430; candidato df25d88792f28222ce0abd41ea20207680cd8aff; CI 51760837489 success e collaudo HTTPS locale 20/20 accettato. Pubblicazione Demo/Preview e verifica PWA positive secondo Daniele, non riverificate indipendentemente. #150/#151/#154 chiuse. Le anomalie Windows preesistenti shared-data-pwa, playlist-pwa, multi-web sono state oggetto di S01–S06 secondo raccordo; ripetere in I04 senza ridurre copertura.
- D56: CI 51799029739 positiva; collaudo Windows riportato: 15/15 unitari, 525 combinazioni, 516 aperture, regressioni offline, cronologia e Wake Lock positive. Daniele conferma 5/5 controlli visivi su Gloria (Buttazzo), non Gloria del Gen. Episodio specifico non riprodotto; warning Vite non bloccante. #183 e #172 aperte fino a I04; non dichiarare merge o deploy. Nessun nuovo test AC00.

## Decisioni e autorizzazioni pendenti

- D58/D60: contratti tecnici da completare e ratificare; PR #184 ancora aperta, non integrare prima del checkpoint. D57–D60 specifiche funzionali approvate, implementazione dopo M02. D61 #185 dopo M02, solo compatibilità evolutiva ora.
- RF21 #12 fuori v0.8; PR #101 sospesa, precedente mandato AC01 revocato; #160 chiusa senza merge. #132 rimane fuori perimetro di M04.4.
- D53: multi-raccolta sospesa per pubblicazione; preservare identità e dati. Nessuna autorizzazione implicita alla pubblicazione o attivazione di ulteriori raccolte.
- Per backlog e priorità consultare [roadmap](06_roadmap.md) e [Issue aperte](https://github.com/dannyb78/accordi/issues).

## Ripresa

Vincolo esclusivo Instant superato dalle direttive approvate nella PR #184: Instant per coordinamento/documentazione semplice, Medium sviluppo ordinario, High concorrenza/persistenza/rollback. Per AC02 I02.5c.1c: High, evitando ripetizione dei blocchi accettati; rivalutare livello dopo stabilizzazione. Modello effettivo scelto da Daniele. Nessuna nuova autorizzazione applicativa, integrazione o pubblicazione da questo documento.
