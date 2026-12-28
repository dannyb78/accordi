# 07 · Piano di collaudo

> **I07 (28 dicembre 2026):** le istruzioni e le evidenze relative a HTML autonomo, Demo/Preview sono storiche. Per i comandi operativi e le prove correnti vale [I07](22_dismissione_legacy.md#html-autonomo) e il [README](../README.md).

Per gli spostamenti confrontare numero, nomi relativi, modalità e SHA dei blob. Per il prototipo scegliere 10–15 brani con casi comuni e difficili e registrare commit, dispositivo, risultato atteso, osservato e anomalie.

| Ingresso | +2 semitoni | Controllo |
|---|---|---|
| D/F# | E/G# | Fondamentale e basso |
| G/B | A/C# | Alterazione del basso |
| B7/D# | C#7/F | Grafia semplificata D56 |
| F6/9 | G6/9 | Suffisso invariato |
| B7/4 | C#7/4 | Nessun basso numerico |

Provare anche discesa, ripristino esatto e sigle ambigue come D/F#m. Non inventare note per input incompleti. Verificare allineamento, spazi, righe vuote, ritornelli, accordi consecutivi e strumentali a 360, 768 e 1280 px. Provare avvio, pausa e regolazione dello scorrimento. Annotare ogni perdita di testo o accordi come blocco del collaudo.

Prima dei rilasci successivi verificare rinomina con playlist, cache offline, conflitti tra dispositivi, revoca dei permessi e tentativi di scrittura fuori ruolo.

## RF01

npm test genera la build, esegue catalog.test.mjs e poi test.mjs. Verificare corrispondenza integrale fra registro, percorsi e indice, stabilità alla rigenerazione, metadati e ciclo di vita su file temporanei. Confrontare anche due catalog.json consecutivi byte per byte e il diff Git di songs/ con la base. Ricerca e apertura di tutti gli ID nell’interfaccia sono in #14.

## RF02

Con Node 24 e CHROMIUM impostato sul binario disponibile, eseguire `npm test`. In test.mjs e viewer.test.mjs aprire il file HTML con rete disabilitata a 360, 768 e 1280 px. Verificare che l’unica richiesta sia il documento locale. Confrontare elenco e ID con l’indice generato, poi per ciascuna apertura confrontare la stringa ricevuta dal lettore prima della divisione in righe con il CRD su disco. Controllare titolo e larghezza. Provare ricerca, omonimi, zero risultati, azzeramento, ritorno alla posizione e ID mancante.

Ripetere la regressione di sample.json e le prove dei comandi. Una seconda build in dist/fixture usa un registro temporaneo vuoto e due file sintetici con nome identico in cartelle diverse, artista accentato, HTML letterale e accordi ravvicinati.

## RF14
Con npm test eseguire le prove native e simulate separate in wake.test.mjs. Verificare sul dispositivo reale il superamento del timeout seguendo [la procedura RF14](11_utilizzo.md).

## RF13 · File autonomo

Con npm test, offline.test.mjs crea un contesto Chromium nuovo e offline per ciascuna larghezza. Copia il solo HTML in una directory temporanea, poi chiude la scheda e sostituisce il file allo stesso percorso senza svuotare il profilo. Passa dal repertorio reale alla build sintetica generata da buildFixture e infine ripristina la prima copia. Confronta gli ID visibili con l’intero indice atteso a ogni apertura. Verifica ricerca per file, titolo, azzeramento, trasposizione, testo e accordo sintetici, avvio e pausa sul brano lungo. Ammette solo la richiesta del documento locale. Elimina la directory temporanea al termine.

## Distribuzione web · verifiche da ripetere

- RF14 su Motorola Edge 60 Neo con Chrome e Chords Viewer via HTTPS. Ripetere la [prova fisica](11_utilizzo.md) oltre il timeout, fra viste, dopo il ritorno in primo piano e dopo la disattivazione. La demo MDN non valida l’app.
- RF13 web su Android HTTPS. Dopo il primo caricamento online chiudere il browser, disconnettere la rete e riaprire il sito. Provare ricerca, lettura, trasposizione e scorrimento. Verificare aggiornamento e coerenza di catalogo e sorgenti dopo la riconnessione.

## M06 · Regressione del 22 dicembre 2026

Base applicativa af6a1a2. Dopo i merge #30–34, bfaf580 differisce dalla revisione collaudata solo per docs/13_https.md. Node 24.24.0, Chromium headless 158.0.8127.0, CHROMIUM impostato sul binario di prova. Nessuna dipendenza aggiunta.

1. npm ci e npm test superati. Tre test del catalogo, confronto di 168 sorgenti a ciascuna larghezza (360, 768, 1280 px), avvio offline, sostituzione e ripristino. SHA-256 invariati per HTML autonomo rispetto alla copia di controllo, CRD e registro prima e dopo le prove. Wake Lock nativo rifiutato in headless, test simulati superati.
2. npm run test:web superato sotto /accordi/ su loopback. Manifest, icone, lettore, cache, errori di trasferimento e integrità, riavvio a server spento, due schede, aggiornamento alla riconnessione, rollback A/B/A e cache estranea.
3. Ripetere npm run build:web e confrontare gli SHA-256 dei file in dist-web/. Ripetere in una directory senza songs/, song-ids.json e vite.config.mjs, copiando solo package.json, package-lock.json, web/, sorgenti TypeScript, index.html, style.css e build-web.mjs con npm ci. Entrambi i confronti hanno dato otto file identici.

M06 riguardava la regressione locale. Per la distribuzione e il successivo collaudo fisico RF13 e RF14 superato su Android, vedere [M09 e M10](15_pages.md).

## v0.6a M01 · #43

Con Node 24, npm ci e CHROMIUM disponibile eseguire npm test e npm run test:web. collections.test.mjs crea due raccolte temporanee, verifica la build Vite, il riferimento composto a parità di UUID, percorso e titolo, sorgenti distinte, riordino, rinomina e cambio radice, aggiunta, ritiro, raccolta vuota e configurazioni errate. Verificare anche la corrispondenza fra manifesto e indici.

Base 24223dd, Node 24.24.0, Chromium 158 su Linux. Sei test dati superati. 167 sorgenti a ciascuna larghezza (360, 768, 1280 px), offline autonomo e ripristino superati. HTML e catalogo compatibile identici alla base. Registro invariato con 167 attivi e un ritirato. Wake Lock nativo rifiutato dal browser di prova. Demo web D18, riavvio offline, aggiornamenti interrotti o corrotti e rollback superati. Otto file web identici alla base anche ricostruendo senza archivio, registri, configurazione locale e Vite del progetto. Restano M02, M03 e collaudo fisico.

## v0.6a M02 · #43

Con CHROMIUM disponibile eseguire npm test e npm run test:web. multi.test.mjs genera una build indipendente in dist/multi. Il file è aperto offline sia da disco sia con URL HTTP intercettato da Playwright per attivare History API. Controllare isolamento, omonimi, posizione, query, raccolta vuota, comandi, cronologia, stati obsoleti e Wake Lock simulato. La PWA D18 è verificata separatamente sul server di prova e a server spento. Vedi [esiti M02](16_raccolte.md#collaudo-m02).

Dopo prepare-release.py e verify-demo.py estrarre dist/m07/site/sorgenti.zip in una directory vuota. Eseguire npm ci, poi node build-web.mjs --release con lo stesso CHORDS_RELEASE della build verificata. Confrontare ricorsivamente gli otto file dist-web. Nessun caricamento.

## M03 · PWA multiraccolta locale

Dopo npm ci eseguire npm test, npm run test:web e separatamente `node multi-web.test.mjs` con CHROMIUM impostato sul binario Chromium. Il terzo comando crea tre build temporanee, ascolta solo su loopback e usa un profilo persistente nuovo per larghezza (360, 768, 1280 px). Nessun accesso a Pages. Le prove falliscono se cambiano il punto di iniezione dei dati, le risorse previste o le impronte delle copie in cache.

1. Installare il worker A, verificare il manifest e riavviare Chromium offline con lo stesso profilo e il sito indisponibile. Controllare ordine, filtri, sorgenti omonime, Indietro e Avanti.
2. Interrompere il download JS di B, poi servire byte errati con HTTP 200. Dopo ciascun errore attendere l'avviso e ripetere l'avvio offline di A.
3. Preparare B con due pagine su raccolte diverse, entrambe trasposte di un semitono. Verificare contenuti e accordi durante l'attesa, anche dopo la chiusura della seconda pagina. Alla chiusura dell'ultima attendere attivazione e pulizia da una pagina fuori ambito.
4. Riavviare B offline. Riprodurre con replaceState e reload i riferimenti di A, inclusi ritiri e formato storico senza raccolta. Ripetere la transizione con due pagine verso A ricostruita con revisione nuova. Controllare a freddo il ritiro del riferimento esclusivo di B.
5. Confrontare URL e SHA-256 di tutte le risorse in ciascuna cache prevista. Conservare una sentinella di un altro ambito della stessa origine.
6. Ripetere la verifica e ricostruzione D18 descritta sopra. verify-demo.py controlla anche i marcatori M02/M03 nel sito e nello ZIP decompresso. Aggiornare i marcatori se cambiano le fixture. Su una copia di prova, aggiungere allo ZIP un file contenente Orbita M03 e attendersi il rifiuto.

Il test copre manifest e installazione del service worker. Installazione dal sistema Android e gesto Indietro sulla versione distribuita richiedono il collaudo fisico previsto da #46.

## Preview #57
La build locale separata e il pacchetto combinato sono descritti in 15_pages.md. Eseguire preview.test.mjs sulla directory combinata e sul commit dati selezionato. Aprire la demo prima della Preview e verificare controller e cache separati, tutti gli UUID e aperture offline a 360/768/1280 px. Eseguire preview-update.test.mjs con il percorso dati e la demo locale per la modifica e aggiunta sintetiche, rifiuto del registro incompleto, persistenza ID e rollback. Il dispositivo fisico verifica installazione, Wake Lock, Indietro e aggiornamenti sulla Preview pubblicata. Conservare aperte #46 e #57 fino alla verifica.

## AC03 · Correzione #61 · Accordi add e sus

Base 9ab74ba, sviluppo eabbfc5. Riprodotto prima della modifica: ChordProParser estrae Dadd9 e Chord.parse traspone Dadd9/F# in Eadd9/G#. Era shift in music.ts a restituire null già a zero semitoni. La grammatica locale ora ammette add con grado 2, 4, 6, 9, 11 o 13, eventuale alterazione e prefisso minore. Conserva le forme sus preesistenti, scarta la ripetizione del marcatore e mantiene il suffisso originale. Parser e libreria invariati.

Con CHROMIUM impostato eseguire npm test. add-sus.test.mjs genera un HTML sintetico separato in dist/add-sus/dist/ChordsViewer.html. Aprire il primo esercizio, verificare assenza di avvisi e provare 0, +2, ripristino, −2, ripristino. Nel secondo le sigle dubbie devono restare letterali con avviso.

| Originale | +2 | −2 |
|---|---|---|
| Dadd9 | Eadd9 | Cadd9 |
| Cadd2 | Dadd2 | Bbadd2 |
| Cadd11 | Dadd11 | Bbadd11 |
| Dsus | Esus | Csus |
| Dsus2 | Esus2 | Csus2 |
| Dsus4 | Esus4 | Csus4 |
| D7sus4 | E7sus4 | C7sus4 |
| Dadd9/F# | Eadd9/G# | Cadd9/E |
| Dsus4/F# | Esus4/G# | Csus4/E |

Superati 16 casi validi e 7 ambigui o incompleti con confronto DOM dopo ripristino. Verificato separatamente Pellegrini di speranza in dist/ChordsViewer.html: tutte le quattro occorrenze Dadd9 trasposte nelle due direzioni e contenuto iniziale ripristinato. Chromium headless 158 a 360, 768 e 1280 px. Superati npm test (504 aperture sul repertorio corrente), npm run test:web e node multi-web.test.mjs, inclusi offline e rollback. Wake Lock simulato superato, richiesta nativa rifiutata in headless come in precedenza. Nessuna prova fisica di questa correzione. Nessuna modifica alla revisione applicativa della Preview, ai workflow, al repertorio o alla demo pubblicata.

## v0.6b M04 · Playlist PWA e API

Su Node 24, dopo npm ci e con CHROMIUM disponibile, ripetere npm test, npm run test:web, node multi-web.test.mjs, node playlist-ui.test.mjs e node playlist-pwa.test.mjs. L'ultimo comando richiede OpenSSL per certificato effimero e usa HTTPS loopback con eccezione SPKI del solo certificato di prova. Nessun PAT vero; intercetta richieste API e controlla worker attivo, richieste e cache, sessione durante PUT, concorrenza, perdita risposta, bozza e A/B/A offline. Non usare l'eccezione certificato in produzione. Per procedura candidata --playlists, ricostruzione e collaudo reale previa autorizzazione vedere 17_playlist.md.

## RF22 · Nascondere accordi

Con Node 24, npm ci e CHROMIUM disponibile eseguire npm run test:web. A 360, 768 e 1280 px verificare icona/etichette accessibili, accordi visibili di default, alternanza, testo e note conservati, righe chord-only rimosse e righe vuote intenzionali preservate. Trasporre con accordi nascosti, ripristinare e verificare che al ritorno gli accordi siano nella tonalità corrente. Navigare tra brani e catalogo senza perdere la scelta, ricaricare la pagina mantenendo lo stato sessione, poi aprire una nuova scheda/sessione e verificare il ritorno agli accordi visibili. Ripetere apertura da playlist, avvio/pausa e autoscroll. Confermare che CRD, playlist e preferences.json non cambino.

## RF24 · Rifinitura visiva del lettore · #105

Con Node 24, `npm ci`, Chromium e `npm run test:web`, verificare a 360, 768 e 1280 px:
1. Nota musicale visibile con accordi visibili e microfono con accordi nascosti; nome accessibile e `aria-pressed` del toggle RF22 invariati.
2. «Traspositore» sopra − / 0 / +; gruppo leggibile e spaziatura tra strumenti pari ai valori responsive previsti.
3. Pulsante Avvia neutro con `aria-pressed=false` e `data-active=false`; passando a Pausa diventa evidenziato con entrambi gli stati true. Premendo di nuovo o fermandosi a fine scorrimento torna neutro.
4. Metadati (artista/tonalità/raccolta) mostrati quando disponibili; nessuna scritta «CHORDS VIEWER» e nessuna riga vuota sopra il titolo quando sono assenti.
5. Le regressioni RF22 su accordi, righe chord-only, persistenza sessione, navigazione, trasposizione e offline continuano a passare. Nessuna modifica a CRD, UUID, playlist, preferenze condivise o workflow di pubblicazione.

### Esito RF24 · 23 dicembre 2026

PR #106, commit `c0cfce4af48a5e0a7fa15598b3cd4c7c1e0296ed`. Run [#51411787732](https://github.com/dannyb78/accordi/actions/runs/51411787732) verde. `npm test`: 15 test superati, 0 falliti. `npm run test:web`: superato a 360, 768 e 1280 px, inclusi nota/microfono, etichetta Traspositore, spaziatura, metadati assenti e stato/colore Avvia-Pausa. Regressioni sessione RF22 e offline superate. Verificato che il repertorio musicale non sia stato modificato. La PR non esegue deploy; resta separato il rilascio Preview.


## RF19 · Dimensione caratteri nel lettore · #110

Con Node 24, npm ci e Chromium eseguire npm test e npm run test:web. A 360, 768 e 1280 px verificare:
1. I comandi A− e A+ compaiono solo nella barra del lettore, con nomi accessibili e focus visibile.
2. Default 100%; ogni pressione varia del 10%. Entrambi testo e accordi cambiano nella stessa proporzione, senza alterare la trasposizione o la modalità canta.
3. Limite minimo 70% e massimo 150%; il pulsante che porterebbe oltre il limite è disabilitato.
4. La scala scelta resta in sessionStorage durante navigazione tra brani e catalogo e dopo reload nella stessa scheda. Una nuova sessione parte da 100%.
5. Offline/PWA, autoscroll, ritorno al catalogo e regressioni RF22/RF24 continuano a funzionare. Nessuna modifica a CRD, UUID, playlist o preferences.json.


### Esito RF19 e rilascio Preview · 23 dicembre 2026

PR #111 integrata in main con revisione applicativa `928ada7893d21385a1472d3a1ee1baf5d1b9f909`; workflow test PR [#51419252047](https://github.com/dannyb78/accordi/actions/runs/51419252047) superato. Controlli A−/A+ verificati con scala 100%, passo 10%, limiti 70–150%, applicazione proporzionale a testo e accordi, persistenza sessionStorage durante navigazione/reload e reset in nuova sessione; responsive 360/768/1280 px, regressioni web/offline/PWA superate.

PR #112 aggiorna entrambi i checkout del workflow Preview alla revisione RF19; test PR [#51420483963](https://github.com/dannyb78/accordi/actions/runs/51420483963) superato. Pubblicazione autorizzata e completata dal run [#51422137909](https://github.com/dannyb78/accordi/actions/runs/51422137909): job register, build e deploy tutti conclusi con successo. Nei log risultano superati i test della demo D18 e della Preview a 360/768/1280 px (168 brani offline), le verifiche di aggiornamento testo/nuovo UUID, rollback/cache, API+worker, concorrenza, scadenza, snapshot, dati indipendenti, doppio salvataggio, secondo dispositivo, errore e riapertura offline. Artifact Pages caricato e deployment Pages dichiarato riuscito. L'utente ha confermato il completamento del test della versione pubblicata.

Nota sui log: durante la build compare un errore intenzionale della prova negativa che verifica il rifiuto di un registro incompleto; il test prosegue e stampa l'esito positivo «Aggiornamento testo/nuovo UUID, rollback e cache D18 verificati». Non è un errore del rilascio. Avviso Vite relativo a chunk superiori a 500 kB non bloccante; da valutare nell'attività separata di ottimizzazione build.


## Profilazione pipeline Preview · #98 · 23 dicembre 2026

Run [#51422137909](https://github.com/dannyb78/accordi/actions/runs/51422137909), deploy RF19 riuscito. Durata end-to-end: **6 min 50 s**. Job register 9 s; build 6 min 21 s; deploy 10 s. Nel build: setup Node 10 s, riproduzione demo D18 9 s, verifica registro 2 s, step «Genera e verifica la Preview» 5 min 50 s, upload artifact 1 s. Il passaggio dominante comprende installazione Chromium con `playwright-core install --with-deps chromium` e quattro suite in sequenza. `playlist-pwa.test.mjs` ripete l'intero scenario API/worker/concorrenza/scadenza/snapshot/rollback a 360/768/1280 px, circa 70–74 s per larghezza; `shared-data-pwa.test.mjs` ripete le verifiche di dati condivisi alle stesse larghezze, circa 2–3 s per ciclo. Le prove responsive e di integrità cache/offline sono requisiti da preservare.

Primo intervento candidato: cache versionata dei browser Playwright e della cache npm, con confronto dei tempi prima/dopo e copertura invariata. In una fase successiva valutare separazione dello scenario PWA completo dagli smoke responsive, senza eliminare le verifiche multidispositivo, offline, conflitto, risposta persa, scadenza, rollback e integrità cache. Vite segnala inoltre chunk JavaScript superiori a 500 kB dopo minificazione: warning non bloccante, da trattare separatamente dall'ottimizzazione della durata della pipeline.


## Ottimizzazione pipeline Preview · cache npm e Playwright · #98 · 23 dicembre 2026

PR [#115](https://github.com/dannyb78/accordi/pull/115), integrata con commit `726ad20c65c768ed2c97bd1265b5b5dfd1e16355`. In `.github/workflows/preview.yml` `actions/setup-node` abilita la cache npm con entrambi i lockfile (`app/package-lock.json` e `demo/package-lock.json`); aggiunta cache `~/.cache/ms-playwright` con chiave dipendente da sistema operativo e lockfile dell'app. Il comando `playwright-core install --with-deps chromium` resta invariato: in caso di cache miss l'installazione continua normalmente. Nessuna suite, fixture, viewport o asserzione è stata rimossa o ridotta.

Test automatici PR #115: run [#51424302631](https://github.com/dannyb78/accordi/actions/runs/51424302631) completata con successo; installazione dipendenze/Chromium, regressione applicativa, regressione web/PWA e verifica integrità repertorio tutte verdi. Test documentali PR #114: run [#51424171410](https://github.com/dannyb78/accordi/actions/runs/51424171410) completata con successo. Run manuale successiva #51428640823 su main ha verificato cache hit sia per npm sia per Playwright; la riduzione stabile dei tempi non è però dimostrata (vedi aggiornamento seguente). Nessun deploy è stato avviato da PR #115.

## RF19 · Rifinitura titolo nel ridimensionamento · #117

I controlli A−/A+ devono applicare la scala anche al titolo del brano, mantenendolo visivamente distinto e proporzionato rispetto al testo e agli accordi. Verificare titoli lunghi e gerarchia tipografica ai viewport 360, 768 e 1280 px; controllare i limiti 70–150%, passo 10%, persistenza sessionStorage, nuova sessione, trasposizione, modalità canta RF22 e regressioni web/offline/PWA. Nessuna preferenza permanente o modifica ai dati musicali.

## Profilazione pipeline Preview · aggiornamento run #51425958385 · 23 dicembre 2026

Dopo PR #115 (cache npm e browser Playwright), run manuale [#51425958385](https://github.com/dannyb78/accordi/actions/runs/51425958385) su main `97944c63e76c819189ba5db2d1332b25fb9bd440` completata con successo. Durata end-to-end **5 min 38 s**, job register 6 s, build 5 min 12 s, deploy 9 s; step «Genera e verifica la Preview» 4 min 50 s. Rispetto alla baseline profilata #51422137909 (6 min 50 s) il miglioramento osservato è **1 min 12 s (17,6%)**.

Il run #51425958385 è stato il primo dopo l'introduzione delle cache ed è risultato cache miss: setup-node segnala `npm cache is not found` e la cache Playwright `Cache not found`; entrambe sono state salvate a fine build. La successiva run #51428640823 ha verificato il ripristino effettivo di entrambe. Il confronto delle durate resta variabile e non dimostra ancora un beneficio stabile.

Tutti i job register/build/deploy e le suite Preview sono verdi; verifiche responsive 360/768/1280 px, D18, aggiornamento/UUID, rollback/cache, dati indipendenti, doppio salvataggio, secondo dispositivo ed errore/riapertura offline superate. Nessuna suite o viewport rimossa. La prova negativa «Registro incompleto» è prevista e seguita dall'esito positivo di aggiornamento testo/nuovo UUID, rollback e cache D18. Restano warning non bloccanti Vite per chunk >500 kB e deprecazioni Node/API.


## Profilazione pipeline Preview · cache hit · run #51428640823 · 23 dicembre 2026

Run manuale [#51428640823](https://github.com/dannyb78/accordi/actions/runs/51428640823), su main `2ff599551b111d0fe4f28f7916ba47a916f6040a`: register, build e deploy riusciti; Preview pubblicata. Cache npm ripristinata con hit sulla chiave `node-cache-Linux-x64-npm-73e9155150211516ee5d7cf7e66b612858dfa26e1fb07db442be8b2fe0e12853` e cache Playwright con hit sulla chiave `Linux-playwright-f7ef0bafa6adaa84a0633c7c66e342a848a4a405b2fde052bb1230f38d5b721a-chromium`. Durata end-to-end **6 min 15 s**; step «Genera e verifica la Preview» **5 min 05 s**. Rispetto alla baseline #51422137909 (6 min 50 s) −35 s; rispetto al run cache-miss #51425958385 (5 min 38 s) +37 s. Le misure sono variabili e non consentono di attribuire alle cache un miglioramento stabile.

Tutti i job e le verifiche Preview sono verdi: D18, aggiornamento testo/UUID, rollback/cache, API+worker, concorrenza, scadenza, snapshot, dati indipendenti, doppio salvataggio, secondo dispositivo e riapertura offline a 360/768/1280 px. Nessuna suite o viewport è stata rimossa. Da valutare separatamente il costo di `playwright-core install --with-deps chromium`, che continua a essere eseguito anche con browser cached, e i warning Vite >500 kB / deprecazione Node 20 dell'azione cache.


## CI · Ambito dei test automatici sulle PR · Issue #120 · D32

Il workflow `.github/workflows/test-pr.yml` si attiva su tutte le PR verso `main` e conserva sempre il job/check denominato `test`. Prima di installare Node.js, dipendenze e Chromium, confronta i file della PR:
- se tutti i file modificati sono Markdown sotto `docs/`, salta soltanto installazione e suite applicativa/web/PWA; il job termina comunque con esito e riepilogo espliciti;
- se è modificato qualsiasi file fuori da `docs/**/*.md` (codice, configurazioni, workflow, dati, documenti non Markdown o modifiche miste), esegue integralmente `npm test`, `npm run test:web` e il controllo di integrità del repertorio;
- se l'elenco dei file è vuoto/non disponibile, adotta il comportamento prudenziale ed esegue i test;
- l'avvio manuale tramite `workflow_dispatch` esegue sempre la regressione completa.

La regola non usa `paths-ignore` a livello di workflow: in questo modo il job/check non scompare e non lascia un controllo richiesto in stato pending. Non vengono eliminati o ridotti test, fixture, viewport o asserzioni; nessuna pubblicazione è avviata. La PR #119 ha fornito il caso reale di PR esclusivamente Markdown: la run #51430183926 è stata annullata perché il workflow precedente installava Chromium ed eseguiva test non pertinenti. La nuova logica va verificata sia con una PR mista (suite completa) sia con una successiva PR solo documentale (suite saltata).


### Esito implementazione D32 · PR #121 · 23 dicembre 2026

PR [#121](https://github.com/dannyb78/accordi/pull/121) integrata in `main` con commit `c57ebe677c826ccf7a87d439448a0ac984c1bf57`. La PR conteneva il workflow e documentazione, quindi il filtro ha correttamente selezionato la regressione completa (`RUN_TESTS=true`). Run [#51431358107](https://github.com/dannyb78/accordi/actions/runs/51431358107) superata: `npm test` 15/15, `npm run test:web` superato con prove a 360/768/1280 px, verifica `git diff --exit-code -- songs/ song-ids.json` superata. Nessuna suite o asserzione rimossa. La prova del percorso leggero con una PR composta esclusivamente da Markdown è tracciata separatamente nella PR #122.


### Esito percorso solo documentale · PR #122 · 23 dicembre 2026

La PR [#122](https://github.com/dannyb78/accordi/pull/122) contiene esclusivamente tre file Markdown sotto `docs/`. Il run [#51431776192](https://github.com/dannyb78/accordi/actions/runs/51431776192) è terminato con successo. Il log dello step «Determina l'ambito dei test» conferma: «tutti i file modificati sono Markdown sotto docs/» e `RUN_TESTS=false`. Il job/check `test` è comunque presente e verde; configurazione Node.js, installazione dipendenze/Chromium, `npm test`, `npm run test:web` e controllo repertorio sono stati saltati intenzionalmente. Il riepilogo conferma che non è stata eseguita alcuna pubblicazione. La verifica dimostra quindi sia il percorso completo per PR miste (#121) sia quello leggero per PR esclusivamente documentali (#122).


### D32 · Fallback se il confronto Git fallisce

Lo step di classificazione deve gestire esplicitamente un errore di `git diff`: racchiudere il comando in `if ! ...; then`, impostare `run_tests=true` e uscire dallo step con successo. È necessario perché il runner usa Bash con `-e`; senza la condizione il job terminerebbe prima di poter scegliere la regressione completa. Un elenco vuoto resta anch'esso prudenzialmente classificato come regressione completa. La modifica è inclusa nel follow-up PR #123.


### Esito fallback prudenziale · PR #123 · 23 dicembre 2026

PR [#123](https://github.com/dannyb78/accordi/pull/123) integrata con commit `331456d6041bba5b5206ea2d3e312500e9a80484`. Il confronto Git è ora protetto da `if ! ...; then`: un errore del comando imposta `run_tests=true` e consente di proseguire con la regressione completa, evitando l'interruzione anticipata causata da Bash `-e`. Run [#51432177430](https://github.com/dannyb78/accordi/actions/runs/51432177430) completata con successo; regressione applicativa, web/PWA e integrità repertorio superate. Il caso di confronto Git non disponibile è gestito in modo fail-safe; il normale percorso PR mista è stato nuovamente collaudato. La verifica del percorso solo Markdown sulla versione aggiornata è affidata alla PR #124.


## CI · Filtro trigger PR documentali · D33 / #125

Verifica della configurazione `.github/workflows/test-pr.yml`:
1. `pull_request` verso `main` ignora esclusivamente `docs/*.md` e `docs/**/*.md`; una PR composta solo da tali file non crea una run GitHub Actions.
2. Una PR con almeno un file non ignorato (inclusi PR miste docs + codice/configurazione/workflow) avvia il workflow e mantiene la regressione completa.
3. Una modifica a `.github/workflows/test-pr.yml` non è ignorata e attiva quindi il workflow.
4. `workflow_dispatch` resta definito separatamente e non è soggetto a `paths-ignore`; l'esecuzione manuale forza sempre `run_tests=true`.
5. Il controllo interno D32 resta presente come difesa aggiuntiva.

Nota operativa: l'assenza di una run per PR solo documentali significa anche assenza del check `test` su quelle PR. È appropriato per la configurazione attuale, verificata senza branch protection né rulesets che rendano quel check obbligatorio. Se in futuro verrà introdotta una protezione che richiede `test`, riesaminare questa scelta prima di renderla attiva.


### Esito D33 · PR #126 · 23 dicembre 2026

PR [#126](https://github.com/dannyb78/accordi/pull/126) integrata con squash commit `153a5716a466fad32f4d24a4826725f27e11a279`. Run [#51433779138](https://github.com/dannyb78/accordi/actions/runs/51433779138) completata con successo: setup dipendenze/Chromium, regressione applicativa, regressione web/PWA e verifica integrità repertorio tutte superate. La PR includeva una modifica a `.github/workflows/test-pr.yml`, pertanto il filtro non la escludeva e ha correttamente avviato la suite completa. La verifica operativa è stata completata dalla PR solo documentale [#127](https://github.com/dannyb78/accordi/pull/127): nessuna run del workflow è stata associata al commit della PR.


## M04.4 · trigger dati condivisi e perimetro offline · accettata 23 dicembre 2026

- Due commit consecutivi su `preferences.json` e i commit JSON esaminati non hanno generato run push. La sincronizzazione online tra dispositivi è stata confermata dall'utente; il workflow manuale Preview [#51441121741](https://github.com/dannyb78/accordi/actions/runs/51441121741) è riuscito.
- Prova dinamica del trigger `songs/**` completata il 23 dicembre 2026 con un file temporaneo innocuo: il commit di aggiunta `af7f4e93e4b13b8277911eb5c7fabd038ed67271` ha avviato la Preview push [#51448779158](https://github.com/dannyb78/accordi/actions/runs/51448779158), conclusa con successo; il commit di rimozione `0d8de649dcbbac95fe75b2d0e9a97430331b91a3` ha avviato la Preview push [#51448975471](https://github.com/dannyb78/accordi/actions/runs/51448975471), anch'essa conclusa con successo. Il file temporaneo `songs/.trigger-test-m04-4.txt` è stato rimosso e la sua assenza è stata verificata via Contents API. Nessuna modifica applicativa o ai brani reali.
- I due commit consecutivi su `preferences.json` non hanno generato run push. Il trigger `song-ids.json` e `workflow_dispatch` risultano configurati, ma non è stata eseguita una prova dinamica dedicata a `song-ids.json`.
- Offline: il passaggio offline termina la sessione; le modifiche non salvate restano temporanee e la navigazione fuori dal brano le scarta. Nessun token persistito e nessuna scrittura server offline.
- La persistenza delle bozze offline dopo Salva esplicito, la conservazione multi-brano e la sincronizzazione dopo nuovo login sono demandate alla Issue [#132](https://github.com/dannyb78/accordi/issues/132), fuori dal perimetro e dai criteri di accettazione M04.4.

## Rifiniture lettore · RF19 titolo #117 e allineamento Modalità canta #128

Con Node 24, `npm ci`, Chromium e `npm run test:web`, verificare ai viewport 360, 768 e 1280 px:

1. RF19: A−/A+ ridimensiona titolo, testo e accordi con lo stesso fattore; controllare almeno il passaggio 100% → 90% e la gerarchia tipografica del titolo rispetto al testo.
2. RF19: titoli lunghi, dimensioni base responsive, scala 70–150%, passo 10%, pulsanti disabilitati ai limiti, persistenza in sessionStorage durante navigazione/reload e reset in nuova sessione.
3. RF19: trasposizione e modalità canta RF22 restano operative a ogni scala; il titolo non si sovrappone e non provoca overflow orizzontale.
4. Issue #128: il pulsante Modalità canta resta allineato con il pulsante Catalogo nella barra superiore; su viewport desktop il bordo inferiore coincide con quello della riga dei controlli. A 360 px verificare l'allineamento nella riga superiore e l'assenza di spostamenti o sovrapposizioni.
5. RF22: icone nota/microfono, aria-pressed, title, sessionStorage e comportamento di nascondere/ripristinare accordi invariati.
6. Regressioni web/offline/PWA e integrità del repertorio; nessuna modifica a CRD, UUID, playlist o preferences.json. Per la sola pubblicazione Preview, i checkout applicativi in preview.yml devono puntare alla revisione testata; non cambiare trigger, dati o workflow della demo.

Le Issue #117 (RF19) e #128 (allineamento UI) e le decisioni D34/D35 restano distinte anche se le modifiche sono consegnate nella stessa PR.

### Esito collaudo automatico · PR #129 · 23 dicembre 2026

- Run iniziale [#51436025940](https://github.com/dannyb78/accordi/actions/runs/51436025940): fallimento effettivo del test di allineamento desktop; mantenuta l'asserzione e corretta la disposizione CSS.
- Run [#51437464689](https://github.com/dannyb78/accordi/actions/runs/51437464689): suite completa superata dopo la correzione del layout.
- Run finale [#51437993472](https://github.com/dannyb78/accordi/actions/runs/51437993472): suite completa superata dopo l'aggiunta del test per titolo lungo a 150% nei tre viewport.
- npm test: 15 test superati, 0 falliti. Build web e npm run test:web superati.
- Chromium: 360, 768 e 1280 px; test di scala del titolo, allineamento Modalità canta (bordo inferiore desktop e allineamento superiore mobile), overflow del titolo lungo, limiti 70–150%, sessionStorage e regressioni RF22 superati.
- Offline/PWA: nuova sessione, precache interrotto/corrotto, ripristino, navigazione e riavvio offline superati. Integrità repertorio: nessuna modifica a songs/ o song-ids.json.
- Nessun workflow di pubblicazione o deploy Preview avviato automaticamente. PR #129 integrata; le Issue #117 e #128 sono state chiuse come completate dopo il superamento della regressione. La pubblicazione Preview resta da avviare manualmente con `publish=true` e `revision` vuota.
### Pubblicazione Preview della rifinitura RF19 #117 / UI #128

Dopo l'integrazione della PR #129 su main, avviare manualmente il workflow `Preview HTTPS (repertorio pubblico di prova)` con `publish=true` e `revision` vuota. Prima dell'avvio verificare che entrambi i checkout `app` in `preview.yml` puntino al commit applicativo collaudato `7f1f39114560d0c3fca17e2e22911e2dfab2e807`. Confermare esito positivo dei job `register`, `build` e `deploy`, suite di verifica della Preview superata e URL Pages prodotto dal deploy. La Preview non deve usare il precedente pin `928ada7893d21385a1472d3a1ee1baf5d1b9f909`.
### Esito finale e integrazione · RF19 #117 / UI #128

PR [#129](https://github.com/dannyb78/accordi/pull/129) integrata in main il 23 dicembre 2026 con squash commit `5dba2f79047cf2bf4c89e1e73c527fb5b18dea81`. La run [#51440017373](https://github.com/dannyb78/accordi/actions/runs/51440017373) è terminata con successo: setup Node 24, dipendenze/Chromium, regressione applicativa, regressione web/PWA, test Chromium 360/768/1280 px e controllo integrità archivio. npm test 15/15, titolo ridimensionato e titolo lungo al 150%, allineamento Modalità canta, RF22, sessionStorage e test offline superati.

In `.github/workflows/preview.yml` entrambi i checkout `app` puntano alla revisione testata `7f1f39114560d0c3fca17e2e22911e2dfab2e807`. Il merge non ha avviato automaticamente il workflow Preview perché il trigger push è limitato a `songs/**` e `song-ids.json`. La Preview richiede un avvio manuale (`workflow_dispatch`) con `publish=true` e `revision` vuota; la pubblicazione resta in attesa di questo singolo passaggio.
## Review grafica AC00 · PR #136 · Issue #64, #85, #86, #100, #131, #134

Con Node 24, npm ci e Chromium eseguire npm test e npm run test:web. Verificare:

1. **Barra responsive e icon-only:** 360, 768 e 1280 px; i tre tab principali mantengono testo e icone; indicatore connessione, indicatore aggiornamento e Wake Lock non mostrano testo visibile. Ordine dei tre controlli a destra: connessione, aggiornamento, monitor/lucchetto. Nessun overflow e aree tattili utilizzabili.
2. **Quattro stati connessione:** online con sincronizzazione in corso (frecce animate); online aggiornato (Wi-Fi acceso); offline con repertorio locale disponibile (Wi-Fi barrato acceso); offline senza repertorio disponibile (Wi-Fi barrato con X attenuata). Tooltip e nomi accessibili coerenti. Verificare perdita/ripristino rete, cache incompleta e build HTML autonoma file:// (Wi-Fi barrato acceso perché l'archivio è incorporato).
3. **Aggiornamento PWA:** controllo all'avvio, al ritorno in foreground e ogni 60 secondi solo online/visibile; aggiornamento in installazione usa frecce animate; icona update attiva soltanto quando il worker è waiting. Nessun refresh forzato; lettore e trasposizione non vengono interrotti. Due build A/B, cache, rollback e riapertura offline.
4. **Wake Lock:** icona monitor/lucchetto ultima a destra, nessun testo visibile, tooltip e nome accessibile dinamici; evidenziazione solo quando il blocco è effettivamente acquisito. Ripetere le prove di richiesta, rifiuto, sospensione, ripresa e rilascio senza cambiare la logica.
5. **Aggiorna dati condivisi:** ospite rilegge i due JSON pubblici; amministratore rilegge i due documenti autenticati; nessun PUT, nessun salvataggio automatico o sovrascrittura bozza.
6. **Informazioni release:** revisione app, eventuale snapshot dati fallback distinto dai dati live e timestamp build UTC; metadati incorporati, disponibili offline, nessuna richiesta di rete. Verificare anche la build HTML autonoma.
7. Integrità: nessuna modifica a CRD, UUID, songs/, song-ids.json, playlists.json o preferences.json. Nessun deploy Preview automatico. I checkout app del workflow Preview e il test Preview fissato devono puntare alle revisioni collaudate.

Le Issue restano separate per tracciabilità anche se la consegna è unica. La valutazione #85 mantiene le etichette dei tab principali; la modifica icon-only riguarda soltanto i tre controlli di stato/blocco.

### Esito finale · review grafica AC00 · PR #136

La PR [#136](https://github.com/dannyb78/accordi/pull/136) è stata integrata in main con squash commit `8ba291ed56c4e51dc2bc58e8be8c927fa1db00d1`. La run finale [#51458304657](https://github.com/dannyb78/accordi/actions/runs/51458304657), sul commit candidato `ebfc34b5fbde18de65e368f113fc64b425c12b53`, ha completato con successo npm test (15/15), npm run test:web, le prove Chromium a 360/768/1280 px e il controllo che songs/ e song-ids.json non siano stati modificati. Sono stati verificati indicatore connessione a quattro stati (incluso file://), aggiornamento PWA, Wake Lock icon-only, etichetta «Aggiorna dati condivisi» per ospite/amministratore senza PUT e metadati release UTC offline. Le Issue #64, #85, #86, #100, #131 e #134 sono chiuse. Nessun deploy Preview è stato eseguito; richiede autorizzazione esplicita. Le attivazioni ravvicinate dei workflow sono registrate nella Issue [#137](https://github.com/dannyb78/accordi/issues/137), priorità alta.


## Correzione test Preview · Issue #139 · 24 dicembre 2026

La suite di pubblicazione deve distinguere le due interfacce senza indebolire le verifiche esistenti:

1. **Demo D18:** dopo apertura e reload di `/accordi/`, attendere il testo esatto «Disponibile offline»; ripetere il controllo dopo il reload offline da service worker.
2. **Preview:** dopo apertura e reload di `/accordi/preview/`, attendere `#connectionState` soltanto quando esiste e verificare che `data-state` sia `online` o `offline-ready`; usare lo stesso helper nella sessione offline.
3. **Indipendenza delle revisioni:** il file `preview.test.mjs` deve provenire da un checkout separato al valore `github.sha` della run, non dal ref dati `DATA_REF` né da uno SHA storico hard-coded. Verificare anche la sintassi con `node --check`.
4. **Copertura invariata:** mantenere test di manifest, service worker indipendenti demo/Preview, elenco UUID, preferenze, navigazione brani, trasposizione, cache offline e tre viewport 360/768/1280 px.
5. **Sicurezza pubblicazione:** la run di regressione PR non pubblica; il workflow Preview resta manuale e il job deploy resta subordinato al successo del job build.

La run [#51459371861](https://github.com/dannyb78/accordi/actions/runs/51459371861) costituisce il caso negativo di riferimento: `register` superato, `build` fallito per selettore nullo sulla demo, `deploy` saltato. La correzione si considera verificata solo dopo una nuova esecuzione completa del workflow Preview e l'esito positivo dei tre job; nessuna distribuzione viene avviata dalla PR.


### Esito regressione PR · correzione Preview #139 · PR #140

PR [#140](https://github.com/dannyb78/accordi/pull/140) integrata in main con squash commit `7d47b3c34a400a87a958534b23eeea2af79c3685`. La run automatica [#51460715826](https://github.com/dannyb78/accordi/actions/runs/51460715826) è terminata con successo sul commit candidato: checkout, determinazione ambito, setup Node 24, installazione dipendenze e Chromium, regressione applicativa, regressione web/PWA e controllo d'integrità del repertorio tutti superati. Issue #139 chiusa.

**Verifica ancora necessaria:** eseguire manualmente `Preview HTTPS (repertorio pubblico di prova)` su main con `publish=true` e `revision` vuota; controllare che `register`, `build` (incluso `node --check preview-v07.test.mjs` e l'intera suite Preview) e `deploy` terminino con successo. La PR CI non sostituisce questa verifica end-to-end e il merge non ha avviato automaticamente la pubblicazione.


## Timestamp release e regressione A/B/rollback Preview · Issue #141 · 24 dicembre 2026

1. Eseguire i build sintetici A, B e R con lo stesso valore esplicito di `APP_BUILD_TIME`; `CHORDS_RELEASE` può variare e deve modificare il service worker/versione cache come previsto.
2. Conservare il confronto byte-per-byte di tutti gli asset tra A e R, escluso soltanto `sw.js`; nessuna normalizzazione o esclusione dei bundle JS/HTML.
3. Verificare che build-preview usi il timestamp esplicito soltanto quando fornito e mantenga l'ora UTC corrente come default.
4. Nel `finally`, eliminare l'override e ripristinare `dist/preview` da sorgente con build time reale e release di pubblicazione, anche in caso di asserzione fallita.
5. Conservare prove di modifica testo, aggiunta/rimozione UUID, aggiornamento PWA, rollback, cache e indipendenza della demo; suite 360/768/1280 px e integrità del repertorio.

La run [#51461571698](https://github.com/dannyb78/accordi/actions/runs/51461571698) è il caso negativo di riferimento: `preview.test.mjs` supera tutti i viewport e 168 brani offline; il successivo `preview-update.test.mjs` fallisce al confronto A/R per il metadato di build variabile. La correzione si considera verificata solo dopo il completamento positivo del workflow Preview con register, build, tutti i test e deploy.


### Esito CI PR #142 · 24 dicembre 2026

 Esito implementazione: PR [#142](https://github.com/dannyb78/accordi/pull/142) integrata in main con squash commit `4786dd71d1e9b737cb82099be6f6794b2441a4c8`. La regressione PR [#51462446975](https://github.com/dannyb78/accordi/actions/runs/51462446975) è riuscita: installazione dipendenze/Chromium, regressione applicativa, regressione web/PWA e integrità del repertorio. La CI PR non esegue il test specifico Preview A/B/rollback; occorre confermarlo nella successiva esecuzione manuale del workflow Preview. Il test di aggiornamento/rollback con timestamp deterministico, il ripristino con timestamp reale e l'intera suite Preview restano da confermare tramite il workflow manuale; il successivo esito sarà registrato qui. Nessun deploy avviato dal merge.


## Coerenza demo D18 nella pipeline Preview · Issue #143 · 24 dicembre 2026

1. Verificare che il checkout `demo` del workflow Preview usi lo stesso commit che ha prodotto la demo D18 attualmente pubblicata; per la pubblicazione della run [#51462828669](https://github.com/dannyb78/accordi/actions/runs/51462828669), il commit è `5767ceb0b639689793f28cf6e0216a00b5e33a71`.
2. Ricostruire la demo con `prepare-release.py` e verificare `verify-demo.py` senza modifiche a file o contenuti pubblicati.
3. In `prepare-preview.py --verify-live`, conservare il confronto dell'elenco completo dei membri di `sorgenti.zip` e il confronto byte-per-byte del contenuto di ogni membro; nessuna esclusione o normalizzazione.
4. Verificare l'uguaglianza degli altri file D18 con il sito online e conservare lo ZIP online identico nel sito composto.
5. Dopo il merge, avviare manualmente Preview con `publish=true` e `revision` vuota; devono riuscire `register`, generazione e verifica demo/Preview, suite responsive/offline, test A/B/rollback, playlist, dati condivisi e infine `deploy`.

La run [#51463206995](https://github.com/dannyb78/accordi/actions/runs/51463206995) è il caso negativo di riferimento: il job `build` fallisce in `prepare-preview.py:37` perché il pin demo `8ca66a1` produce uno ZIP con membri diversi dalla D18 online generata dal commit `5767ceb`; il job `deploy` viene saltato. Issue [#143](https://github.com/dannyb78/accordi/issues/143).

### Esito implementazione · PR #144 · 24 dicembre 2026

PR [#144](https://github.com/dannyb78/accordi/pull/144) integrata in `main` con squash commit `e43faf718566547a8b72772ebf434db40cd96d7d`; Issue [#143](https://github.com/dannyb78/accordi/issues/143) chiusa. La regressione PR [#51463739360](https://github.com/dannyb78/accordi/actions/runs/51463739360) è riuscita: regressione applicativa, web/PWA e controllo d'integrità del repertorio tutti verdi. Il workflow Preview non è stato avviato dal merge perché i trigger push restano limitati a `songs/**` e `song-ids.json`. **Resta la verifica end-to-end manuale**: avviare Preview con `publish=true` e `revision` vuota e confermare la corrispondenza ZIP D18, tutte le suite, A/B/rollback e deploy. Nessuna pubblicazione è stata avviata dalla PR.


## Riproducibilità D18 · Issue #145 · 24 dicembre 2026

1. Nel workflow Demo, verificare che checkout e build siano riferiti esattamente a `github.sha`; calcolare `APP_BUILD_TIME` con `git show -s --format=%cI HEAD` e passarlo soltanto a `prepare-release.py`.
2. Nel workflow Preview, checkout D18 sullo stesso `github.sha`; calcolare con lo stesso comando il timestamp e passarlo soltanto alla ricostruzione D18. Non propagare il timestamp della demo alla build separata della Preview.
3. Non impostare `CHORDS_RELEASE` nella build D18: deve rimanere vuoto come nel workflow Demo. La versione e la cache della Preview continuano a usare l'identificatore del run.
4. Dopo il deploy Demo, verificare che Preview ricostruisca identici tutti i 10 file D18, incluso `sw.js`; per `sorgenti.zip` mantenere uguaglianza dei nomi e dei byte di ogni membro. Non introdurre eccezioni o normalizzazioni.
5. Eseguire `preview-v07.test.mjs` ai viewport 360/768/1280 px, 168 brani offline, `preview-update.test.mjs` A/B/rollback, `playlist-pwa.test.mjs` e `shared-data-pwa.test.mjs`. Verificare che il job deploy sia subordinato al successo di tutte le prove.
6. Sequenza di pubblicazione: dopo il merge, avviare manualmente Demo; attendere il completamento verde di build e deploy. Senza commit intermedi su main, avviare manualmente Preview con `publish=true` e `revision` vuota. Nessuna PR o merge deve avviare deploy automaticamente.

Caso negativo: [Preview #51464179116](https://github.com/dannyb78/accordi/actions/runs/51464179116), fallimento `prepare-preview.py:41`, `Demo D18 cambiata: sw.js`. L'esito positivo richiede il confronto completo, tutte le suite e il deploy.


### Esito CI · PR #146 · 24 dicembre 2026

PR [#146](https://github.com/dannyb78/accordi/pull/146) integrata con squash `b78848d9a38e76e93ec57d442255a085cbc18df0`. Run [#51465293457](https://github.com/dannyb78/accordi/actions/runs/51465293457) conclusa con successo: regressione applicativa, regressione web/PWA e verifica che songs/ e song-ids.json non siano stati modificati. La CI PR non riproduce il deploy D18 né l'intera pipeline Preview. Prova end-to-end ancora necessaria con Demo manuale e poi Preview manuale sullo stesso SHA `main`; controllare uguaglianza byte-per-byte dei 10 file D18, incluso `sw.js), membri e contenuti di `sorgenti.zip), test Preview 360/768/1280 px, 168 brani offline, A/B/rollback, playlist, dati condivisi e deploy.


## Dati condivisi · test PWA e coerenza UI · Issue #147 · 24 dicembre 2026

1. Il comando manuale di sincronizzazione va individuato tramite il nome accessibile approvato «Aggiorna dati condivisi»; verificare che entrambi i passaggi del test usino la stessa label, senza cambiare l'interfaccia.
2. Eseguire `node shared-data-pwa.test.mjs` con Node 24, dipendenze installate e Chromium disponibile. Il test deve completare tutte le prove a 360, 768 e 1280 px: lettura e scrittura simulate dei due JSON, doppio salvataggio, ricezione su secondo dispositivo, sincronizzazione esplicita, rifiuto di dati invalidi, conservazione dell'ultima copia e riapertura offline. Nessuna richiesta GitHub reale: tutte le chiamate API sono intercettate.
3. Il medesimo comando deve far parte della CI automatica delle PR, dopo installazione dipendenze e Chromium, non soltanto della Preview manuale.
4. Entrambi i checkout `app` in `.github/workflows/preview.yml` devono usare `${{ github.sha }}`; il checkout `test-source` usa lo stesso SHA. Il checkout `project` può invece usare il commit dati restituito da register o `DATA_REF`. Il codice applicativo/test resta così indipendente dalla revisione dati storica.
5. Il workflow Preview conserva il comando `node shared-data-pwa.test.mjs` e pubblica soltanto se tutte le suite terminano correttamente. La CI PR non effettua deploy.

Caso negativo: Preview [#51466160728](https://github.com/dannyb78/accordi/actions/runs/51466160728), timeout Playwright in `shared-data-pwa.test.mjs:179` e `:188` perché la suite cercava il nome obsoleto «Sincronizza ora». Le verifiche precedenti, inclusi i 10 file D18, 168 brani offline, A/B/rollback e playlist, erano riuscite.


### Esito CI · PR #148 · 24 dicembre 2026

PR [#148](https://github.com/dannyb78/accordi/pull/148) integrata con squash `c45b3d7d2b778202366897880736994c2d53eff8`. Run [#51467709782](https://github.com/dannyb78/accordi/actions/runs/51467709782) conclusa con successo: `npm test`, `npm run test:web`, `node shared-data-pwa.test.mjs` e controllo di integrità di `songs/` e `song-ids.json`. Il test dati condivisi ha confermato a 360, 768 e 1280 px doppio salvataggio, secondo dispositivo, sincronizzazione esplicita con label «Aggiorna dati condivisi», gestione risposta invalida e riapertura offline. La CI PR ora esegue stabilmente anche questa suite. Resta il collaudo end-to-end della pubblicazione: Demo manuale e poi Preview manuale sullo stesso SHA main, senza commit intermedi; nessun deploy è stato avviato dal merge.


## Collaudo end-to-end Preview · chiusura 24 dicembre 2026

<https://github.com/dannyb78/accordi/actions/runs/51531470396> · commit `e5002d9a0b0840790b7ce6832616248e94ed90db`.

- Demo manuale sul medesimo SHA: [run #51531181700](https://github.com/dannyb78/accordi/actions/runs/51531181700), conclusa con successo.
- Preview manuale: job `register`, `build` e `deploy` tutti conclusi con successo.
- D18: ricostruzione riproducibile e verifica `sorgenti.zip` riuscite.
- Preview: 168 brani; verifiche offline e indipendenza Demo/Preview a 360, 768 e 1280 px.
- Aggiornamento: modifica testo/nuovo UUID, rollback e cache D18 verificati. L'errore «Registro incompleto» è prodotto intenzionalmente dal caso negativo del test; la suite prosegue e termina con «Aggiornamento testo/nuovo UUID, rollback e cache D18 verificati».
- Playlist/PWA: API, worker, concorrenza, scadenza, snapshot e rollback superati ai tre viewport.
- Dati condivisi/PWA: dati indipendenti, doppio salvataggio, secondo dispositivo, errore e riapertura offline superati ai tre viewport.
- Artifact Pages caricato e deploy completato.

**Esito:** le correzioni di pipeline D40–D42 sono accettate end-to-end. Questo esito non equivale all'accettazione della revisione grafica: l'utente ha richiesto ulteriori correzioni, da specificare prima di intervenire. Per i prossimi interventi UI ripetere i test pertinenti ai controlli modificati, mantenere la regressione completa CI e il collaudo Preview; nessuna nuova pubblicazione senza autorizzazione esplicita.

## Piano test · prossima review UI responsive · Issue #150 e #151 · pianificato il 24 dicembre 2026

### Barra principale · #150
1. Verificare dimensione percepita coerente dei tre glifi, allineamento sullo stesso asse e centratura geometrica/ottica nei rispettivi contenitori.
2. Verificare il pulsante Wake Lock con area leggermente più ampia e icona monitor/lucchetto centrata; controllare che padding o dimensioni SVG/font non producano decentramenti.
3. Ripetere l'ispezione nei diversi stati connessione (quattro stati), aggiornamento disponibile/non disponibile e Wake Lock attivo/inattivo/sospeso/indisponibile: nessun salto, spostamento o variazione accidentale della centratura.
4. Verificare tooltip, nomi accessibili, target di attivazione e comportamento invariati su viewport ampi, intermedi e stretti, incluso desktop.

### Lettore responsive e modalità funzionale · #151
1. Eseguire i test di layout su una matrice rappresentativa di viewport, ad esempio 320, 360, 390, 480, 600, 768, 1024, 1280 e 1440 CSS px, con altezze/orientamenti diversi. I valori sono punti di verifica, non breakpoint prescritti; non associare le regole a marche o modelli.
2. In modalità accordi verificare che traspositore, avvio/pausa e velocità autoscroll siano visibili e funzionanti. Nei viewport stretti i comandi non devono superare due righe.
3. Verificare che il controllo velocità/autoscroll abbia larghezza contenuta, non si espanda a una riga intera e resti leggibile e utilizzabile.
4. Attivare Modalità Canta da ogni fascia di viewport: traspositore e tutti i controlli autoscroll devono scomparire; A−/A+ e testo restano disponibili.
5. Avviare l'autoscroll e poi attivare Modalità Canta: lo scorrimento automatico deve arrestarsi. Tornando alla modalità accordi non deve ripartire senza un comando esplicito.
6. Trasporre un brano, passare a Modalità Canta e tornare alla modalità accordi: la tonalità deve restare invariata e gli accordi riapparire con la trasposizione precedente.
7. Verificare che titolo, testo e accordi mantengano gerarchia e leggibilità; nessun overflow orizzontale, sovrapposizione, taglio o perdita di target accessibili.
8. Verificare desktop alla larghezza di riferimento e viewport intermedi: conservare l'organizzazione corrente, senza regressioni. Ripetere i controlli pertinenti a RF19 (titolo/testo/accordi e sessionStorage), RF22 (stato/sessione), navigazione e Wake Lock.

### Regressione e pubblicazione
Eseguire la regressione completa già prevista dalla CI PR (npm test, npm run test:web, shared-data-pwa.test.mjs e controlli d'integrità), oltre ai test browser UI estesi. Eseguire poi il collaudo Preview completo secondo il workflow previsto soltanto dopo approvazione della PR e autorizzazione esplicita alla pubblicazione. Non modificare CRD, UUID, playlist, preferenze, sincronizzazione o dati musicali.

**Stato:** piano di accettazione definito; nessun test di questa nuova UI è stato ancora eseguito perché l'implementazione non è iniziata.



## Test aggiunti per UI #150/#151 · 24 dicembre 2026

La suite browser verifica a viewport stretti, intermedi e ampi (320–1440 CSS px) che la barra comandi non superi due righe, il cursore velocità resti entro 150 px e i glifi di connessione, aggiornamento e Wake Lock siano centrati nei rispettivi contenitori. La transizione a Modalità Canta viene provata mentre l'autoscroll è attivo: traspositore, pulsante Avvia/Pausa e cursore velocità scompaiono e lo scorrimento si arresta; tornando alla modalità accordi i comandi ricompaiono senza riavvio automatico. La regressione esistente continua a verificare trasposizione, font, testo/accordi, navigazione e PWA. Esito da registrare dopo CI.


## Verifica Issue #154 · rinomina raccolta corrente · 24 dicembre 2026

- Caricare `collections.json` e verificare che contenga una sola raccolta.
- Verificare etichetta esatta «coro Palazzaccio», `collectionId` invariato `e30de93f-54af-498e-9038-b7e550426937` e radice `.`.
- Eseguire `npm test`: il test del manifesto verifica etichetta, identità, catalogo generato e coerenza degli indici.
- Verificare integrità di `songs/` e `song-ids.json`; nessuna variazione a CRD/UUID.
- Confermare che la Preview continui a ricevere una sola raccolta e che il controllo restrittivo in `build-preview.mjs` resti invariato.

**Perimetro sospeso:** nessuna seconda raccolta viene creata o abilitata. La ripresa della multi-raccolta richiede revisione esplicita e collaudo prima della pubblicazione.

### Esito correzione responsive #150/#151

Il primo run [#51549069539](https://github.com/dannyb78/accordi/actions/runs/51549069539) ha fallito a 320 px per tre righe. La correzione candidata passa da flex-wrap a griglia a due colonne; la suite verifica il massimo di due righe da 320 a 740 px e mantiene il limite della barra velocità solo nei viewport stretti. La verifica del desktop non viene vincolata a una larghezza fissa del controllo. Esito da aggiornare dopo CI.


## Stato sospeso · review UI #150/#151 e rinomina #154 · 24 dicembre 2026

La PR #153 resta aperta e non integrata. Ultimo run CI verificato: [#51568108959](https://github.com/dannyb78/accordi/actions/runs/51568108959), fallito in `web.test.mjs` all'attesa `scrollY > 0` a 768 px. La correzione candidata successiva (commit `9274a43e23054f6d75e4049e834b0bebd07b1066`) aggiunge spazio verticale controllato alla fixture prima del test autoscroll, ma non è ancora stata verificata da una nuova CI: non segnare il test come superato.

Alla ripresa, eseguire una revisione completa prima di altre modifiche:
1. Controllare l'intero `web.test.mjs` e le fixture per ogni viewport; le condizioni di scroll devono essere garantite dal contenuto di test, non dalla fortuna del layout.
2. Verificare che ogni interazione sia coerente con lo stato UI: i controlli nascosti in Modalità Canta non devono essere cliccati; al ritorno ad Accordi devono ricomparire senza riavvio autoscroll.
3. Verificare due righe nei viewport stretti, centratura effettiva di tutte le icone visibili, nessun overflow e nessuna regressione desktop/intermedia.
4. Ripetere test di RF19, RF22, trasposizione, autoscroll, navigazione, PWA/offline e le suite già previste dalla CI.
5. Ottenere CI completa verde e collaudo; non avviare Preview/Demo o deploy senza autorizzazione esplicita.

La rinomina della raccolta «coro Palazzaccio» è candidata nel branch PR #153 soltanto: verificare label, collectionId, root e catalogo senza alterare CRD/UUID/playlist/preferenze. La multi-raccolta rimane sospesa e non va creata/attivata una seconda raccolta. Prima di pubblicare qualunque aggiornamento dell'app, discutere nuovamente con l'utente il perimetro delle raccolte.

**Stato:** sospeso su richiesta dell'utente fino a una sessione successiva, non prima del 27 dicembre 2026. Nessuna accettazione, merge o pubblicazione.

## Ripresa PR #153 · verifica completa Modalità Canta e responsive · 24 dicembre 2026

La suite browser copre viewport 320, 360, 390, 480, 600, 768, 1024, 1280 e 1440 px. Per ciascun viewport verifica centratura delle icone visibili, layout della barra, titolo lungo, dimensionamento font, trasposizione e transizioni Accordi/Canta. In Modalità Canta devono risultare nascosti `#play`, `.transpose-control`, il cursore velocità e `#speedReset`; A−/A+ e il testo restano disponibili. L'autoscroll viene avviato prima del cambio modalità e deve risultare fermo subito dopo. Al ritorno in modalità accordi i controlli ricompaiono, la tonalità è conservata e l'autoscroll non riparte automaticamente.

**Esito CI #51611749708:** verde; regressione applicativa, web/PWA, dati condivisi/PWA e integrità del repertorio superate. Rimane il collaudo visivo della Preview prima del merge. La rinomina raccolta resta nel branch; discutere le raccolte prima della pubblicazione definitiva.

## I01.4 - Regressione locale candidato PR #153

Ambiente: Windows, Node 24.22.3, npm 11.19.1,
Chromium compatibile tramite variabile CHROMIUM.
OpenSSL 4.1.0 fornito da Git per Windows.

- npm test: 15/15; 169 sorgenti a 360/768/1280 px.
- web.test.mjs: 12/12 viewport, 320/360/390/480/600/
  768/899/900/901/1024/1280/1440 CSS px.
- Verificati massimo due righe Accordi, una riga Canta,
  assenza di sovrapposizioni e overflow dei controlli.
- Avvia compatto: soglia automatica 100 px.
- Tolleranza allineamento desktop: 1 CSS px.
- update.test.mjs: aggiornamento, cache e rollback OK.
- Normalizzazione separatori dei percorsi in web.test.mjs.
- Collaudo visivo locale a 320 e 400 px positivo.
- shared-data-pwa.test.mjs: timeout Service Worker.
  Timeout analogo riprodotto sulla baseline b435735.
- playlist-pwa.test.mjs: timeout in open().
- multi-web.test.mjs: confronto binario A/rollback fallito.
  Cause degli ultimi tre esiti non accertate.
- Warning Vite chunk superiore a 500 kB non bloccante.

Nessuna asserzione funzionale disattivata.
Regressione obbligatoria non ancora conclusa.
Verificare il candidato effettivo in CI Linux e ripetere
le integrazioni residue prima dell'accettazione.
Collaudo HTTPS reale ancora pendente.
Nessun deploy autorizzato.


### I01.4-I01.5 - Esiti finali del candidato

Baseline: b435735b66652c8d67a7b20ec5369d5ffd47f088
Candidato: 2b5b7d9ae7ac813cf91a21d7eaa3ce44e2390418

CI Linux, run 51699415493:
- Regressione applicativa: OK.
- Regressione web e PWA: OK.
- Regressione dati condivisi e PWA: OK.
- Integrita repertorio: OK.
- Nessuno step di test saltato.

Confronto Windows baseline/candidato:
- shared-data-pwa: timeout 6000 ms in entrambi;
  superato nella CI Linux.
- playlist-pwa: timeout 6000 ms, open 108:331,
  chiamante 131:13, in entrambi.
- multi-web: AssertionError false !== true,
  buildAll 67:14, in entrambi.

Le ultime due suite non sono dichiarate superate.
Causa precisa non accertata. Nessuna modifica alle
asserzioni per aggirare gli errori.

Collaudo HTTPS locale su Motorola Edge 60 Neo:
- Preview completa, 169 brani, playlist e preferenze.
- Certificato attendibile e Service Worker funzionante.
- Wake Lock effettivo oltre il timeout dello schermo.
- Indicatori, controlli, trasposizione, font e autoscroll OK.
- Modalita Canta, navigazione e orientamento OK.
- Playlist consultabili e preferenze ripristinate.
- Riapertura offline e consultazione brani OK.
- Etichetta coro Palazzaccio verificata negli screenshot.
- Esito finale: 20/20 verifiche positive.
- Nessuna scrittura remota durante il collaudo.

Ambiente HTTPS temporaneo rimosso dopo il test.
Nessun deploy pubblico.
Impaginazione transitoria accettata da Daniele.


## RF06 · D56 · Issue #172

In `music.ts`, `shift()` normalizza esclusivamente le note generate da trasposizioni non nulle: B# → C, E# → F, Cb → B, Fb → E, sia fondamentale sia basso musicale. Suffissi, slash numerici, grammatica, CRD e grafia originale a zero restano invariati. La scelta di leggibilità sostituisce il precedente atteso C#7/E#; nessuna inferenza della tonalità.

`npm test` include in `test.mjs` 525 combinazioni (21 grafie × 25 trasposizioni da −12 a +12), confronto della classe di altezza con tabella indipendente, ripristino esatto a zero e assenza delle quattro grafie per trasposizioni non nulle. Casi mirati: suffissi m7, sus4, add9, slash numerici e musicali, regressione B7/D# +2 → C#7/F. Ripetere regressione web/PWA, preferenze condivise e integrità repertorio tramite CI esistente; coordinare con AC02/I04. Collaudo AC03/AC00 già concluso sul candidato `50f697ce110035a2463e1ffe177ab12bad63ac42` (PR #183): il brano effettivo è Gloria (Buttazzo), non Gloria del Gen. CI 51799029739 positiva; Daniele ha confermato il collaudo locale Windows e i cinque controlli visivi, compreso D# → C a −3 e ripristino a zero. Accettazione tecnica e funzionale AC00 del 26 dicembre 2026 acquisita.

I04.3: riportati sul branch AC02 i blob esatti di `music.ts` e `test.mjs` dal candidato accettato, senza modifiche aggiuntive; baseline dei tre file coincidente con quella della PR. Verifica diretta AC02 su copia isolata: TypeScript strict e 525 combinazioni/casi mirati estratti da `test.mjs` positivi. Suite integrata e PK13 ancora da eseguire sul nuovo candidato, nessun nuovo collaudo musicale reale dichiarato. PR #183 resta aperta; nessun merge main o deploy autorizzato.

I04.4: conferma automatica Windows sul checkpoint `bda463922faf2767eba03d6084ef94d63eaf94fb`: 525 combinazioni D56 positive, 172 sorgenti per ciascuno dei tre viewport (516 verifiche), dieci gruppi di regressione positivi, incluso PK13 funzionale sul candidato 87dc5f4. Dettagli, limiti del cleanup e criteri residui in [consolidamento M02](20_consolidamento_m02.md#i044i045--regressione-integrata-e-raccordo-ac00--27-dicembre-2026). Non ripetere il collaudo funzionale D56 già accettato salvo regressione; PR #183 resta aperta fino al coordinamento AC00.
