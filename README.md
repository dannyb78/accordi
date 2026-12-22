# Chords Viewer

Applicazione in progettazione per consultare testi e accordi durante l’esecuzione musicale. Il repository contiene un archivio di prova in [songs/](songs/) e le specifiche. Per la prova locale v0.3 vedi [catalogo e collaudo](docs/10_catalogo.md#collaudo-manuale-v03).

Per la v0.4 locale vedi [schermo acceso e lettura offline](docs/11_utilizzo.md).

## Da dove iniziare

- [Progetto e archivio](docs/00_project.md) e [requisiti](docs/01_requirements.md)
- [Architettura](docs/02_architecture.md), [dati](docs/03_data_model.md) e [interfaccia](docs/04_ui_ux.md)
- [Decisioni](docs/05_decisions.md), [roadmap](docs/06_roadmap.md) e [collaudo](docs/07_test_plan.md)
- [Cronologia](docs/08_changelog.md) e [istruzioni operative](AGENTS.md)

Le [Issue](https://github.com/dannyb78/accordi/issues) tracciano le attività. Con Node 24, `npm ci` e `npm run build` generano `dist/catalog.json` e il lettore autonomo di tutto il repertorio in `dist/ChordsViewer.html`. Per aggiunte e rinomine consultare il [registro](docs/03_data_model.md). Guida a ricerca e apertura nel [piano v0.3](docs/10_catalogo.md). La presenza dei brani nel repository non implica una licenza di riutilizzo.
