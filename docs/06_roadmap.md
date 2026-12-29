# 06 · Roadmap

> Fonte storica integrale, incluse evidenze, decisioni superate e autorizzazioni circoscritte: [baseline 370aedc](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/06_roadmap.md). I riferimenti storici non sono nuovi mandati. Per checkpoint e stati correnti consultare [STATUS](STATUS.md); per priorità [roadmap](06_roadmap.md).

## Milestone

| Tappa | Condizione di uscita |
|---|---|
| M01 Avvio | Documentazione e struttura integrate con tutti i CRD invariati |
| v0.1 Prototipo · accettato | [Campione](https://github.com/dannyb78/accordi/issues/1), [parser e trasposizione](https://github.com/dannyb78/accordi/issues/2), [resa multidispositivo](https://github.com/dannyb78/accordi/issues/3) accettati |
| v0.2 Visualizzatore · chiusa tecnicamente | [Comandi e trasposizione](https://github.com/dannyb78/accordi/issues/10) verificati in Chromium |
| v0.3 Catalogo · chiusa e accettata | [Ricerca e apertura](https://github.com/dannyb78/accordi/issues/14) completate e [collaudo locale di Daniele](10_catalogo.md) superato. Prima di pubblicare verificare archivio, licenze, diritti e dati personali e chiedere autorizzazione |
| v0.4 chiusa | RF13 locale e RF14 tecnico accettati. RF12 ripianificato |
| v0.5 HTTPS e PWA · accettata (demo D18) | [Demo pubblicata](https://github.com/dannyb78/accordi/issues/28) con due esercizi sintetici. [Installazione, RF13 e RF14 su Android](15_pages.md) confermati da Daniele |
| v0.6a · accettata (M01–M03) [Raccolte](https://github.com/dannyb78/accordi/issues/43) | Cartelle, registri e indici indipendenti, selezione e isolamento offline. Compatibilità con raccolta singola. Collaudo HTML multiraccolta di Daniele e prove PWA multiraccolta M03 superati. Collaudo fisico Android alla prossima distribuzione autorizzata, separato dalla chiusura. [Piano operativo](16_raccolte.md) |
| v0.6b [Playlist](https://github.com/dannyb78/accordi/issues/55) · accettata (M01–M04) | Preview v0.6b pubblicata e collaudata: salvataggio reale, propagazione automatica e secondo dispositivo offline verificati. [Piano operativo](17_playlist.md) |
| v0.7 RF12/RF23 · accettate | D24, D36, D49; dati condivisi indipendenti, #22/#67 chiuse. [Specifiche](18_preferenze.md); bozze offline #132 fuori perimetro. |
| M02 Consolidamento architetturale · accettata; riserva #137 superata | [Piano M02](20_consolidamento_m02.md); stato in STATUS. Prima di v0.8. |
| M03 Pulizia generale · accettata | Documenti, branch, PR, Issue, workflow, codice, configurazioni e verifica finale; prima dello sviluppo funzionale. |
| v0.8 Gestione repertorio | Editor CRD (#164), gestione conflitti, importazione singolo CRD (#76); RF21 superato da D63 |
| v0.9 Interfaccia | Modalità scura (#166), fullscreen (#168), diagrammi (#167); collaudo multidispositivo. RF19 caratteri e RF22 solo testo già completate |
| v1.0 Consolidamento | Import/export playlist (#75), import/export archivio musicale (#95), regressione e collaudo reale |
| Evoluzioni | Multiutente, ruoli e accesso riservato |

## Backlog vigente (verifica Issue aperte 28/12/2026)

| Priorità | Issue | Dipendenza / milestone |
|---|---|---|
| Alta | [#185](https://github.com/dannyb78/accordi/issues/185) pacchetti | Dopo D63; A–G ratificate, P01/P02 preparazione autorizzata; versione da ratificare; [piano](23_pacchetti.md) |
| Media | #177 ritardo/scala velocità; #175 layout | Dopo M03, sequenza D57–D59; possibile PR comune |
| Media | #164 editor CRD; #76 importazione | v0.8 |
| Alta | #165 notazione italiana/internazionale | Dopo M03, milestone da confermare |
| Media | #166 modalità scura | v0.9 |
| Bassa | #178 impostazioni condivise | Dopo #177, D60, milestone da definire |
| Alta | #12 D63 bonifica repertorio | Prima dell'implementazione D61; RF21 superato, #101 chiusa senza merge |
| Bassa | #132 bozze offline | Evoluzione separata, non bloccante M04.4 |
| Bassa | #168 fullscreen | v0.9 |
| Bassa | #95 import/export archivio | v1.0, distinto da playlist |
| Molto bassa | #167 diagrammi | v0.9 |
| Molto bassa | #75 import/export playlist | v1.0 |
| Molto bassa | #77 accordatore | Suggestione, nessuna milestone |
| Molto bassa | #41 accessi/repository | Dopo v1.0 |

Le 16 Issue residue dopo chiusura #137/#98 corrispondono alla ricognizione. [Elenco vivo](https://github.com/dannyb78/accordi/issues). #150/#151/#154 chiuse (I01); #155/#157 chiuse per superamento architetturale. #6 assorbita da #12. #173/#176 assorbite documentalmente da #182. D63 supera D49 per RF21; nessuna nuova attività o pubblicazione implicita.

## Dipendenze e verifiche trasversali

- M02 conclusa; #163 chiusa, #137 superata in M03.5. Dettagli nel [piano](20_consolidamento_m02.md). Nessuna anticipazione v0.8 prima di M03.
- D58/D60: contratti tecnici da ratificare; D57–D60 specifiche in [decisioni](05_decisions.md), 47 criteri pianificati, nessun test runtime dichiarato per queste funzioni.
- #41: valutare separazione codice/repertorio, protezione sorgenti, indici, cache e login. Un URL pubblico non equivale ad accesso riservato. D61 non anticipa #41.
- #98 chiusa in M03.5: mantenere copertura e monitorare benefici e consumo runner. Baseline e misure [storico L31–54](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/06_roadmap.md#L31-L54).
- #75: esportazione singola e completa; importazione da definire. #95 distinta dalle playlist.

## Riferimenti storici

- Release precedenti e correzioni: [storico L5–173](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/06_roadmap.md#L5-L173).
- M02 preparazione, CI, D49–D51: [storico L174–214](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/06_roadmap.md#L174-L214).
- Review UI e I01: [storico L215–279](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/06_roadmap.md#L215-L279).
- D56–D61, RF21 e raccordo: [storico L280–311](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/06_roadmap.md#L280-L311).

## M03 – Sequenza operativa

M03.1 documenti, M03.2 branch e M03.3 PR completate; M03.4 Issue e priorità completata (#195); M03.5 workflow completata (#196); M03.6 audit codice/script/dipendenze completato senza modifiche applicative; M03.7 configurazioni/artefatti verificati, auto-eliminazione branch attivata, esito in STATUS; M03.8 completata e accettata da Daniele (#199 integrata); D62 in decisioni. D63 (#12) precede implementazione D61 (#185), poi RF16 (#165); progettazione D61 parallela; versione da ratificare. #172 chiusa per D56 integrata. #132 mantiene la priorità bassa già documentata. Nessuna cancellazione o implementazione implicita.

## Esito M03.5
M03.5 accettata da Daniele: #196 integrata (89414e1). D45: sei run Draft senza step, una regressione Ready positiva (#194). Run 52314409321 tentativi 1 e 2 sullo stesso head b256cd0: regressione e rivalidazione positive; preparazione/cache 40→22 s (npm hit in entrambe, Chromium miss→hit), regressione 417→411 s. Cache npm 33 MB, Chromium 308 MB; beneficio circoscritto, campione due run, cache PR non condivisa automaticamente fra PR. Mantenute entrambe solo CI PR; official e repertoire invariati. Nessun deploy.

### D63 · Checkpoint 29 dicembre 2026
Bonifica tecnicamente accettata e integrata (#202); pubblicazione indipendente autorizzata, verifica conclusiva #12 pendente. D61 richiede riconciliazione P01/P02 e autorizzazione implementativa.
