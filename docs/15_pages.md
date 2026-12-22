# M08–M09 · Demo HTTPS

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

Il workflow **Preview HTTPS (repertorio pubblico di prova)** usa il codice v0.6a fissato a dd49f32, i dati del commit main selezionato e la demo pubblicata a 8ca66a1. Il deploy è esclusivamente manuale: scegliere main, spuntare publish, lasciare revision vuota per i dati correnti. Per rollback indicare il SHA completo di un commit approvato antenato di main. La revisione cache comprende run ID e tentativo. Le operazioni non modificano le impostazioni Pages e non richiedono nuovi permessi di repository. La demo conserva dieci file identici (ZIP controllato per membri e riutilizzato da HTTPS). Il workflow solo demo richiede una conferma esplicita, perché rimuove la sottocartella Preview dal server.

La build separata build-preview.mjs si esegue dalla copia di dd49f32, con lo script presente e Node 24, npm ci, specificando la radice dati e lo SHA completo. Non scrive gli UUID nella sorgente; se manca un ID la build viene respinta. Modificare testo, accordi o metadati in GitHub senza rinominare i file. Per nuovi CRD AC01 deve rigenerare e integrare song-ids.json tramite PR prima dell'avvio del workflow. Il job verifica e stampa la modifica necessaria, senza committare né pubblicare. Rinomine e ritiri seguono 03_data_model.md. Nessun aggiornamento automatico ad ogni push. Non introdurre contenuti non autorizzati.

La Preview ha manifest e URL distinti; la registrazione iniziale attende il proprio worker anche quando la demo è già attiva. Il controllo D18 confronta ogni file online e blocca il deploy se la demo è cambiata. Il pacchetto sorgenti Preview contiene il codice effettivo e il riferimento alla revisione dati, con licenze e avvisi. I diritti sui brani sono separati dalla licenza software.

Prove locali riuscite: 167 aperture offline alle tre larghezze (501 in totale), cache demo/Preview distinte, test aggiunta e modifica su copia, rifiuto di registro incompleto, nuovo UUID persistente, transizione e rollback con revisione nuova, ricostruzione ZIP con otto risorse identiche, confronto D18 con gli asset effettivamente online e ZIP per membri. I test sintetici usano directory temporanee e non alimentano l'artefatto. La build supera il limite indicativo di 500 kB JS di Vite (circa 513 kB, 135 kB gzip); nessun errore. Nessun nuovo costo o dipendenza.

Dopo il deploy, verificare dal Motorola Edge 60 Neo il titolo Preview, il numero di brani, l'installazione distinta da D18, la disponibilità offline, la trasposizione, il Wake Lock (anche dopo cambio app) e Indietro Android da brano e catalogo. Ripetere dopo un aggiornamento dati e in caso di rollback. #57 e #46 restano aperte fino ai rispettivi collaudi e all'accettazione AC00. Il ritiro dal server non revoca le copie offline già presenti.


### Prima pubblicazione Preview · 22 dicembre 2026

[Chords Viewer Preview](https://dannyb78.github.io/accordi/preview/) · [workflow 51068947532](https://github.com/dannyb78/accordi/actions/runs/51068947532) · commit a3ac987 (PR #59). Verificati tramite connettore GitHub i job build e deploy, entrambi conclusi con successo. Completati anche il controllo D18, la validazione del registro, le prove automatiche e il caricamento dell'artefatto. Il primo tentativo 51068256436 è stato saltato; quello successivo è riuscito.

Daniele conferma pubblicazione verificata e collaudo pratico positivo su PC e smartphone. La Preview è utilizzabile per il collaudo del repertorio. La conferma è complessiva: restano da registrare separatamente il gesto Indietro Android (#46), il Wake Lock e l'avvio offline dopo un aggiornamento reale dei CRD. Per nuovi brani integrare il registro con AC01 prima di avviare Preview HTTPS; mantenere #57 aperta per prove di aggiornamento reali e accettazione AC00. Nessuna nuova pubblicazione per questo aggiornamento documentale. D18 e v0.6b restano indipendenti.
