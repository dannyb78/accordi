# v0.6b · Playlist (RF09–RF11)

> **I07 (28 dicembre 2026):** le istruzioni e le evidenze relative a HTML autonomo, Demo/Preview sono storiche. Per i comandi operativi e le prove correnti vale [I07](22_dismissione_legacy.md#html-autonomo) e il [README](../README.md).

## Perimetro

Dopo v0.6a accettata, realizzare la gestione semplice di liste ordinate di brani con file JSON su GitHub. RF09, RF10, RF11 già approvati in 01_requirements.md. D13–D16: sola scrittura amministrativa di Daniele, consultazione conforme al perimetro di distribuzione approvato. Usare (collectionId, songId), secondo D19. Nessuna modifica ai CRD tramite playlist. [Issue #55](https://github.com/dannyb78/accordi/issues/55).

## M01 · AC02, prerequisito #5

Progettare scrittura autenticata per l'amministratore unico, con soluzione gratuita, semplice e compatibile con PWA statica. Verificare su documentazione ufficiale la fattibilità del token manuale limitato al repository e alla sessione, permessi necessari ed effettiva granularità (non presumere restrizione per singolo file), scadenza, revoca, CORS e rischi in una pagina pubblica. Nessuna credenziale nel codice, file, URL, log, storage persistente o service worker. Nessuna richiesta a Daniele di condividere segreti in chat. Considerare una procedura alternativa di salvataggio se il token non è adeguato; valutare eventuale GitHub App o intermediario gratuito senza attivarlo.

Definire il contratto di lettura/scrittura, validazione schema e percorso consentito, revisione SHA e trattamento conflitti, errori di rete o autorizzazione, separazione da cache della PWA, aggiornamento dati e comportamento offline. Nessuna scrittura anonima, nessun invio automatico in coda senza decisione. Verificare la distinzione tra disponibilità pubblica di un JSON e accesso in scrittura, e non usare dati personali o reali nelle prove. Considerare riuso per RF12 e RF15 senza anticiparne lo sviluppo. Prototipo locale con API simulata e dati sintetici solo se utile; niente scritture reali, token reali, configurazioni o nuovi servizi senza consenso. Presentare ad AC00 il confronto delle opzioni, raccomandazione motivata, rischi residui, test e decisioni da sottoporre a Daniele. #5 chiusa solo dopo accettazione del progetto.

## M02 · AC01

Dopo contratto #5 approvato, definire e validare formato JSON delle liste, identità permanente delle liste e riferimenti composti ordinati. Gestire titoli uguali, modifiche del brano e della raccolta, riferimenti non disponibili senza ripieghi su omonimi; conservare i riferimenti obsoleti finché l'amministratore non li modifica. Definire contratto comune AC03/AC02 e prove sintetiche indipendenti dall'archivio. I dettagli di schema, granularità dei file e gestione ripetizioni verranno definiti qui, non sono predecisi.

## M03 · AC03

Integrare catalogo liste e lettore: apertura lista, navigazione precedente/successivo secondo ordine senza ritorno all'elenco. Editor per Daniele: creazione, rinomina, modifica, eliminazione lista, inserimento/rimozione e riordino brani dal catalogo. Non modificare CRD. Gestire lista vuota e voci indisponibili, mantenere comandi lettore e stabilità del contesto di esecuzione. Applicare il contratto #5 per il salvataggio, con feedback sul risultato effettivo. Collaborare con AC02 se necessario.

## M04 · AC02 / AC00

Verificare salvataggio, conflitti, errori e aggiornamenti, coerenza cache/offline, assenza di credenziali persistenti, impostazioni di accesso e compatibilità in entrambe le build. Test sintetici a 360/768/1280 px e regressioni esistenti, collaudo pratico di Daniele; prima di una prova reale di scrittura ottenere specifica autorizzazione per credenziali, percorso e perimetro. Preservare D18 e ricostruzione sorgenti; nessuna distribuzione implicita. AC00 accetta #55 dopo verifiche e collaudo nel perimetro concordato.

## Fuori perimetro

RF12 sincronizzazione tonalità (v0.7), editor CRD (v0.8), multiutente, repository separati e accesso per raccolta (#41). Nessun cambiamento alle priorità. Nessun costo o attivazione di servizi. #46 resta in attesa di futura distribuzione autorizzata.


## M01 · Proposta AC02 per #5 · 22 dicembre 2026

Base 5391527. Ricognizione della documentazione ufficiale GitHub e del worker attuale. Nessuna credenziale creata, prova di scrittura reale, modifica applicativa, nuova configurazione o pubblicazione. Decisione da accettare con AC00 e Daniele prima di M02/M03.

### Opzioni e raccomandazione

| Opzione | Vantaggi | Limiti |
| --- | --- | --- |
| Esportazione JSON e commit manuale dalla UI GitHub autenticata | Nessun segreto nell'app; nessun servizio; reversibile | Passaggio manuale, non è ancora salvataggio diretto |
| Fine-grained PAT inserito manualmente per sessione | PWA statica, salvataggio diretto, nessun backend o dipendenza | Permesso Contents: read and write sull'intero repository selezionato, non sul singolo JSON; token esposto al codice della pagina per la sessione |
| GitHub App con autenticazione utente o intermediario | Possibilità di migliorare l'esperienza di autenticazione; intermediario può imporre allowlist server-side | Richiede registrazione/configurazione, protocollo di autenticazione, verifica CORS dei relativi endpoint, gestione token o servizio; non introdurre ora |

Raccomandazione: se Daniele accetta consapevolmente il rischio residuo, usare fine-grained PAT limitato a dannyb78/accordi, con scadenza breve, solo Contents: read and write e Metadata read richiesto da GitHub; nessun permesso Workflows, nessun token classic, nessun token di terzi o personale condiviso. La verifica del percorso nell'app limita il suo comportamento, NON i poteri effettivi del token. Revocare il token in GitHub quando non serve più; logout locale dimentica il segreto ma non lo revoca. Collaboratori con scrittura sul repository potrebbero comunque modificare dati da GitHub: l'app non rappresenta una barriera indipendente. Se il rischio non è accettabile, usare l'esportazione e commit manuale, lasciando la scrittura diretta sospesa. Nessuna richiesta di consegnare credenziali in chat.

Fonti ufficiali consultate:
- [Gestione fine-grained PAT](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens)
- [Repository Contents API](https://docs.github.com/en/rest/repos/contents): PUT con contenuto base64, SHA del blob per aggiornamento e permesso Contents write; conflitti 409; no scritture parallele.
- [CORS REST API](https://docs.github.com/en/rest/using-the-rest-api/using-cors-and-jsonp-to-make-cross-origin-requests): richieste browser cross-origin con Authorization supportate. Test reale browser/PAT resta da fare previo consenso.
- [Revoca e scadenza](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/token-expiration-and-revocation)
- [GitHub App user authorization](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app): valutazione futura, non assumere fattibilità del flusso OAuth/device nel browser statico.

### Contratto di persistenza da consegnare ad AC01

Proposta semplice: unico file versionato playlists.json su main, con versione dello schema e tutte le liste. Creazioni, rinomine ed eliminazioni di singole liste diventano sostituzioni atomiche del documento; nessuna DELETE del file. AC01 decide e documenta schema definitivo, path, vincoli e ripetizioni in M02. Requisiti: UUID lista permanente, titolo visualizzato come testo, elenco ordinato di coppie (collectionId, songId), con riferimenti non disponibili mantenuti e segnalati. Mai dedurre l'identità dal titolo o sostituire un riferimento obsoleto con omonimo. Convalidare struttura e versione, unicità degli ID, tipi e dimensione ragionevole; schema inatteso non va sovrascritto. Nessun campo di credenziali, preferenze private o contenuto CRD.

- Lettura pubblica: build con snapshot validato dello stesso commit catalogo/playlist per uso offline. Se previsto il refresh online della lista, GET pubblico esplicito, schema validato e riferimenti risolti esclusivamente nel catalogo installato; evidenziare eventuali assenti, non scaricare CRD da altre raccolte. Conservare snapshot di build come fallback offline. Il salvataggio riuscito aggiorna i dati in memoria nella sessione; la futura estensione del trigger di pubblicazione ai dati playlist richiede definizione del perimetro e consenso separato. Non modificare la Preview v0.6a fissata o D18 in M01.
- Gestione amministrativa: editor disponibile solo dopo scelta esplicita, token inserito in input password e conservato in memoria di pagina/closure, mai in localStorage, sessionStorage, IndexedDB, Cache Storage, service worker, DOM persistente, log, URL o esportazioni. Svuotare l'input immediatamente; annullamento/chiusura/ricarica e logout azzerano il riferimento al token, nessuna persistenza o refresh automatico. Usare HTTPS, niente script terzi/HTML non fidato; eventuale HTML autonomo su file:// resta consultabile e può esportare manualmente ma non riceve token. Scritture remote solo dalla build HTTPS autorizzata.
- Adapter GitHub: host fisso api.github.com, repo dannyb78/accordi e path allowlist costante, branch main fisso; URL e metodo non derivati da input. GET del file con token e ref=main, Authorization Bearer, cache no-store, credentials omit, redirect error. Salvataggio solo dopo conferma esplicita, validazione schema e confronto SHA letto all'inizio dell'editing; PUT dello stesso path con branch main, contenuto UTF-8/base64, messaggio neutro e SHA originale. Il CAS del blob evita sovrascrittura di una versione concorrente dello stesso file; per il primo avvio, file vuoto iniziale da integrare via PR con AC01, nessuna creazione implicita su 404. Non implementare modifiche CRD o altri path.
- Gestione errori: 401 token scaduto/invalido, 403/404 autorizzazione o risorsa non disponibile (non presumere file assente), 409 conflitto, 422 dati/validazione/concorrenza da verificare, 429/403 rate limit rispettando attesa. Su conflitto rileggere, confrontare con bozza e richiedere nuova decisione; mai replay con nuovo SHA senza conferma. Su perdita risposta dopo PUT, esito indeterminato: nuova lettura e confronto dati prima di eventuale retry esplicito. Non loggare intestazioni, payload o risposta contenente dati sensibili. Nessuna coda di invio, nessuna scrittura offline; bozza in memoria non salvata segnalata all'utente, possibilità di esportare solo JSON validato senza token.
- Cache: web/sw.js attuale intercetta soltanto GET per URL presenti nell'elenco integrità; api.github.com non appartiene all'elenco. Verifica test in M04 che richieste autenticate e risposte API non entrino né nella cache PWA né nei sorgenti, e che logout/ripristino offline non riaprano sessione amministrativa. Il worker non svolge operazioni di scrittura. Conservare rollback, indipendenza D18 e policy cache per release.

### Criteri di accettazione M01/M04

M01: AC00 valida il contratto; Daniele ha scelto PAT con rischio repository-wide accettato (vedi decisione sotto); niente credenziali o scritture reali in M01. M02 può definire schema/fixture senza dipendenze da API reali. M03 e M04 usano API simulate per:
1. GET valido/malformato/404 e lista vuota; gestione omonimi e ID obsoleti; riapertura offline con catalogo/snapshot coerenti.
2. PUT riuscito con SHA di base, Unicode, commit corretto e aggiornamento della vista; nessun altro path/metodo inviato anche con input ostile.
3. Due editor con stesso SHA, il secondo è respinto; bozza non sovrascritta, conflitto evidente, nessun retry non autorizzato.
4. 401/403/404/409/422/429, rete assente, perdita risposta dopo effettivo commit; verifica esito e retry solo manuale.
5. Token assente in storage, cache, ZIP, build, URL, log e messaggi; logout, refresh e chiusura richiedono nuova autenticazione; niente token in modalità offline/file.
6. Regressione D18, integrità worker, lettore, navigazione liste, aggiornamento e rollback; prova reale solo con autorizzazione distinta per creazione credenziale, esatto JSON e distribuzione approvata. Verificare che GitHub CORS e permessi effettivi funzionino nella PWA autorizzata.

Esito M01: progettazione documentata, non implementato né collaudato codice. AC00 deve accettare #5 e consolidare la scelta prima di M02/M03. RF12 e RF15 potranno riusare l'adapter dopo decisioni specifiche, senza anticiparli.


### Scelta di Daniele e integrazioni M01 · 22 dicembre 2026

Daniele approva la soluzione fine-grained PAT con permessi limitati al repository e accetta il rischio residuo in fase di test. Richiede una durata di 8 ore per lavorare senza interruzioni inutili. Distinguere durata della sessione amministrativa (massimo 8 ore dall'immissione, controllo anche prima di ogni richiesta e al ritorno in foreground, logout anticipato possibile; refresh/chiusura dimenticano il token) da scadenza del PAT stabilita da GitHub: la documentazione PAT parla di data di scadenza, non garantisce selezione oraria; scegliere la scadenza effettiva più breve compatibile con il test e revocare manualmente a fine prova. Non confondere con gli user access token GitHub App che scadono dopo otto ore ([documentazione](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/refreshing-user-access-tokens)). Niente estensione della persistenza del segreto o introduzione di GitHub App ora. Creare PAT direttamente in GitHub quando l'editor sarà pronto per il test autorizzato; mai in chat.

AC03 M03: aggiungere una voce Impostazioni dal catalogo, accessibile senza login; sezione Amministrazione con campo token mascherato, attivazione, indicazione sessione e tempo residuo, disattivazione/logout, feedback errori senza mostrare il segreto. Predisporre la struttura per future impostazioni/tasti funzione, senza introdurre altre funzioni non approvate. Nessuna esposizione di credenziali in schermata del brano. Consultazione e lettura senza login, controlli non invasivi.

Mantenere e verificare la multiraccolta D19: una sola raccolta in configurazione significa selettore nascosto per progetto. La Preview corrente ammette esplicitamente solo la raccolta pubblica di prova; non estendere automaticamente tale perimetro di distribuzione. Su fixture con almeno due raccolte, verificare selettore, riferimenti (collectionId, songId), lista con brani provenienti da raccolte diverse, omonimi e ID obsoleti; non rimuovere questa funzionalità con v0.6b.

Richieste ulteriori di Daniele a priorità molto bassa, separate e non bloccanti: #65 rimuovere intestazione CHORDS VIEWER dal solo lettore (AC03); #64 rilevare aggiornamento PWA anche senza refresh esplicito, in foreground/ritorno in primo piano e senza interrompere esecuzione (AC02). Nessuna nuova pubblicazione implicita. AC00 deve consolidare la scelta e accettare M01.

## Accettazione AC00 e mandato M02

PR #63 integrata; M01 accettata con D21, sulla base della progettazione documentale e della scelta di Daniele. Nessuna scrittura o credenziale reale collaudata. AC01 definisce schema definitivo del documento JSON unico, path, versione, UUID lista, voci ordinate (collectionId, songId), ripetizioni, limiti e validazione condivisa, fixture e compatibilità snapshot offline. Gestire titoli uguali e riferimenti indisponibili senza cancellazione silenziosa o ricerca di ripiego. Predisporre file iniziale vuoto se coerente con il contratto, tramite PR; nessun dato musicale reale/privato nel file. Test di validazione, round trip UTF-8, aggiunta/rinomina/riordino/rimozione e collisioni multiraccolta; documentare contratto AC03/AC02, SHA e conflitti, per mantenere separata lettura/scrittura. Nessun token, chiamata API reale, nuova UI, modifica CRD/registri, workflow o deploy. #55 aperta fino a M02–M04 e accettazione finale. #46 chiusa in Preview; restano regressioni Android per future release.

## M02 · Contratto dati v1 · AC01

Un solo [playlists.json](../playlists.json) su main di dannyb78/accordi, inizializzato tramite PR con `{"version":1,"playlists":[]}`. È pubblico. Usare esclusivamente dati autorizzati alla pubblicazione. [Schema JSON](../playlists.schema.json) e [modulo TypeScript](../playlists.ts). Esempio sintetico di lista mista con ripetizione

```json
{
  "version": 1,
  "playlists": [{
    "id": "78198c39-fcf9-4566-ae4c-9a68d44a003e",
    "title": "Prova",
    "songs": [
      {"collectionId":"gruppo-a","songId":"uno"},
      {"collectionId":"gruppo-b","songId":"uno"},
      {"collectionId":"gruppo-a","songId":"uno"}
    ]
  }]
}
```

- Entrambi gli array sono ordinati e ammettono zero elementi. Creare con createPlaylist(title), che assegna una volta un UUID casuale in minuscolo. Conservare id durante modifica, rinomina e riordino. Per una nuova lista generare sempre un nuovo UUID. Eliminare una lista rimuove solo il suo elemento dal documento.
- Titoli omonimi ammessi, da presentare come testo distinguendo le liste per ID. Titolo non vuoto di massimo 200 caratteri Unicode. Chiavi SongRef opache, non vuote, senza spazi, massimo 128 caratteri per compatibilità con ID sintetici. Usare le chiavi esatte delle raccolte installate. Nessun campo aggiuntivo.
- readPlaylists(text) e serializePlaylists(document) controllano struttura e versione. Il modulo impone anche UUID lista univoci e massimo 512 KiB UTF-8 per documento in ingresso e uscita. Questi limiti tecnici contengono le dimensioni della singola scrittura. Nessun taglio silenzioso. Dati non validi o versioni future bloccano la modifica. Non sostituire un errore con un elenco vuoto.
- RF12 e RF23 (#67) potranno usare la stessa coppia SongRef in dati privati separati. Nessuna preferenza, contenuto CRD o credenziale nel documento.

### AC03 · Lettura e navigazione

```ts
const data = readPlaylists(snapshotText)
const list = data.playlists.find(item => item.id === playlistId)
if (list) {
  const rows = playlistRows(list, ref => resolveSong(installedCollections, ref))
  // Ogni riga mantiene index, ref e resolved ({ song, raw } oppure undefined).
}
```

Passare tutte e sole le raccolte installate, anche quando il selettore è nascosto. Usare id lista e indice di occorrenza per precedente/successivo, riordino e rimozione. Distinguere le ripetizioni. Segnalare le posizioni indisponibili e consentire di proseguire senza cercare omonimi. Conservare i riferimenti durante gli altri interventi. Salvare soltanto la bozza PlaylistDocument, mai le righe risolte. Ogni apertura rilegge titolo e testo dal catalogo installato.

### AC02 · Snapshot e revisione

Per la futura build autorizzata validare e incorporare uno snapshot dello stesso commit del catalogo. M02 lascia invariate le build. Offline usare lo snapshot senza API, senza SHA di scrittura né coda. Eventuali letture online valide possono aggiornare la sessione. In caso di errore segnalare l’uso della copia disponibile. Nessun aggiornamento implicito della Preview o della demo D18.

Per la futura sessione amministrativa HTTPS applicare D21 e M01. Il modulo non effettua richieste. Usare playlistTarget per destinazione fissa. Dopo GET riuscito decodificare base64 in UTF-8 rigoroso e passare testo e SHA del blob (40 cifre esadecimali minuscole, distinto dal commit) a readPlaylistRevision. Conservare revisione e originale, modificare una copia. Su 404 o documento invalido fermarsi.

Solo dopo conferma esplicita, rileggere e validare la revisione corrente. preparePlaylistUpdate(bozza, shaIniziale, shaCorrente) rifiuta discrepanze e prepara il corpo PUT con branch, messaggio, contenuto UTF-8/base64 e SHA iniziale. Il server deve ancora verificare lo SHA per eventuali modifiche successive alla rilettura. Serializzare le operazioni. Dopo successo confermato aggiornare la sessione e usare il nuovo SHA del file. Su conflitto conservare la bozza e richiedere confronto e nuova decisione. Se si perde la risposta, rileggere prima di qualsiasi nuovo tentativo esplicito. Restano valide le regole M01 su autorizzazione, errori, cache e logout.

### Verifica M02

Con Node 24, npm run test:playlists esegue controllo TypeScript e quattro gruppi di test sintetici senza leggere il repertorio o le liste degli utenti. Copre modifiche, omonimi, ripetizioni, snapshot senza rete, collisioni fra raccolte, indisponibilità, validazione, Unicode e due editor simulati. I test dati sono inclusi anche in npm test. Restano M03 e M04 per UI, trasporto, cache PWA e collaudo. Nessun test remoto o rilascio.

## Accettazione AC00 e mandato M03 · 22 dicembre 2026

M02 accettata (PR #71, e4eb2b4). Confermati documento unico pubblico v1 inizialmente vuoto, UUID lista, occorrenze ordinate per indice e riferimento composto, limite 512 KiB, conservazione riferimenti obsoleti, revisione SHA separata. AC00 ha verificato il diff e rieseguito i quattro gruppi di test Node 24 su copia dei moduli ottenuta da GitHub, tutti superati. Acquisiti esiti TypeScript e schema da AC01; non ripetute regressioni complete. Nessuna modifica applicativa al lettore, CRD, registro, D18, Preview o workflow in M02.

### Mandato AC03

- Integrare consultazione senza login, elenco e apertura liste, sequenza precedente/successivo per ID lista e indice di occorrenza. Gestire zero liste, liste vuote, titoli uguali, ripetizioni, posizioni indisponibili senza eliminazione o fallback su omonimi; conservare filtro/posizione del catalogo, History API, Wake Lock, autoscroll, trasposizione e comportamento previsto al cambio brano. Nessuna preferenza RF12/RF23 in questo documento.
- Editor amministrativo: crea, rinomina, modifica, elimina lista con conferma, seleziona da cataloghi installati e inserisce, riordina/rimuove occorrenze; mantenere identità e ordine. Usare playlists.ts, playList target fisso (playlistTarget), validazione, copia originale e bozza separata. Stati di modifica, salvataggio, successo reale o errore; avviso in uscita con bozza non salvata. Consultazione e comandi di lettura non richiedono credenziali.
- Menu Impostazioni dal catalogo con sezione Amministrazione secondo D21: token mascherato, durata massima di sessione 8 ore, scadenza verificata prima delle richieste e al ritorno in foreground, logout, nessuna persistenza. Non accettare token nell'HTML file://. Trasporto isolato verso api.github.com, path e branch fissi, GET rigoroso, PUT soltanto esplicito con SHA originale, richiesta serializzata; errori/conflitti/perdita risposta come M01. Prove esclusivamente con API simulata e token fittizi, nessuna scrittura reale. Validare il contenuto remoto prima di usarlo; non sostituire dati malformati con vuoto. No retry o invio in coda automatico.
- Integrare snapshot validato nella build locale, stesso commit del catalogo; predisporre build web sintetica separata per test M03/M04. Mantenere singola raccolta senza selettore e multiraccolta mista con collisioni, anche offline. Preservare HTML autonomo consultabile/esportazione JSON senza token, pipeline demo D18 e relativo perimetro di due esercizi; non includere playlist reali o fixture nei pacchetti pubblicabili. Se occorre adeguare il pacchetto sorgenti/test di ricostruzione alle nuove importazioni, farlo in modo coerente senza modificare workflow o pubblicazioni. Non aggiornare revisione fissata Preview dd49f32. M04 verifica completa cache e aggiornamenti; accordi add/sus #61 già integrati in main, da verificare online solo alla prossima distribuzione autorizzata.
- Test UI e API simulate a 360/768/1280 px, regressione locale/web/multiraccolta, prove navigazione e modifiche, token temporaneo, scadenza, logout, errori e conflitti, consultazione offline e fallback validato. Consegnare build locale di collaudo sintetica e resoconto con eventuali limiti ad AC00 e AC02. Nessun segreto reale, deploy, modifica CRD/UUID, workflow o nuova dipendenza non necessaria. #55 aperta fino a M04 e accettazione finale. #64/#65 e RF12/RF23 restano separati e non bloccanti.

## M03 · AC03 · Interfaccia e passaggio a M04

Base 1488660, implementazione 607a062, Issue #55 aperta. Dal catalogo scegliere Playlist, poi lista e brano. Il lettore sostituisce la posizione corrente in cronologia quando si usa Precedente o Successivo. Indietro riapre la lista, Avanti verifica che la coppia attesa occupi ancora la stessa posizione. I comandi saltano le voci indisponibili senza rimuoverle. Restano distinti UUID della lista, indice e coppia raccolta/brano. Il catalogo conserva filtro, raccolta e posizione. Il cambio di brano ferma lo scorrimento e ripristina la tonalità. La preferenza Wake Lock resta di sessione.

### Collaudo locale

Con Node 24, dopo npm ci e npm test, impostare CHROMIUM ed eseguire `node playlist-ui.test.mjs`. Il comando rigenera la fixture in dist/multi. L'HTML di prova è dist/multi/dist/ChordsViewer.html. La PWA di test è dist/multi/dist-web e usa un'origine HTTPS fittizia intercettata da Playwright per l'amministrazione. La verifica del worker usa loopback e ricarica offline. Queste fixture sono escluse dalla distribuzione.

1. Aprire il file nel browser. In «Tra mare e montagna» verificare il passaggio da 1 a 3 a 4 e ritorno. Il secondo riferimento è obsoleto. Prima luce cambia testo fra Mare e Montagna. La quarta posizione ripete la prima.
2. Verificare le due Prove omonime vuote. In Impostazioni scegliere Simula accesso. Non occorre alcun token. Creare una lista, aggiungere brani anche ripetuti, spostarli, rinominare e salvare. Provare Scarta, eliminazione con conferma e Logout.
3. Tornare al catalogo con una bozza e riprenderla da Playlist. Per conservarla prima di ricaricare usare Esporta bozza. Solo il JSON convalidato viene esportato. La ricarica riparte dallo snapshot.

La build HTML ordinaria incorpora playlists.json validato insieme al catalogo locale ed è consultabile ed esportabile senza credenziali. Il simulatore è abilitato solo nella copia di prova. La pipeline web standard conserva la demo D18 senza dati playlist. Nessun aggiornamento della revisione Preview o dei trigger. Per una futura build autorizzata servono lo snapshot validato della revisione dati (PLAYLIST_SNAPSHOT) e abilitazione esplicita di PLAYLIST_ADMIN su HTTPS. Non distribuire la build di test.

### Amministrazione e limiti

Il trasporto verifica con GET fisso /user che il login coincida con il proprietario del repository. La lettura di un file pubblico da sola sarebbe insufficiente. La verifica dei diritti effettivi di scrittura avviene al PUT. Il token è in memoria per massimo otto ore dall'ingresso. Logout, uscita dalla pagina, offline e 401 chiudono la sessione remota. Il ritorno in primo piano e ogni richiesta ricontrollano la scadenza. Nessun token nel file locale. Nessuna revoca automatica del PAT.

La GET autenticata legge solo playlists.json su main. La sessione conserva documento convalidato e SHA del blob. L'editor modifica una copia. Salva richiede conferma, rilegge e confronta la revisione, poi usa preparePlaylistUpdate con SHA iniziale. Il PUT richiede conferma di percorso, SHA del file e commit. In caso di risposta incerta si controlla il contenuto remoto, senza ripetere il PUT. In caso di conflitto usare Confronta, esportare la bozza, scartarla e riapplicare manualmente le modifiche alla versione aggiornata. Non esiste unione automatica. Se la sessione scade, la bozza resta nella pagina e può essere ripresa dopo nuovo accesso.

La consultazione pubblica parte dallo snapshot. Accesso amministrativo, confronto e salvataggio aggiornano solo la pagina corrente. Una ricarica offline torna ai dati incorporati. Nessuna coda. La propagazione a tutti i lettori richiede una futura build autorizzata.

### Esiti e verifiche AC02

- npm test, npm run test:web, node multi-web.test.mjs e node playlist-ui.test.mjs superati a 360, 768 e 1280 px in Chromium. Verificati anche snapshot vuoto, 168 aperture per larghezza, campione, add/sus, navigazione web, multiraccolta, aggiornamento e rollback. Wake Lock simulato attivo, richieste native rifiutate nell'ambiente headless.
- API simulate con token fittizio, account estraneo, documento malformato, errori 401/403/404/409/422/429, perdita risposta dopo scrittura simulata, conflitto SHA, scadenza simulata, logout, ricarica. Sessione API simulata con worker escluso e test PWA offline separato.
- Pacchetto locale della demo verificato e ricostruito dallo ZIP con risorse identiche. Verificati separatamente Preview dd49f32 e D18 8ca66a1 in locale, incluse cache indipendenti e rollback. Nessun confronto con il sito live o deploy.
- M04 deve verificare insieme trasporto simulato e worker attivo, isolamento di credenziali e cache, concorrenza fra client, aggiornamento snapshot e ritorno offline, permessi e CORS nel perimetro consentito. Prove reali con PAT o scrittura e pubblicazione richiedono autorizzazioni distinte. Restano collaudo fisico di Daniele e accettazione AC00. Nessuna chiusura di #55.

### M03.1 · Correzione del primo collaudo

Riprodotto il mancato salvataggio con il file M03 in un iframe senza allow-modals. Il browser ignorava window.confirm e lasciava la bozza invariata. Ora nella simulazione locale Salva aggiorna direttamente la copia in memoria. Nell'editor remoto la conferma esplicita avviene in una finestra interna, come per Scarta ed Elimina. Confronta compare dopo un errore di salvataggio remoto o una variazione della revisione. Resta esclusa la scrittura automatica.

Prova aggiunta in playlist-ui.test.mjs con iframe senza finestre native, creazione di quattro posizioni, salvataggio, selezione della lista e apertura della prima posizione. Superate le prove HTML, API simulate e PWA offline alle tre larghezze. Verificata anche la barra in lettura, incluso ingresso e ritorno dalla modalità Fullscreen API in Chromium. Ripetere il collaudo pratico usando il nuovo file. Nessuna pubblicazione. M04 e accettazione AC00 restano da svolgere.

## Accettazione AC00 e mandato M04

M03 accettata nel perimetro di interfaccia e salvataggio simulato (PR #73, #74, #78; merge 2d257fa). Verificati merge, diff, codice trasporto/sessione, controlli delle prove e commenti #55. Daniele conferma collaudo pratico positivo di menu e editor per creazione, modifica, eliminazione; la rifinitura M03.2 è verificata dai test automatici riportati da AC03. AC00 non ripete integralmente Chromium. Non risulta una prova con credenziale reale. Nessuna modifica a CRD, registri o workflow; Preview fissata a dd49f32, D18 invariata.

### Mandato AC02 · M04

- Integrare in una fixture PWA HTTPS locale isolata snapshot sintetici, amministrazione esplicitamente abilitata e API simulate con worker attivo e controllante. Verificare assenza di richieste reali a GitHub e differenza tra test di API simulate, CORS/permessi effettivi e collaudo fisico; nessuna credenziale reale ora.
- Verificare GET /user e GET file, identità del proprietario, path/repo/branch fissi, PUT esclusivamente dopo conferma esplicita, UTF-8 e schema, SHA/CAS, richiesta serializzata, due client concorrenti, errori 401/403/404/409/422/429, offline, timeout, perdita risposta prima/dopo commit e riconciliazione senza retry automatico. Bozza mantenuta su errore o conflitto, esito confermato solo con riscontro valido. Verificare logout/scadenza durante richieste e ritorno in foreground, sessione massimo 8h distinta dalla scadenza PAT, refresh/chiusura/offline, nessuna scrittura o coda in background.
- Verificare richieste autenticate e risposte escluse da Cache Storage, storage persistenti, ZIP, sorgenti, log, URL e DOM dopo inserimento; token fittizio come sentinella. Worker non deve mediare la scrittura né fornire API stantie. Proteggere anche bozze, errori e importazioni come testo. Valutare esplicitamente limiti del PAT repository-wide e revoca; nessun ampliamento permessi.
- Verificare ciclo snapshot A/B/A su dati sintetici con catalogo dello stesso commit: modifica liste, aggiunta/rimozione e riordino, riferimenti obsoleti e collisioni, due finestre, aggiornamento interrotto/corrotto, avvio offline, rollback con revisione nuova, cache estranee e conservazione lettura. Il salvataggio remoto confermato aggiorna la sessione corrente ma non l'HTML/cache già distribuiti. Definire come rendere le playlist salvate disponibili a tutti i lettori e offline alla revisione successiva. Proporre procedura di build/deploy e, se utile, trigger playlists.json separato, con verifiche di concorrenza con registrazione UUID, perimetro dati e rollback; non attivare o modificare workflow senza specifico consenso. Non promettere propagazione istantanea.
- Ripetere regressioni locale, web, multiraccolta e playlist UI a 360/768/1280 px, controllare pacchetto sorgenti e ricostruzione, esclusione delle fixture e dei dati non autorizzati; D18 con i soli due esercizi, Preview attuale invariata, correzione #61 presente per prossima build. Verificare se #65 è già soddisfatta dalla UI (non anticipare altri affinamenti). #64, #75, #76, #77, RF12/RF23 restano in coda, non bloccanti.
- Preparare per AC00 piano minimo di collaudo reale (Daniele crea personalmente PAT limitato a repository e permessi approvati, scadenza breve, nessun segreto in chat; prova esplicita su playlist di test autorizzata, verifica commit/revisione, secondo dispositivo/offline, revoca e ripristino tramite gestione dati autorizzata) e proposta di revisione applicativa/automatismo. Separare le autorizzazioni per credenziale e scrittura reale, nuovo deploy e modifica workflow. Nessuna azione reale prima del consenso. Aggiornare documentazione e #55, presentare esiti e criticità per AC00. #55 resta aperta fino ad accettazione complessiva.

## M04 · AC02 · Verifica tecnica e preparazione Preview

Base c5bc871; Node 24.24.0, Chromium headless 158.0.8127.0. Nel sistema il launcher Chromium non aveva il binario; usato Chromium di laboratorio installato in directory temporanea, nessuna dipendenza aggiunta al progetto. Nessuna credenziale vera o richiesta GitHub di scrittura. Nessun aggiornamento del workflow, deploy, CRD o UUID.

### Esiti

- `npm test`: 10 gruppi dati, 168 sorgenti a ciascuna delle tre larghezze (504 aperture), lettore, multiraccolta, RF13 e prove Wake Lock simulate. Wake Lock nativo rifiutato in headless come in precedenza. `npm run test:web`, `node multi-web.test.mjs`, `node playlist-ui.test.mjs`: superati a 360/768/1280, compresi iframe, errori 401/403/404/409/422/429, validazione, conflitto, perdita risposta, bozza, logout e reload nelle prove API separate; worker, aggiornamenti interrotti o corrotti, avvio offline e rollback nelle prove web.
- `CHROMIUM=/percorso/chromium node playlist-pwa.test.mjs`: nuova fixture indipendente in directory temporanea; OpenSSL genera un certificato locale effimero, Chromium ammette esclusivamente la sua impronta SPKI. API simulate con route Playwright, pagina HTTPS su loopback con worker reale attivo e controllante. Token casuale fittizio, nessuna API reale. Alle tre larghezze: identità errata respinta, login proprietario, due editor con SHA iniziale uguale, perdita risposta dopo commit riconciliata con GET, secondo editor bloccato senza PUT, perdita prima del commit con bozza intatta, scadenza e Logout durante PUT già ricevuto con bozza conservata, senza retry né letture autenticate successive. Reload dimentica token e riparte dallo snapshot. Verifiche su DOM, history, local/session storage, IndexedDB, console, artefatti fixture e Cache Storage: token assente, nessuna richiesta API eseguita dal worker, cache contiene soltanto i sette asset attesi con SHA-256 corretti.
- Snapshot A/B/A su due raccolte con stesso UUID/titolo, lista ordinata con occorrenza ripetuta, contenuti distinti. Durante l'attesa B la lettura trasposta di A resta intatta; B e rollback A verificati offline dopo chiusura dei client e attivazione, cache pulite. Il rollback usa revisione nuova. Il caso obsoleto e salto della posizione non risolta è coperto da playlist-ui.test.mjs. Verificato #65: nessuna .brand visibile in lettura alle tre larghezze; titolo, barra, strumenti e navigazione funzionanti. Chiusura formale ad AC00.
- Correzione minima: durante GET/PUT, Impostazioni consente Logout. Il server può avere già ricevuto il PUT; interrompere la richiesta non garantisce annullamento del commit. La bozza resta fino a verifica/confronto. Nessun invio automatico.
- CORS reale, autorizzazioni GitHub/PAT, durata reale del token, comportamento Android e gestione del timeout di 20 secondi non sono dimostrati dal mock. Nessun token è stato creato. La simulazione di perdita risposta usa interruzione controllata, non attesa integrale del timeout.

### Build candidata: solo locale

`node build-preview.mjs PERCORSO_DATI SHA_COMPLETO --playlists` abilita esplicitamente PLAYLIST_ADMIN e snapshot validato da playlists.json della medesima radice dati. Non ammette raccolte diverse dalla singola raccolta D20, né fallback su dati mancanti o non validi. L'opzione non è attivata dal workflow attuale, la copia dd49f32 senza flag resta compatibile. Le fixture M04 non sono distribuite. Preparare il sito combinato con `python3 prepare-preview.py PERCORSO_DEMO PERCORSO_APP DESTINAZIONE SHA_COMPLETO --playlists`; il flag va usato in entrambi i comandi e viene riportato in BUILD.txt. Ricostruire usando i sorgenti ZIP, npm ci, stessa revisione dati e CHORDS_RELEASE. Il pacchetto della Preview contiene codice e riferimento ai dati pubblici; non token. Il pin della demo resta 8ca66a1 e la correzione add/sus #61 è già nel codice candidato; collaudo Dadd9 online dopo autorizzazione.

### Proposta di distribuzione e aggiornamento — non attivata

1. Dopo accettazione M04 e consenso specifico, AC00 fissa lo SHA applicativo v0.6b accettato (non main mobile), gli script compatibili e il perimetro pubblico D20. Conservare demo 8ca66a1 byte per byte, verificare gli asset online e ZIP per membri come oggi. Primo deploy manuale da dati completi; compare catalogo, JSON validato, prove PWA e pacchetto sorgenti prima dell'upload.
2. Solo dopo consenso al trigger, aggiungere playlists.json ai path già sorvegliati su main del workflow Preview. Riutilizzare gruppo pages e register attuale: legge HEAD corrente, non modifica UUID per soli cambi lista, accoda solo UUID mancanti se insieme ai CRD, push senza force, passa SHA effettivo a build. Il build read-only legge catalogo e playlist dallo stesso commit; fallimento blocca deploy. Nessun nuovo permesso. I commit del PAT sono normali commit GitHub, non il GITHUB_TOKEN di Actions che evita il ciclo di push del registro. Verificare su un commit reale che si avvii un solo run. La versione installata non è aggiornata istantaneamente; serve fine build, avviso e riapertura di tutte le finestre. Durante la lettura non forzare reload. #64 separata.
3. Per rollback sospendere le modifiche, attendere run concorrenti e scegliere la coppia app/dati approvata. Uno SHA dati v0.6a senza playlists.json richiede la pipeline precedente (app dd49f32 senza flag), non un fallback a playlist vuote. Per un rollback della v0.6b scegliere SHA dati con snapshot coerente, CHORDS_RELEASE nuovo, nessuna scrittura del registro storico. Rollback della pubblicazione non annulla un commit di playlists.json in main: il ripristino dati è separato e va effettuato con confronto SHA e autorizzazione. Il successivo push può ripubblicare main.
4. Approvazioni separate: a) aggiornamento codice/app fissato e primo deploy v0.6b; b) estensione trigger alle playlist; c) creazione PAT e scrittura reale di una playlist di prova. Fino a tali consensi Preview pubblicata e trigger restano invariati. Nessun nuovo costo.

### Collaudo reale Daniele (dopo consenso e build autorizzata)

- In GitHub Settings → Developer settings → Personal access tokens → Fine-grained tokens, Generate new token. Nome riconoscibile (es. Chords Viewer collaudo), owner dannyb78, Only select repositories → accordi; Contents Read and write, Metadata Read (automatico); nessun Workflows, nessun altro permesso. Scadenza effettiva più breve disponibile compatibile con prova; durata sessione app 8 ore, distinta dalla scadenza PAT. Non incollare il token in chat, commit, note o log; non creare prima del collaudo.
- Aprire /accordi/preview/ su HTTPS dopo il deploy v0.6b. Impostazioni, incollare PAT nel campo mascherato, Accedi; verificare sessione attiva e contatore. Playlist → Nuova playlist con nome sintetico non riservato, selezionare due brani autorizzati, riordinare, Salva e confermare. Verificare feedback Salvataggio confermato. In GitHub controllare commit Aggiorna playlist, unico file playlists.json, ID brani invariati. In caso di esito incerto confrontare prima di riprovare; nessun retry automatico.
- Se il trigger non è ancora autorizzato occorre deploy manuale della revisione dati provata, previa autorizzazione. Quando l'aggiornamento è disponibile chiudere/riaprire la PWA sul secondo dispositivo; aprire la lista senza login, verificare ordine, Dadd9 e passaggio tra brani. Passare offline e riaprire, verificare lista e lettore. Verificare anche logout/refresh sul primo dispositivo; la nuova sessione richiede token. Dopo prova revocare il PAT nella pagina GitHub (il logout non revoca), eliminare eventuale playlist sintetica solo con salvataggio autorizzato, verificare commit e nuova distribuzione. Per ripristino scegliere SHA noto come sopra. Non inviare dati riservati: repository e cache di prova sono pubblici.
- Riferire esiti ad AC00, senza condividere segreti. Issue #55 resta aperta fino ad accettazione finale; #64/#75/#76/#77 e RF12/RF23 restano distinti.

Verifiche pacchetti M04: preparato D18 a 8ca66a1 da sorgenti ChordSheetJS fissati (prepare-release.py e verify-demo.py: 10 file). Ricostruiti dallo ZIP tutti gli otto asset D18 e tutti gli otto asset della Preview candidata con --playlists, identici byte per byte. Suite preview.test.mjs sul sito combinato candidato: 168 aperture offline a 360/768/1280, worker/cache separati da D18 (504 aperture). Ricostruita inoltre la Preview con app dd49f32 e script aggiornati senza flag (compatibilità workflow attuale). Il pacchetto candidato resta esclusivamente locale; nessuna verifica via deploy o pubblicazione. Warning dimensione JS circa 528 kB minificati, nessun errore.

## Accettazione AC00 · 23 dicembre 2026

M04 e v0.6b accettate. PR #80 (026f1e0) e #81 (8f0d041) integrate. Verificati run 51191863405 e 51195600562, tutti i job register/build/deploy success; diff 8f0d041→54c299b limitato a playlists.json. Daniele conferma PAT e salvataggio reale, propagazione al tablet, offline, add/sus, logout e revoca. D18 riprodotta dal pin, workflow senza ampliamento dei permessi, CRD e UUID invariati nel collaudo. Acquisiti esiti simulati AC02 senza ripeterli integralmente; durata effettiva 8h non attesa, timeout integrale e rollback reale non eseguiti. #65 soddisfatta (intestazione solo catalogo), #55 chiusa; #64/#75/#76/#77 non bloccanti. Preferenze RF12/RF23 separate e non pubbliche, prossimo mandato in 18_preferenze.md. Nessun ulteriore deploy da AC00.
