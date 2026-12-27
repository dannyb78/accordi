# Chords Viewer

Applicazione per consultare testi e accordi durante l’esecuzione musicale. Il repository contiene un archivio di prova in [songs/](songs/) e le specifiche. Per la prova locale v0.3 vedi [catalogo e collaudo](docs/10_catalogo.md#collaudo-manuale-v03).

Per la v0.4 locale vedi [schermo acceso e lettura offline](docs/11_utilizzo.md).

## v0.5 · [Apri la demo HTTPS](https://dannyb78.github.io/accordi/)

[Regressione M06](docs/07_test_plan.md) superata in locale. La [demo web](docs/13_https.md) include due soli brani sintetici. Il repertorio di prova completo resta nella build autonoma. Collaudo Android della demo completato il 22 dicembre 2026. [Procedura e verifiche](docs/15_pages.md).

[Verifiche M07](docs/14_verifiche.md) · Dopo la build web, `node check-release.mjs` controlla la demo e prepara gli avvisi locali. [Licenza del software e limiti di ambito](LICENSING.md) · GPL-2.0-only. Per preparare la demo con avvisi e sorgenti seguire la procedura M07. Il repertorio reale è escluso.

## Da dove iniziare

- [Progetto e archivio](docs/00_project.md) e [requisiti](docs/01_requirements.md)
- [Architettura](docs/02_architecture.md), [dati](docs/03_data_model.md) e [interfaccia](docs/04_ui_ux.md)
- [Decisioni](docs/05_decisions.md), [roadmap](docs/06_roadmap.md) e [collaudo](docs/07_test_plan.md)
- [Cronologia](docs/08_changelog.md) e [istruzioni operative](AGENTS.md)

Le [Issue](https://github.com/dannyb78/accordi/issues) tracciano le attività. Con Node 24, `npm ci` e `npm run build` generano `dist/catalog.json` e il lettore autonomo di tutto il repertorio in `dist/ChordsViewer.html`. Per aggiunte e rinomine consultare il [registro](docs/03_data_model.md). Guida a ricerca e apertura nel [piano v0.3](docs/10_catalogo.md). La presenza dei brani nel repository non implica una licenza di riutilizzo.

## v0.5 · Demo web locale M02

Con Node 24 e npm ci, eseguire `npm run build:web`. La directory dist-web/ viene rigenerata e contiene soltanto la demo con due brani sintetici. Usare un server HTTP locale. Per la verifica automatica impostare CHROMIUM sul binario disponibile ed eseguire `npm run test:web`. Il test avvia il proprio server su loopback sotto /accordi/. Per la regressione autonoma resta `npm test`.

build-web.mjs passa direttamente i dati in memoria a metadata e Vite. Non carica vite.config.mjs, songs/, song-ids.json o public/. Per il campione fisso non occorre generare un registro temporaneo. Mantenere separata qualsiasi futura selezione di brani autorizzati.

Accettazione M02 su base a7bb539 (Issue #28): verificati tre file relativi, due ID e percorsi demo, ricerca, apertura, trasposizione e ripristino, scorrimento e assenza di richieste estranee in Chromium a 360, 768 e 1280 px. Build identica senza archivio e registro anche con file estraneo in public/. HTML autonomo invariato dopo test:web. Regressione locale superata sui 168 ID. Wake Lock nativo rifiutato nel browser di prova. Nessuna pubblicazione.

## v0.5 · Manifest M03

La build web aggiunge manifest.webmanifest e due PNG locali (192 e 512 px, icona generata per la demo). Il nome completo è Chords Viewer, quello breve Accordi. Identità, avvio e ambito relativi alla directory del manifest mantengono l’app sotto /accordi/. La modalità standalone si applica all’avvio dall’icona installata.

npm run test:web verifica anche la lettura del manifest tramite Chromium, gli URL, il colore del tema e la decodifica delle icone. Superato alle tre larghezze su loopback. npm test superato, HTML autonomo invariato. Il controllo locale non dimostra l’installazione fisica.

Dopo una distribuzione HTTPS autorizzata, aprire la radice del progetto in Chrome su Android, scegliere l’installazione dal menu, chiudere Chrome e avviare dall’icona. Controllare nome, icona, apertura del catalogo senza barra degli indirizzi e ritorno dal lettore. Annotare se viene offerta soltanto una scorciatoia. Ripetere poi in modalità aereo dopo la conferma di disponibilità offline.

## v0.5 · Offline web M04

Al primo avvio online aprire la radice della demo e attendere che l'indicatore connessione si stabilizzi su Wi-Fi acceso. Per verificare l'uso offline, disconnettere la rete: Wi-Fi barrato acceso indica che il repertorio locale è pronto; Wi-Fi barrato con X attenuata indica che la copia locale non è disponibile. In quest'ultimo caso riconnettersi e ricaricare. Il browser può liberare lo spazio locale. Dopo la cancellazione dei dati del sito serve un nuovo avvio online. Conservare anche l’HTML autonomo per emergenza.

La build genera sw.js con le impronte delle sette risorse ammesse, incluso il JS con i soli brani sintetici. Il worker limita la cache alle richieste GET per gli URL elencati e tratta la radice come index.html. L’installazione usa cache.addAll con verifica di integrità. Lo stato positivo richiede un worker attivo e tutte le chiavi attese. Se manca una risorsa, il recupero dalla rete richiede la stessa impronta. Il worker attende la chiusura dei client precedenti e pulisce solo le versioni dello stesso ambito.

npm run test:web su Chromium 158, profilo temporaneo persistente su loopback. Superati installazione, chiusura del browser, arresto del server, riavvio senza rete, accesso alla radice e a index.html, ricerca, lettura, trasposizione, ripristino e scorrimento a 360, 768 e 1280 px. Una richiesta estranea resta fuori cache. Simulati separatamente download interrotto e risposta corrotta dell’icona 512, cache scartata e successiva installazione riuscita. npm test superato, HTML autonomo invariato, output web identico senza archivio e registro.

## v0.5 · Aggiornamento e ripristino M05

La demo controlla gli aggiornamenti all’avvio online e al ritorno della rete. Il catalogo segnala quando una versione è pronta. Terminare l’esecuzione, chiudere tutte le schede e le finestre dell’app (compresa quella installata) e riaprire. Nessuna ricarica forzata. Se il download fallisce, la versione attiva rimane utilizzabile e si può riprovare riaprendo online.

### Ripristino operativo dopo autorizzazione

1. Identificare lo SHA funzionante, il repertorio approvato e la versione da ritirare. Sospendere ulteriori rilasci. Preparare il ripristino su branch e PR senza riscrivere main.
2. Ricostruire la versione verificata con npm ci e npm run build:web impostando CHORDS_RELEASE a un identificativo pubblico nuovo (es. ripristino-1). L’identificativo entra nell’impronta del worker. Usarlo anche se alcuni dispositivi hanno ancora la versione da ritirare in attesa. Verificare che gli asset corrispondano alla copia buona e che sw.js abbia una revisione distinta.
3. Dopo collaudo e autorizzazione esplicita, distribuire l’intera directory dist-web/ allo stesso percorso. Controllare online l’avviso, chiudere tutte le finestre, verificare catalogo e testo ripristinati e ripetere offline. Registrare SHA ed esito. I dispositivi disconnessi conservano la copia precedente fino alla riconnessione. Nessun comando di deploy è incluso.

### Verifica locale

npm run test:web include update.test.mjs. Due build sintetiche temporanee con gli stessi ID ma titolo e testo differenti. Chromium ha respinto B interrotta e B corrotta mantenendo la cache A. Due pagine aperte su A con trasposizione +1, aggiornamento alla riconnessione, verifica del lettore rimasto aperto e dell’avviso al ritorno al catalogo. Dopo chiusura completa verificati B offline, ripristino di A con nuova revisione e lettura offline. Conservata la cache di un’altra applicazione. Prove ripetute su loopback, senza distribuzione reale. Per il successivo collaudo Android vedi [M10](docs/15_pages.md).

## v0.6a · Raccolte locali

[Configurazione e contratto M01](docs/16_raccolte.md). Il lettore mostra il selettore solo con più raccolte. Per provare Mare, Montagna e Da riempire eseguire `npm test` con Chromium e aprire `dist/multi/dist/ChordsViewer.html`. [Prova M02](docs/16_raccolte.md#collaudo-m02). La demo web resta separata e limitata ai due esercizi D18.

## Playlist · v0.6b (accettata)

La build HTML locale include lo snapshot di playlists.json. Per provare l’editor senza token usare il [collaudo sintetico M03](docs/17_playlist.md#collaudo-locale). La [Preview v0.6b](https://dannyb78.github.io/accordi/preview/) è pubblicata e collaudata. I salvataggi su playlists.json avviano la build automatica; gli altri dispositivi ricevono lo snapshot dopo aggiornamento. Demo D18 invariata. Preferenze musicali condivise v0.7 pianificate; personalizzazione per utente rinviata al futuro login.

## v0.7 · Preferenze musicali

[Prova locale M03](docs/18_preferenze.md#procedura-locale) con trasposizione e velocità condivise, navigazione senza richieste di salvataggio e sessione amministrativa simulata. La prima Preview v0.7 ha evidenziato un limite di sincronizzazione. La correzione M04.3 è integrata; M04.4 autorizzata per collaudo della distribuzione indipendente di playlist e preferenze (D24).

## M02 · Packaging unificato I03 (candidato locale)

Nessun deploy. I precedenti comandi Demo/Preview e HTML autonomo rimangono
disponibili fino alla dismissione autorizzata. Il nuovo percorso utilizza
Node 24, Python 3.11+ e `npm ci`. Vedi il [checkpoint I03](docs/20_consolidamento_m02.md#i03--packaging-unificato--27-dicembre-2026).

- `npm run test:release`: controlli sintetici Node/Python, senza browser o rete.
- `npm run test:release:package -- ARCHIVIO_UPSTREAM [--browser]`: costruzione
  isolata, verifica e ricostruzione byte per byte da sorgenti con input
  sintetico, opzionalmente collaudo PWA locale con Chromium (`CHROMIUM`).
- `npm run build:release -- DIRECTORY_INPUT ARCHIVIO_UPSTREAM`: solo
  preparazione locale del pacchetto ufficiale, con checkout pulito e input
  esplicitamente autorizzati. Richiede l'archivio ChordSheetJS indicato nel
  piano I03, verificato per SHA-256. Nessuna pubblicazione è implicita.

Il solo candidato ufficiale è `dist/site/`. Le fixture hanno nome e
destinazione distinti. Non distribuire directory di staging, sorgenti del
repository intero o dati non autorizzati.

## CI M02 (candidato I05)

Durante lo sviluppo della futura distribuzione unica, mantenere la PR in Draft e raggruppare gli aggiornamenti. Al passaggio Ready, e ai successivi push rilevanti, è prevista la regressione completa sul candidato di merge. Il dispatch manuale di Test automatici PR con il numero PR collauda il merge con main; se il numero è vuoto, collauda solo lo SHA selezionato. Prima dell'integrazione verificare gli SHA e l'esito completo, non un job saltato. Per la suite locale condivisa, con dipendenze, Chromium, Python e archivio upstream I03 verificato, usare `npm run test:ci -- ARCHIVIO_UPSTREAM` (Windows: `npm.cmd`). Dettagli, limiti e stato di attivazione in [M02](docs/20_consolidamento_m02.md). Nessuna pubblicazione implicita.
