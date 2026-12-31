# Chords Viewer

Applicazione PWA per consultare testi e accordi durante l’esecuzione musicale.

**[Apri l'applicazione ufficiale](https://dannyb78.github.io/accordi/)**

Installare da Chrome mediante il menu del browser. Al primo avvio online attendere la disponibilità offline; poi il lettore funziona anche senza rete. Repertorio, playlist e preferenze si aggiornano indipendentemente dall'applicazione. Se è disponibile un aggiornamento applicativo, terminare la lettura, chiudere tutte le finestre dell'app e riaprire online. Non cancellare indiscriminatamente i dati del sito.

## Sviluppo e verifica

Con Node 24, Python 3.11+ e Chromium:

- `npm ci`: installazione delle dipendenze fissate.
- `npm test`: catalogo, parsing, trasposizione, multiraccolta, navigazione, offline e Wake Lock su PWA locali isolate; fixture in dist/.
- `npm run test:web`: regressione PWA e service worker con dati sintetici in dist-web/.
- `npm run test:release`: controlli Node/Python del packaging.
- `npm run test:release:package -- ARCHIVIO_UPSTREAM --browser`: ricostruzione e collaudo del pacchetto con input sintetici.
- `npm run test:ci -- ARCHIVIO_UPSTREAM`: regressione completa D45 con archivio upstream verificato secondo I03.

Impostare CHROMIUM sul binario disponibile (Windows: usare npm.cmd). Le fixture locali non sono artefatti da pubblicare. Nessuna pubblicazione è implicita. Il solo artefatto ufficiale è dist/site/, preparato mediante `npm run build:release -- DIRECTORY_INPUT ARCHIVIO_UPSTREAM` con input esplicitamente autorizzati. La distribuzione effettiva usa official.yml; repertoire.yml gestisce il canale repertorio indipendente. Le PR restano Draft durante lo sviluppo e diventano Ready per la CI sul candidato di merge.

Per aggiunte e rinomine seguire il [contratto dei dati](docs/03_data_model.md) e il [piano repertorio](docs/21_repertorio.md); preservare gli UUID e il registro. La presenza dei brani nel repository non implica una licenza di riutilizzo.

## Documentazione

- [Governo, ruoli e continuità](docs/25_governo.md).
- [Stato operativo e checkpoint](docs/STATUS.md).
- [Bonifica CRD, prompt riutilizzabile e baseline incrementale](docs/24_bonifica_crd.md).

- [Progetto](docs/00_project.md), [requisiti](docs/01_requirements.md), [architettura](docs/02_architecture.md), [interfaccia](docs/04_ui_ux.md).
- [Decisioni](docs/05_decisions.md), [roadmap](docs/06_roadmap.md), [collaudo](docs/07_test_plan.md), [cronologia](docs/08_changelog.md).
- [Raccolte](docs/16_raccolte.md), [playlist](docs/17_playlist.md), [preferenze](docs/18_preferenze.md).
- [Consolidamento M02](docs/20_consolidamento_m02.md), [dismissione legacy I07](docs/22_dismissione_legacy.md).
- [Istruzioni operative](AGENTS.md), [Issue](https://github.com/dannyb78/accordi/issues), [licenza del software](LICENSING.md) (GPL-2.0-only).

Le distribuzioni Demo/Preview e il lettore HTML autonomo sono storici. Le relative evidenze rimangono nella documentazione e nella storia Git; per l'eventuale recupero R3 occorre specifica autorizzazione.
