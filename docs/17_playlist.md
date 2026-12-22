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
