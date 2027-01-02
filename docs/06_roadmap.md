# 06 · Roadmap

> Fonte storica integrale, incluse evidenze, decisioni superate e autorizzazioni circoscritte: [baseline 370aedc](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/06_roadmap.md). I riferimenti storici non sono nuovi mandati. Per checkpoint e stati correnti consultare [STATUS](STATUS.md); per priorità [roadmap](06_roadmap.md).

## Milestone

| Tappa | Condizione di uscita |
|---|---|
| M01 Avvio · completata | 21 dicembre, 168 CRD trasferiti con blob invariati; Issue #1–6, [cronologia](08_changelog.md). Nessun rilascio |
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
| v0.8 Repertorio ed evoluzioni · aperta | Include v0.8.0–v0.8.5; chiusura aggregata dopo completamento e accettazione v0.8.5, approvata da Daniele il 2 gennaio 2027. |
| v0.8.0 · accettata | D61 (#185, PR #209), pacchetti e raccolte dopo D63 (#12) |
| v0.8.1 · accettata | PR #210, D57–D59 e RF16 |
| v0.8.2 · accettata | PR #211, rifiniture lettore e velocità locale. #165, #175 e #177 chiuse |
| M04 Documentazione · completata | PR #212; consolidamento precedente al nuovo riallineamento |
| v0.8.3 · accettata | D73, #219 e #226 integrate; T05/T06 accettati senza riserve, produzione confermata. Importazione #76 distinta. |
| v0.8.4 Playlist con Set · accettata | D65 #213, #230; P01–P07 conclusi, playlist v2 in produzione. [Contratto ed evidenze](AC02_D65_playlist_set.md) |
| v0.8.5 Importazione singolo CRD · pianificata | #76, progettazione conclusa; preparazione implementativa in corso, implementazione non autorizzata. |
| v0.9 Interfaccia | Modalità scura (#166), fullscreen (#168), diagrammi (#167); collaudo multidispositivo. RF19 caratteri e RF22 solo testo già completate; migliorie R01–R04 D73 da accorpare a future revisioni UI, senza milestone correttiva obbligatoria |
| v1.0 Consolidamento | Import/export playlist (#75), import/export archivio musicale (#95), regressione e collaudo reale |
| Evoluzioni | Multiutente, ruoli e accesso riservato; chatbot GPT #243 post v1.0 |

## Gerarchia M03 e stato delle sottoattività

| ID | Attività | Stato | Evidenza |
|---|---|---|---|
| M03.1 | Documentazione | Completata | #194 |
| M03.2 | Branch | Completata | #194 e STATUS |
| M03.3 | Pull request | Completata | STATUS |
| M03.4 | Issue e priorità | Completata | #195 |
| M03.5 | Workflow e CI | Completata | #196 |
| M03.6 | Codice e dipendenze | Completata | STATUS |
| M03.7 | Configurazioni e artefatti | Completata | #198, CI 52352962577 |
| M03.8 | Verifica finale | Completata | #199, accettazione Daniele |

M03 comprende le otto attività sopra; tutte concluse. M02 e le sue fasi restano documentate nel [piano M02](20_consolidamento_m02.md); non inferire gli esiti individuali dei criteri storici dalla sola accettazione aggregata.

## Backlog vigente

Riallineamento 2 gennaio 2027 · 14 Issue aperte (incluse #241 e #243); #164, #214 e #213 chiuse. Priorità locali, non equivalenti ad autorizzazione.

| Priorità | Issue | Dipendenza / milestone |
|---|---|---|
| Alta | #241 Scarica PDF del brano | Milestone da ratificare; nessun mandato implementativo |
| Media | #76 importazione singolo CRD | v0.8.5; coordinamento AC01, AC02 e AC05 |
| Media | #166 modalità scura | v0.9 |
| Bassa | #243 chatbot GPT integrato | Post v1.0; raccolta richieste per Daniele |
| Bassa | #215 riavvio controllato PWA | D68, valutazione |
| Molto bassa | #216 Wake Lock Windows background | D70-R01, dopo v1.0 |
| Bassa | #178 impostazioni condivise | Dopo #177, D60, milestone da definire |
| Bassa | #132 bozze offline | Evoluzione distinta dal collaudo storico RF12 (M04.4) |
| Bassa | #168 fullscreen | v0.9 |
| Bassa | #95 import/export archivio | v1.0, distinto da playlist |
| Molto bassa | #167 diagrammi | v0.9 |
| Molto bassa | #75 import/export playlist | v1.0 |
| Molto bassa | #77 accordatore | Suggestione, nessuna milestone |
| Molto bassa | #41 accessi/repository | Dopo v1.0 |

[Elenco vivo](https://github.com/dannyb78/accordi/issues). #150/#151/#154 chiuse (I01); #155/#157 chiuse per superamento architetturale. #6 assorbita da #12. #173/#176 assorbite documentalmente da #182. D63 supera D49 per RF21; nessuna nuova attività o pubblicazione implicita.

## Dipendenze e verifiche trasversali

- M02 conclusa; #163 chiusa, #137 superata in M03.5. Dettagli nel [piano](20_consolidamento_m02.md). Nessuna anticipazione v0.8 prima di M03.
- D58 attuata e collaudata. D60 (#178) resta aperta: D69 autorizza valutazione dei default locali; sincronizzazione rinviata, contratto definitivo e implementazione non autorizzati. Il default della velocità è locale dalla v0.8.2.
- #41: valutare separazione codice/repertorio, protezione sorgenti, indici, cache e login. Un URL pubblico non equivale ad accesso riservato. D61 non anticipa #41.
- #98 chiusa in M03.5: mantenere copertura e monitorare benefici e consumo runner. Baseline e misure [storico L31–54](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/06_roadmap.md#L31-L54).
- #75: esportazione singola e completa; importazione da definire. #95 distinta dalle playlist.

## Riferimenti storici

- Release precedenti e correzioni: [storico L5–173](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/06_roadmap.md#L5-L173).
- M02 preparazione, CI, D49–D51: [storico L174–214](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/06_roadmap.md#L174-L214).
- Review UI e I01: [storico L215–279](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/06_roadmap.md#L215-L279).
- D56–D61, RF21 e raccordo: [storico L280–311](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/06_roadmap.md#L280-L311).

## M03 – Sequenza operativa storica

M03.1 documenti, M03.2 branch e M03.3 PR completate; M03.4 Issue e priorità completata (#195); M03.5 workflow completata (#196); M03.6 audit codice/script/dipendenze completato senza modifiche applicative; M03.7 completata: configurazioni/artefatti verificati, auto-eliminazione branch attivata, esito in STATUS; M03.8 completata e accettata da Daniele (#199 integrata); D62 in decisioni. D63 (#12) precede implementazione D61 (#185), poi RF16 (#165); progettazione D61 parallela; versione da ratificare. #172 chiusa per D56 integrata. #132 mantiene la priorità bassa già documentata. Nessuna cancellazione o implementazione implicita.

## Esito M03.5
M03.5 accettata da Daniele: #196 integrata (89414e1). D45: sei run Draft senza step, una regressione Ready positiva (#194). Run 52314409321 tentativi 1 e 2 sullo stesso head b256cd0: regressione e rivalidazione positive; preparazione/cache 40→22 s (npm hit in entrambe, Chromium miss→hit), regressione 417→411 s. Cache npm 33 MB, Chromium 308 MB; beneficio circoscritto, campione due run, cache PR non condivisa automaticamente fra PR. Mantenute entrambe solo CI PR; official e repertoire invariati. Nessun deploy.

### D63 · Checkpoint storico 29 dicembre 2026
Bonifica tecnicamente accettata e integrata (#202); pubblicazione indipendente positiva, revisione 4. La successiva chiusura di D61 è riportata nelle milestone.

## Riconciliazione 31 dicembre
D66 #217 integrata e repertorio rev8 pubblicato; #179–181 chiuse senza merge, non riaprono milestone storiche. D71–D72 #218 aperta, D73 #219 Draft. D64–D70: riferimenti nelle Issue pertinenti; D69 #178 valutazione, non implementazione; D70 riserve in [PR #212](https://github.com/dannyb78/accordi/pull/212#issuecomment-8232772975). M01 avvio e M02/M03 consolidamento mantengono ID storici; non attribuire date o dipendenze ulteriori senza evidenza. [Governo](25_governo.md). Nessuna migrazione PMDS.

### Evidenze della linea storica
Fonti: [cronologia](08_changelog.md), [roadmap storica](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/06_roadmap.md). v0.6a #43: PR #50/#52/#54, accettazione M01–M03; Preview #57 PR #62, #46 chiusa dopo collaudo Android. v0.6b #55: PR #63/#71/#73/#74/#78/#80/#81, accettazione M01–M04 e Preview collaudata. v0.7 #22/#67: PR #99 e D49, bozze offline #132 distinte. Review UI #136 integrata, pubblicazione distinta. Le sigle M01–M04 ricorrono in piani diversi: qualificarle con il contesto, non fondere gli identificativi. Le date non documentate e le relazioni non dimostrate restano indeterminate.


### Evoluzioni successive a D65 — da valutare (2 gennaio 2027)

Nessun mandato, milestone o priorità definitiva assegnati. Priorità proposte AC00, non ratificate.

| Area | Priorità proposta | Perimetro da valutare |
|---|---|---|
| Grafica Playlist/Set | Bassa | F01–F03 e ottimizzazione UI |
| Inserimento brani | Media | Flusso operativo di selezione e inserimento |
| Sincronizzazione dati | Media | Synch e acquisizione automatica a sessione aperta/ritorno online, senza interrompere lettura |
| Modifiche offline | Media | Nuove playlist, modifiche e preferenze; persistenza locale, conflitti, autenticazione e riconciliazione esplicita; nessuna coda automatica autorizzata |
