# Chords Viewer

Applicazione in progettazione per consultare testi e accordi durante l’esecuzione musicale. Il repository contiene un archivio di prova in [songs/](songs/) e le specifiche. Per la prova locale v0.3 vedi [catalogo e collaudo](docs/10_catalogo.md#collaudo-manuale-v03).

Per la v0.4 locale vedi [schermo acceso e lettura offline](docs/11_utilizzo.md).

## Da dove iniziare

- [Progetto e archivio](docs/00_project.md) e [requisiti](docs/01_requirements.md)
- [Architettura](docs/02_architecture.md), [dati](docs/03_data_model.md) e [interfaccia](docs/04_ui_ux.md)
- [Decisioni](docs/05_decisions.md), [roadmap](docs/06_roadmap.md) e [collaudo](docs/07_test_plan.md)
- [Cronologia](docs/08_changelog.md) e [istruzioni operative](AGENTS.md)

Le [Issue](https://github.com/dannyb78/accordi/issues) tracciano le attività. Con Node 24, `npm ci` e `npm run build` generano `dist/catalog.json` e il lettore autonomo di tutto il repertorio in `dist/ChordsViewer.html`. Per aggiunte e rinomine consultare il [registro](docs/03_data_model.md). Guida a ricerca e apertura nel [piano v0.3](docs/10_catalogo.md). La presenza dei brani nel repository non implica una licenza di riutilizzo.

## v0.5 · Demo web locale M02

Con Node 24 e npm ci, eseguire `npm run build:web`. La directory dist-web/ viene rigenerata e contiene soltanto la demo con due brani sintetici. Usare un server HTTP locale. Per la verifica automatica impostare CHROMIUM sul binario disponibile ed eseguire `npm run test:web`. Il test avvia il proprio server su loopback sotto /accordi/. Per la regressione autonoma resta `npm test`.

build-web.mjs passa direttamente i dati in memoria a metadata e Vite. Non carica vite.config.mjs, songs/, song-ids.json o public/. Per il campione fisso non occorre generare un registro temporaneo. Mantenere separata qualsiasi futura selezione di brani autorizzati.

Accettazione M02 su base a7bb539 (Issue #28): verificati tre file relativi, due ID e percorsi demo, ricerca, apertura, trasposizione e ripristino, scorrimento e assenza di richieste estranee in Chromium a 360, 768 e 1280 px. Build identica senza archivio e registro anche con file estraneo in public/. HTML autonomo invariato dopo test:web. Regressione locale superata sui 168 ID. Wake Lock nativo rifiutato nel browser di prova. Restano manifest, offline web, verifiche di distribuzione e Android HTTPS. Nessuna pubblicazione.

## v0.5 · Manifest M03

La build web aggiunge manifest.webmanifest e due PNG locali (192 e 512 px, icona generata per la demo). Il nome completo è Chords Viewer, quello breve Accordi. Identità, avvio e ambito relativi alla directory del manifest mantengono l’app sotto /accordi/. La modalità standalone si applica all’avvio dall’icona installata.

npm run test:web verifica anche la lettura del manifest tramite Chromium, gli URL, il colore del tema e la decodifica delle icone. Superato alle tre larghezze su loopback. npm test superato, HTML autonomo invariato. Il controllo locale non dimostra l’installazione fisica.

Dopo una distribuzione HTTPS autorizzata, aprire la radice del progetto in Chrome su Android, scegliere l’installazione dal menu, chiudere Chrome e avviare dall’icona. Controllare nome, icona, apertura del catalogo senza barra degli indirizzi e ritorno dal lettore. Annotare se viene offerta soltanto una scorciatoia. Prova offline rinviata al service worker (M04).
