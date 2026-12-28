# M08–M09 · Demo HTTPS

> **I07 (28 dicembre 2026):** le istruzioni e le evidenze relative a HTML autonomo, Demo/Preview sono storiche. Per i comandi operativi e le prove correnti vale [I07](22_dismissione_legacy.md#html-autonomo) e il [README](../README.md).

Autorizzata la prima distribuzione su Pages dei due esercizi sintetici. Nessun caricamento dell’HTML autonomo, del catalogo reale o del repository completo.

1. In Settings → Pages → Build and deployment selezionare GitHub Actions. Non selezionare la radice di main come sorgente statica.
2. In Actions → Demo HTTPS avviare Run workflow su main dopo aver verificato la revisione. Nessun avvio su push o PR. Il workflow fissa le azioni a commit specifici. Solo il job deploy ha pages: write e id-token: write. Non sono necessari token personali.
3. Il job build esegue le regressioni, prepara il pacchetto da una copia pulita, controlla il contenuto e carica solo dist/m07/site. I download degli avvisi e dei sorgenti sono online. La demo include un avviso sulla cache e sul trattamento degli IP da parte di Pages.
4. Attendere l’esito di deploy e controllare l’URL restituito. Verificare HTTPS, manifest, entrambe le icone, lettore, accesso ad avvisi e ZIP, avvio senza rete e assenza di altri brani. Riferire ad AC00 la revisione e l’esecuzione. Il collaudo Android RF13/RF14 segue il piano di prova.
5. Se la pubblicazione fallisce conservare il pacchetto precedente e consultare i log. Per il ripristino seguire il README. Non modificare permessi generali né autorizzare il repertorio reale.

Prove locali di preparazione: actionlint, test web della build di rilascio, verifica dei dieci file e ricostruzione delle otto risorse applicative dallo ZIP. Lo stato operativo è nella Issue #28.

## Primo rilascio verificato · 22 dicembre 2026

[Demo HTTPS](https://dannyb78.github.io/accordi/) · [esecuzione 51020025882](https://github.com/dannyb78/accordi/actions/runs/51020025882) · revisione 8ca66a1. Build e deploy riusciti. Verificati via HTTPS con controllo TLS i dieci file pubblicati, confrontando i contenuti dello ZIP decompresso e gli altri nove file con il pacchetto locale.

In Chromium a 360 px verificati disponibilità offline, apertura dei soli due esercizi, trasposizione, ripristino e scorrimento. Ripetuto dopo chiusura della scheda e riapertura senza rete con risposta del service worker. Per questa sola prova interattiva è stato necessario ignorare gli errori del certificato del proxy di laboratorio. Non modificare la sicurezza del dispositivo per il collaudo.

## M10 · Collaudo superato sul Motorola Edge 60 Neo · 22 dicembre 2026
 Daniele conferma il mantenimento dello schermo acceso in Chrome, invito all’installazione anche aprendo il link da ChatGPT, installazione riuscita, esito positivo riportato da Moto Secure (protezione base 6) e funzionamento offline. Daniele conferma che il blocco torna attivo dopo il passaggio a un’altra applicazione e il ritorno in primo piano. Disattivando manualmente «Mantieni schermo acceso», lo schermo si spegne nuovamente al normale timeout del telefono. RF13 web e RF14 superati sulla demo. Chiusura tecnica di v0.5 nel perimetro D18.

### Correzione successiva alla demo · [#46](https://github.com/dannyb78/accordi/issues/46)

Priorità bassa. Nel lettore web e nella PWA, l’apertura del brano aggiunge una voce di cronologia senza cambiare URL. Il comando Catalogo e Indietro tornano all’elenco, interrompendo lo scorrimento. Dal catalogo resta il comportamento di sistema. HTML locale invariato nella navigazione.

Prove Chromium alle tre larghezze anche offline con filtro attivo, Avanti, pulsante Catalogo e uscita verso la pagina precedente online. Verificata anche la regressione sui 167 CRD. Dopo il prossimo rilascio ripetere sul telefono con tasto o gesto Indietro. La revisione pubblicata 8ca66a1 precede questa correzione.

## Accettazione AC00

Connettore GitHub: run 51020025882 con build, regressione locale e web, controllo pacchetto, upload e deploy riusciti. Issue #28 chiusa, #46 aperta; PR #47 e #48 integrate. Il confronto fra 8ca66a1 e 6002283 rileva solo documenti, main.ts e web.test.mjs. Registro letto a 6002283: 167 attivi, 1 ritirato. AC00 accetta v0.5 nel perimetro M10 e D18 sulla base delle prove documentate. Non ripetuti i test locali a causa del limite del sistema di esecuzione; il controllo HTTP diretto con lo strumento di ricerca non è riuscito. Nessuna nuova pubblicazione. Al prossimo deploy autorizzato ripetere #46 sul Motorola e controllare offline, Wake Lock, versione e perimetro della demo.

## Preview personale v0.6a · #57

Daniele ha scelto GitHub Pages per la prova temporanea con dati non riservati e ha autorizzato a procedere dopo l'avviso sulla pubblicazione dei 167 brani. La nuova URL prevista è /accordi/preview/. È pubblica e consultabile da chiunque; non introdurre dati riservati. D20, generale, resta affidata ad AC00 per il consolidamento di questo perimetro di test.

Il workflow **Preview HTTPS (repertorio pubblico di prova)** usa il codice v0.6a fissato a dd49f32, i dati del commit main selezionato e la demo pubblicata a 8ca66a1. Nella prima pubblicazione il deploy era esclusivamente manuale: scegliere main, spuntare publish, lasciare revision vuota per i dati correnti. Per rollback indicare il SHA completo di un commit approvato antenato di main. La revisione cache comprende run ID e tentativo. Le operazioni non modificano le impostazioni Pages e non richiedono nuovi permessi di repository. La demo conserva dieci file identici (ZIP controllato per membri e riutilizzato da HTTPS). Il workflow solo demo richiede una conferma esplicita, perché rimuove la sottocartella Preview dal server.

La build separata build-preview.mjs si esegue dalla copia di dd49f32, con lo script presente e Node 24, npm ci, specificando la radice dati e lo SHA completo. Non scrive gli UUID nella sorgente; se manca un ID la build viene respinta. Modificare testo, accordi o metadati in GitHub senza rinominare i file. Nella procedura iniziale per nuovi CRD AC01 doveva rigenerare e integrare song-ids.json prima del workflow. Il job verificava e stampava la modifica necessaria senza committare. Rinomine e ritiri seguono 03_data_model.md. La procedura automatica successiva è descritta sotto. Non introdurre contenuti non autorizzati.

La Preview ha manifest e URL distinti; la registrazione iniziale attende il proprio worker anche quando la demo è già attiva. Il controllo D18 confronta ogni file online e blocca il deploy se la demo è cambiata. Il pacchetto sorgenti Preview contiene il codice effettivo e il riferimento alla revisione dati, con licenze e avvisi. I diritti sui brani sono separati dalla licenza software.

Prove locali riuscite: 167 aperture offline alle tre larghezze (501 in totale), cache demo/Preview distinte, test aggiunta e modifica su copia, rifiuto di registro incompleto, nuovo UUID persistente, transizione e rollback con revisione nuova, ricostruzione ZIP con otto risorse identiche, confronto D18 con gli asset effettivamente online e ZIP per membri. I test sintetici usano directory temporanee e non alimentano l'artefatto. La build supera il limite indicativo di 500 kB JS di Vite (circa 513 kB, 135 kB gzip); nessun errore. Nessun nuovo costo o dipendenza.

Dopo il deploy, verificare dal Motorola Edge 60 Neo il titolo Preview, il numero di brani, l'installazione distinta da D18, la disponibilità offline, la trasposizione, il Wake Lock (anche dopo cambio app) e Indietro Android da brano e catalogo. Ripetere dopo un aggiornamento dati e in caso di rollback. #57 e #46 restano aperte fino ai rispettivi collaudi e all'accettazione AC00. Il ritiro dal server non revoca le copie offline già presenti.


### Prima pubblicazione Preview · 22 dicembre 2026

[Chords Viewer Preview](https://dannyb78.github.io/accordi/preview/) · [workflow 51068947532](https://github.com/dannyb78/accordi/actions/runs/51068947532) · commit a3ac987 (PR #59). Verificati tramite connettore GitHub i job build e deploy, entrambi conclusi con successo. Completati anche il controllo D18, la validazione del registro, le prove automatiche e il caricamento dell'artefatto. Il primo tentativo 51068256436 è stato saltato; quello successivo è riuscito.

Daniele conferma pubblicazione verificata e collaudo pratico positivo su PC e smartphone. La Preview è utilizzabile per il collaudo del repertorio. La conferma è complessiva: restano da registrare separatamente il gesto Indietro Android (#46), il Wake Lock e l'avvio offline dopo un aggiornamento reale dei CRD. All'epoca restava necessario integrare il registro con AC01 prima di avviare Preview HTTPS. Nessuna nuova pubblicazione per questo aggiornamento documentale. D18 e v0.6b restano indipendenti.


### Collaudo aggiornamento reale · 22 dicembre 2026

Daniele conferma modifica di un CRD e aggiunta di Pellegrini di speranza, blocco per registro incompleto, integrazione manuale dell'UUID e nuovo deploy riuscito. L'app installata ha segnalato l'aggiornamento; dopo refresh erano presenti entrambe le variazioni. Successiva riapertura in modalità aereo, ricerca, lettura, trasposizione e autoscroll riusciti. #46 già chiusa per il collaudo di Indietro Android. Il registro su 65a31e8 comprende 168 attivi e un ritirato. Anomalia add/sus separata in #61. Collaudo reale acquisito in #57 per AC00.

### Aggiornamento automatico Preview · #57

Daniele autorizza l'aggiornamento automatico del repertorio pubblico di prova e, separatamente, contents: write limitato al job register con commit automatici del solo song-ids.json. Nessuna modifica alle impostazioni generali del repository, nessun token personale. Non caricare brani o dati che non si possono rendere pubblici.

- Dopo l'integrazione della PR, un push su main che tocca songs/ o song-ids.json avvia Preview HTTPS. Non si avvia per sviluppo applicativo o documentazione soltanto, né su altri branch. Caricare o modificare direttamente i CRD autorizzati come prima.
- register legge il main corrente quando prende il controllo del gruppo pages, usa il generatore AC01 dalla revisione applicativa fissata dd49f32 senza installare dipendenze, valida la sola raccolta ammessa, conserva tutte le coppie esistenti (inclusi i ritirati), accoda i nuovi UUID e committa esclusivamente song-ids.json se necessario. Push normale senza force: se main è avanzato o il push è rifiutato, nessun deploy. Il token del job non genera un ulteriore workflow push.
- build resta contents: read, usa esattamente lo SHA persistito da register, verifica registro, build, prove automatiche e D18 online; deploy conserva i permessi Pages esistenti. Il pacchetto sorgenti indica la revisione dati effettiva. Se la build fallisce, l'eventuale registro già salvato rimane valido; la versione online precedente resta attiva fino a un deploy riuscito.
- Rinomine e ritiri non vengono dedotti: correggere il registro mantenendo ID, secondo 03_data_model.md. Un errore di validazione blocca il deploy. Nessuna modifica automatica ai CRD.
- Concorrenza condivisa pages senza annullare il run attivo. GitHub può sostituire un run in attesa con uno più recente; il nuovo job legge il main corrente. Filtri di percorso GitHub possono non selezionare modifiche in push molto grandi. In caso di conflitto, esecuzione saltata, errore temporaneo o mancato aggiornamento, avviare un nuovo Run workflow su main, publish selezionato e revision vuota: anche questo esegue register sul main corrente. Non rilanciare un vecchio deploy per aggiornare al main corrente.
- Rollback: interrompere le modifiche al repertorio, attendere la fine delle esecuzioni concorrenti, avviare Run workflow su main con publish selezionato e revision = SHA completo del commit dati funzionante, antenato di main. Salta register e non modifica il registro corrente. La revisione cache resta nuova. Una successiva modifica autorizzata dei dati ripubblica main. Per ripristino duraturo correggere main con AC01 senza cancellare UUID dal registro. Nessuna modifica alla demo D18.
- Se il job register riceve un rifiuto di scrittura (es. regole branch), non ampliare permessi globali o aggirare protezioni: consultare AC00. È ancora possibile integrare il registro manualmente con PR e pubblicare un commit completo tramite revision esplicita.

Verifiche locali AC02: YAML letto e sintassi Bash degli step controllata; eseguito lo step register effettivo in repository Git sintetici con generatore fissato: aggiunta con conservazione ID attivo e ritirato, commit del solo registro, SHA restituito uguale al remoto, seconda esecuzione idempotente, modifica senza nuovo commit, rimozione non autorizzata respinta e registro integro. Nella verifica preliminare #57 push concorrente respinto senza force e ripartenza sul main aggiornato riuscita. Non sono prove di permessi effettivi GitHub Actions né di deploy. Dopo il merge, Daniele verifica una modifica e un'aggiunta reali, i tre job register/build/deploy, assenza di nuova esecuzione ricorsiva, ID invarianti, avviso e riapertura offline. Consultare #57 per l'accettazione. La revisione applicativa v0.6a resta fissata e la v0.6b indipendente.

## Accettazione AC00 · Preview e automazione

Verificati PR #62 (f86a464), confronto main, workflow 51129462405 con register/build/deploy success, registro corrente (168 attivi e uno ritirato), resoconto e collaudo di Daniele in #57. L’esecuzione reale verificata riguarda modifica CRD; nuova assegnazione UUID provata localmente da AC02 e repertorio cresciuto, ma non ripetuto separatamente da AC00 un run di aggiunta. #57 accettata; #46 già chiusa per collaudo Android. Non rieseguite integralmente le regressioni. D20 consolidata per Preview pubblica temporanea, D18 invariata, autorizzazione contents: write solo job register. Nessun nuovo deploy o configurazione da AC00.


### Preview v0.6b · Attivazione autorizzata

Daniele ha autorizzato aggiornamento applicativo, pubblicazione Preview, trigger playlist e collaudo reale con PAT limitato (D21). PR #80 integrata a 026f1e0. Il workflow fissa entrambe le copie app a 026f1e047f4dec1b1922702aafa12922a87de656, compresi script di build e test, preservando D18 a 8ca66a1 e i permessi esistenti. Il job read-only usa --playlists sia nella build sia nel pacchetto sorgenti; verifica sito combinato, aggiornamento dati e regressione playlist-pwa HTTPS locale con API simulate prima dell'upload. Il trigger include songs/, song-ids.json e playlists.json su main. Il commit del solo workflow non attiva deploy: primo Run workflow su main con publish selezionato e revision vuota, poi attendere register/build/deploy. Nessuna scrittura reale in questa fase. Il test di aggiornamento CRD precedente esercita ancora la variante senza flag; playlist-pwa verifica il ciclo A/B/A delle playlist con worker reale, mentre preview.test verifica il candidato pubblicabile.

Per rollback v0.6b, usare SHA dati completo con playlists.json validato, e revisione cache nuova. SHA precedenti alla presenza del JSON falliscono senza deploy; per tornare alla v0.6a, dopo sospensione delle modifiche dati e fine run concorrenti, ripristinare tramite PR il workflow precedente (pin dd49f32, senza flag e senza trigger playlist) e pubblicare lo SHA dati storico approvato. Non rinominare/eliminare CRD né riscrivere il registro. Il rollback del deploy non annulla i commit dei dati in main.

Dopo il primo deploy riuscito seguire la procedura di collaudo reale in 17_playlist.md. Non creare o copiare il PAT in chat; il token va inserito solo nella Preview HTTPS autorizzata. Issue #55 resta aperta fino al collaudo.

## Accettazione AC00 · Preview v0.6b

Verificati run manuale 51191863405 e automatico 51195600562 (tre job success ciascuno), dati 54c299b con solo playlists.json modificato. App fissata al merge 026f1e0, D18 a 8ca66a1. Daniele conferma test di lettura dal tablet e offline, add/sus, logout e revoca del PAT. #55 chiusa; rollback reale non eseguito, simulazione positiva. Nessun nuovo deploy. Le prossime modifiche applicative o al perimetro di dati richiedono autorizzazione separata.
