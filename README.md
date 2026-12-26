# Chords Viewer

Applicazione per consultare testi e accordi durante l'esecuzione musicale: ricerca dei brani, trasposizione, modalità Canta, autoscroll, Wake Lock, raccolte, playlist e preferenze musicali condivise. Il repository contiene il software, le specifiche e un archivio di prova.

## Accesso e uso

Indirizzi della distribuzione attuale, da verificare prima del collaudo:

- [Preview personale di prova](https://dannyb78.github.io/accordi/preview/): PWA e repertorio di prova autorizzato.
- [Demo HTTPS D18](https://dannyb78.github.io/accordi/): due esercizi sintetici.

La doppia distribuzione resta in servizio fino alla migrazione M02 autorizzata. La destinazione futura è una sola applicazione alla radice /accordi/; non anticipare dismissioni o redirect. Consultare [STATUS](docs/STATUS.md) e il [piano M02](docs/20_consolidamento_m02.md).

Per l'uso offline effettuare il primo accesso online, attendere la disponibilità locale indicata dall'app e verificare la riapertura senza rete. Prima di fare affidamento sulla copia offline, collaudarla sul proprio dispositivo: il browser può liberare lo spazio locale. Installazione e aggiornamenti: [utilizzo](docs/11_utilizzo.md), [Pages e PWA](docs/15_pages.md).

Playlist e preferenze si consultano senza login; la scrittura è amministrativa. D24 consente l'aggiornamento dei due JSON condivisi indipendentemente dalla build: non occorre ricompilare l'app a ogni salvataggio. Dettagli, autorizzazioni e limiti offline nelle [decisioni](docs/05_decisions.md), [playlist](docs/17_playlist.md) e [preferenze](docs/18_preferenze.md). Un URL pubblico non garantisce riservatezza.

## Avvio rapido locale

Con Node.js 24, dalla radice del repository:

```sh
npm ci
npm run build
```

La build autonoma genera dist/ChordsViewer.html e dist/catalog.json. Aprire l'HTML direttamente nel browser. Per una prova web locale della demo D18 (finché resta la distribuzione separata), eseguire npm run build:web e servire dist-web/ con un server HTTP locale; le prove HTTPS e PWA seguono la procedura documentata. Per regressione, impostare CHROMIUM sul binario Chromium disponibile ed eseguire npm test e npm run test:web più le suite indicate nel [piano di collaudo](docs/07_test_plan.md). Usare i comandi e le fixture del branch effettivo; questi esempi non autorizzano modifiche o pubblicazioni. Per aggiunte e rinomine consultare [contratto dati e UUID](docs/03_data_model.md).

## Documentazione

| Fonte | Contenuto |
|---|---|
| [AGENTS.md](AGENTS.md) | Regole operative e autorizzazioni |
| [STATUS](docs/STATUS.md) | Stato corrente, checkpoint e dipendenze |
| [Progetto](docs/00_project.md) · [Requisiti](docs/01_requirements.md) | Obiettivi e funzioni |
| [Architettura](docs/02_architecture.md) · [Dati](docs/03_data_model.md) · [UI/UX](docs/04_ui_ux.md) | Contratti e specifiche |
| [Decisioni](docs/05_decisions.md) · [Roadmap](docs/06_roadmap.md) | Scelte, priorità e milestone |
| [Collaudo](docs/07_test_plan.md) · [Changelog](docs/08_changelog.md) | Criteri e versioni |
| [PoC](docs/09_poc.md) · [Catalogo](docs/10_catalogo.md) · [Utilizzo](docs/11_utilizzo.md) | Prove e procedure iniziali |
| [RF12](docs/12_rf12.md) · [HTTPS](docs/13_https.md) · [Verifiche](docs/14_verifiche.md) · [Pages](docs/15_pages.md) | Approfondimenti di rilascio |
| [Raccolte](docs/16_raccolte.md) · [Playlist](docs/17_playlist.md) · [Preferenze](docs/18_preferenze.md) | Specifiche funzionali e dati condivisi |
| [Consolidamento M02](docs/20_consolidamento_m02.md) | Sequenza, criteri, migrazione e rollback |

Per il repertorio indipendente consultare anche docs/21_repertorio.md quando presente nel branch operativo AC02. [Issue](https://github.com/dannyb78/accordi/issues) e [PR](https://github.com/dannyb78/accordi/pulls) tracciano attività ed evidenze. Consultare selettivamente la documentazione pertinente al mandato, secondo AGENTS.md. Orientamento per chat: AC00 decisioni e roadmap; AC01 requisiti e dati; AC02 architettura, contratti e piano operativo; AC03 requisiti, UI e specifiche del lettore. In tutti i casi verificare i documenti pertinenti, non solo quelli suggeriti. Le registrazioni precedenti del README, comprese procedure storiche e collaudi, sono conservate nella [revisione 370aedc](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/README.md); non costituiscono nuovi mandati.

## Licenza

Software GPL-2.0-only. Il repertorio reale e le relative copie non sono coperti dalla licenza del software; i diritti sulle opere musicali restano ai rispettivi titolari. La presenza dei brani nel repository non concede permessi di riutilizzo o pubblicazione. [LICENSING.md](LICENSING.md).
