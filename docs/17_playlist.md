# v0.6b · Playlist (RF09–RF11)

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
