# 07 · Piano di collaudo

## Applicabilità corrente

Le verifiche correnti utilizzano la PWA ufficiale o fixture isolate secondo README e D45. Demo/Preview e HTML autonomo sono dismessi: le sezioni che li citano sono evidenze storiche, non comandi da eseguire. Trasferimento delle verifiche pertinenti alla PWA: docs/22_dismissione_legacy.md. Criteri repertorio, packaging e regressioni M02: docs/20_consolidamento_m02.md e docs/21_repertorio.md. Nessuna riduzione della copertura. D57–D60: criteri funzionali in docs/05_decisions.md, contratti D58/D60 e dettaglio test da ratificare prima dello sviluppo.

[Registro integrale precedente](https://github.com/dannyb78/accordi/blob/31c2635c48baff821620eeb617c35218004323f9/docs/07_test_plan.md).


> Fonte storica integrale (incluse evidenze, procedure e casi negativi): [baseline 370aedc](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/07_test_plan.md). Lo storico non costituisce un nuovo mandato. Stato corrente: [STATUS](STATUS.md).

Il piano mantiene tutti i criteri di regressione: quelli specifici di M02 sono nel [piano operativo](20_consolidamento_m02.md). Le procedure relative alla distribuzione doppia restano necessarie finché questa è operativa; non utilizzare pin o comandi di deploy storici come mandato. Test eseguiti e prove richieste sono distinti; nessun esito nuovo è implicito.

Per gli spostamenti confrontare numero, nomi relativi, modalità e SHA dei blob. Per il prototipo scegliere 10–15 brani con casi comuni e difficili e registrare commit, dispositivo, risultato atteso, osservato e anomalie.

| Ingresso | +2 semitoni | Controllo |
|---|---|---|
| D/F# | E/G# | Fondamentale e basso |
| G/B | A/C# | Alterazione del basso |
| B7/D# | C#7/E# | Criterio storico pre-D56; vedere nota sotto |
| F6/9 | G6/9 | Suffisso invariato |
| B7/4 | C#7/4 | Nessun basso numerico |

D56: il candidato #183 già accettato prevede per fondamentale e basso B#→C, E#→F, Cb→B, Fb→E a trasposizione non zero (quindi B7/D# +2 → C#7/F dopo integrazione). D56 integrata in I04: il criterio vigente è quello normalizzato. Preservare altezza, suffissi, bassi numerici e originali a zero. Le 525 combinazioni sono state riportate positive sul candidato; il caso effettivo Gloria (Buttazzo) è stato riprodotto e collaudato con esito positivo. Verificare secondo [STATUS](STATUS.md).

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

## Regressione e riproducibilità
1. Eseguire npm ci e npm test. Tre test del catalogo, confronto di 168 sorgenti a ciascuna larghezza (360, 768, 1280 px), avvio offline, sostituzione e ripristino. SHA-256 invariati per HTML autonomo rispetto alla copia di controllo, CRD e registro prima e dopo le prove. Distinguere Wake Lock nativo e simulato; un rifiuto della richiesta nativa in headless non equivale a prova fisica.
2. Eseguire npm run test:web sotto /accordi/ su loopback. Manifest, icone, lettore, cache, errori di trasferimento e integrità, riavvio a server spento, due schede, aggiornamento alla riconnessione, rollback A/B/A e cache estranea.
3. Ripetere npm run build:web e confrontare gli SHA-256 dei file in dist-web/. Ripetere in una directory senza songs/, song-ids.json e vite.config.mjs, copiando solo package.json, package-lock.json, web/, sorgenti TypeScript, index.html, style.css e build-web.mjs con npm ci. I confronti storici sono riportati nella baseline; il numero effettivo di asset deve corrispondere al candidato.
Evidenza pregressa M06, non un test nuovo: [storico L39–47](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/07_test_plan.md#L39-L47).

## v0.6a M01 · #43

Con Node 24, npm ci e CHROMIUM disponibile eseguire npm test e npm run test:web. collections.test.mjs crea due raccolte temporanee, verifica la build Vite, il riferimento composto a parità di UUID, percorso e titolo, sorgenti distinte, riordino, rinomina e cambio radice, aggiunta, ritiro, raccolta vuota e configurazioni errate. Verificare anche la corrispondenza fra manifesto e indici.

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
La build locale separata e il pacchetto combinato sono descritti in 15_pages.md. Eseguire preview.test.mjs sulla directory combinata e sul commit dati selezionato. Aprire la demo prima della Preview e verificare controller e cache separati, tutti gli UUID e aperture offline a 360/768/1280 px. Eseguire preview-update.test.mjs con il percorso dati e la demo locale per la modifica e aggiunta sintetiche, rifiuto del registro incompleto, persistenza ID e rollback. Il dispositivo fisico verifica installazione, Wake Lock, Indietro e aggiornamenti sulla Preview pubblicata. #46/#57 già chiuse; ripetere ove pertinente prima di nuove pubblicazioni.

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

## RF19 · Dimensione caratteri nel lettore · #110

Con Node 24, npm ci e Chromium eseguire npm test e npm run test:web. A 360, 768 e 1280 px verificare:
1. I comandi A− e A+ compaiono solo nella barra del lettore, con nomi accessibili e focus visibile.
2. Default 100%; ogni pressione varia del 10%. Entrambi testo e accordi cambiano nella stessa proporzione, senza alterare la trasposizione o la modalità canta.
3. Limite minimo 70% e massimo 150%; il pulsante che porterebbe oltre il limite è disabilitato.
4. La scala scelta resta in sessionStorage durante navigazione tra brani e catalogo e dopo reload nella stessa scheda. Una nuova sessione parte da 100%.
5. Offline/PWA, autoscroll, ritorno al catalogo e regressioni RF22/RF24 continuano a funzionare. Nessuna modifica a CRD, UUID, playlist o preferences.json.

## RF19 · Rifinitura titolo nel ridimensionamento · #117

I controlli A−/A+ devono applicare la scala anche al titolo del brano, mantenendolo visivamente distinto e proporzionato rispetto al testo e agli accordi. Verificare titoli lunghi e gerarchia tipografica ai viewport 360, 768 e 1280 px; controllare i limiti 70–150%, passo 10%, persistenza sessionStorage, nuova sessione, trasposizione, modalità canta RF22 e regressioni web/offline/PWA. Nessuna preferenza permanente o modifica ai dati musicali.

## CI e ottimizzazione
- D32/D33: confronto Git con fallback prudenziale, esclusione sole modifiche Markdown sotto docs/; PR miste e dispatch manuale eseguono regressione completa. Lo step di classificazione deve gestire esplicitamente un errore di `git diff`: racchiudere il comando in `if ! ...; then`, impostare `run_tests=true` e uscire dallo step con successo. È necessario perché il runner usa Bash con `-e`; senza la condizione il job terminerebbe prima di poter scegliere la regressione completa. Un elenco vuoto resta anch'esso prudenzialmente classificato come regressione completa. La modifica è inclusa nel follow-up PR #123.
## CI · Filtro trigger PR documentali · D33 / #125

Verifica della configurazione `.github/workflows/test-pr.yml`:
1. `pull_request` verso `main` ignora esclusivamente `docs/*.md` e `docs/**/*.md`; una PR composta solo da tali file non crea una run GitHub Actions.
2. Una PR con almeno un file non ignorato (inclusi PR miste docs + codice/configurazione/workflow) avvia il workflow e mantiene la regressione completa.
3. Una modifica a `.github/workflows/test-pr.yml` non è ignorata e attiva quindi il workflow.
4. `workflow_dispatch` resta definito separatamente e non è soggetto a `paths-ignore`; l'esecuzione manuale forza sempre `run_tests=true`.
5. Il controllo interno D32 resta presente come difesa aggiuntiva.

Nota operativa: l'assenza di una run per PR solo documentali significa anche assenza del check `test` su quelle PR. È appropriato per la configurazione attuale, verificata senza branch protection né rulesets che rendano quel check obbligatorio. Se in futuro verrà introdotta una protezione che richiede `test`, riesaminare questa scelta prima di renderla attiva.
- D45: criteri T01–T14 nel [piano M02](20_consolidamento_m02.md), nessuna copertura ridotta, test saltato non equivale a successo.
- #98: mantenere le verifiche multidispositivo, offline, conflitto, risposta persa, scadenza, rollback e integrità cache. Misurare dopo M02; storico profilazione [storico L138–170](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/07_test_plan.md#L138-L170).

## Dati condivisi M04.4
- I due commit consecutivi su `preferences.json` non hanno generato run push. Il trigger `song-ids.json` e `workflow_dispatch` risultano configurati, ma non è stata eseguita una prova dinamica dedicata a `song-ids.json`.
- Offline: il passaggio offline termina la sessione; le modifiche non salvate restano temporanee e la navigazione fuori dal brano le scarta. Nessun token persistito e nessuna scrittura server offline.
- La persistenza delle bozze offline dopo Salva esplicito, la conservazione multi-brano e la sincronizzazione dopo nuovo login sono demandate alla Issue [#132](https://github.com/dannyb78/accordi/issues/132), fuori dal perimetro e dai criteri di accettazione M04.4.
Verificare nessun workflow push per modifiche ai soli JSON, sync tra dispositivi, invio manuale autorizzato; trigger songs/** storicamente collaudato, song-ids.json senza prova dinamica dedicata. #163 resta aperta, non assumere il buon funzionamento corrente. [storico L219–225](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/07_test_plan.md#L219-L225)

## Rifiniture lettore · RF19 titolo #117 e allineamento Modalità canta #128

Con Node 24, `npm ci`, Chromium e `npm run test:web`, verificare ai viewport 360, 768 e 1280 px:

1. RF19: A−/A+ ridimensiona titolo, testo e accordi con lo stesso fattore; controllare almeno il passaggio 100% → 90% e la gerarchia tipografica del titolo rispetto al testo.
2. RF19: titoli lunghi, dimensioni base responsive, scala 70–150%, passo 10%, pulsanti disabilitati ai limiti, persistenza in sessionStorage durante navigazione/reload e reset in nuova sessione.
3. RF19: trasposizione e modalità canta RF22 restano operative a ogni scala; il titolo non si sovrappone e non provoca overflow orizzontale.
4. Issue #128: verificare l'allineamento, le sovrapposizioni e la conformità al layout successivamente ratificato in D52–D55 (Canta ultimo comando musicale).
5. RF22: icone nota/microfono, aria-pressed, title, sessionStorage e comportamento di nascondere/ripristinare accordi invariati.
6. Regressioni web/offline/PWA e integrità del repertorio; nessuna modifica a CRD, UUID, playlist o preferences.json. Per la sola pubblicazione Preview, i checkout applicativi in preview.yml devono puntare alla revisione testata; non cambiare trigger, dati o workflow della demo.

Le Issue #117 (RF19) e #128 (allineamento UI) e le decisioni D34/D35 restano distinte anche se le modifiche sono consegnate nella stessa PR.

## Review grafica AC00 · PR #136 · Issue #64, #85, #86, #100, #131, #134

Con Node 24, npm ci e Chromium eseguire npm test e npm run test:web. Verificare:

1. **Barra responsive e icon-only:** 360, 768 e 1280 px; i tre tab principali mantengono testo e icone; indicatore connessione, indicatore aggiornamento e Wake Lock non mostrano testo visibile. Ordine dei tre controlli a destra: connessione, aggiornamento, monitor/lucchetto. Nessun overflow e aree tattili utilizzabili.
2. **Quattro stati connessione:** online con sincronizzazione in corso (frecce animate); online aggiornato (Wi-Fi acceso); offline con repertorio locale disponibile (Wi-Fi barrato acceso); offline senza repertorio disponibile (Wi-Fi barrato con X attenuata). Tooltip e nomi accessibili coerenti. Verificare perdita/ripristino rete, cache incompleta e build HTML autonoma file:// (Wi-Fi barrato acceso perché l'archivio è incorporato).
3. **Aggiornamento PWA:** controllo all'avvio, al ritorno in foreground e ogni 60 secondi solo online/visibile; aggiornamento in installazione usa frecce animate; icona update attiva soltanto quando il worker è waiting. Nessun refresh forzato; lettore e trasposizione non vengono interrotti. Due build A/B, cache, rollback e riapertura offline.
4. **Wake Lock:** icona monitor/lucchetto ultima a destra, nessun testo visibile, tooltip e nome accessibile dinamici; evidenziazione solo quando il blocco è effettivamente acquisito. Ripetere le prove di richiesta, rifiuto, sospensione, ripresa e rilascio senza cambiare la logica.
5. **Aggiorna dati condivisi:** ospite rilegge i due JSON pubblici; amministratore rilegge i due documenti autenticati; nessun PUT, nessun salvataggio automatico o sovrascrittura bozza.
6. **Informazioni release:** revisione app, eventuale snapshot dati fallback distinto dai dati live e data build (timestamp UTC storico; M02 richiede versione, build e data); metadati incorporati, disponibili offline, nessuna richiesta di rete. Verificare anche la build HTML autonoma.
7. Integrità: nessuna modifica a CRD, UUID, songs/, song-ids.json, playlists.json o preferences.json. Nessun deploy Preview automatico. I checkout app del workflow Preview e il test Preview fissato devono puntare alle revisioni collaudate.

Le Issue restano separate per tracciabilità anche se la consegna è unica. La valutazione #85 mantiene le etichette dei tab principali; la modifica icon-only riguarda soltanto i tre controlli di stato/blocco.

## Pipeline Demo/Preview fino alla migrazione
I casi specifici D38–D43 rimangono riferimenti di regressione fino alla dismissione autorizzata; eseguire le procedure in funzione della revisione effettiva, non riprodurre vecchi pin o deploy senza autorizzazione. Criteri e casi negativi: [D38–D39](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/07_test_plan.md#L276-L311), [D40–D41](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/07_test_plan.md#L312-L343), [D42](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/07_test_plan.md#L344-L359). Chiusura end-to-end storica [storico L360–373](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/07_test_plan.md#L360-L373). Criteri V08 e RP/IDB/CMP nel piano M02 per nuova architettura.

## Dati condivisi · test PWA e coerenza UI · Issue #147 · 24 dicembre 2026

1. Il comando manuale di sincronizzazione va individuato tramite il nome accessibile approvato «Aggiorna dati condivisi»; verificare che entrambi i passaggi del test usino la stessa label, senza cambiare l'interfaccia.
2. Eseguire `node shared-data-pwa.test.mjs` con Node 24, dipendenze installate e Chromium disponibile. Il test deve completare tutte le prove a 360, 768 e 1280 px: lettura e scrittura simulate dei due JSON, doppio salvataggio, ricezione su secondo dispositivo, sincronizzazione esplicita, rifiuto di dati invalidi, conservazione dell'ultima copia e riapertura offline. Nessuna richiesta GitHub reale: tutte le chiamate API sono intercettate.
3. Il medesimo comando deve far parte della CI automatica delle PR, dopo installazione dipendenze e Chromium, non soltanto della Preview manuale.
4. Finché operativa la doppia distribuzione, entrambi i checkout `app` in `.github/workflows/preview.yml` devono usare `${{ github.sha }}`; il checkout `test-source` usa lo stesso SHA. Il checkout `project` può invece usare il commit dati restituito da register o `DATA_REF`. Il codice applicativo/test resta così indipendente dalla revisione dati storica.
5. Il workflow Preview conserva il comando `node shared-data-pwa.test.mjs` e pubblica soltanto se tutte le suite terminano correttamente. La CI PR non effettua deploy.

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

## Verifica Issue #154 · rinomina raccolta corrente · 24 dicembre 2026

- Caricare `collections.json` e verificare che contenga una sola raccolta.
- Verificare etichetta esatta «coro Palazzaccio», `collectionId` invariato `e30de93f-54af-498e-9038-b7e550426937` e radice `.`.
- Eseguire `npm test`: il test del manifesto verifica etichetta, identità, catalogo generato e coerenza degli indici.
- Verificare integrità di `songs/` e `song-ids.json`; nessuna variazione a CRD/UUID.
- Confermare che la Preview continui a ricevere una sola raccolta e che il controllo restrittivo in `build-preview.mjs` resti invariato.

**Perimetro sospeso:** nessuna seconda raccolta viene creata o abilitata. La ripresa della multi-raccolta richiede revisione esplicita e collaudo prima della pubblicazione.

## I01 · Criteri finali da preservare
La suite browser copre viewport 320, 360, 390, 480, 600, 768, 899, 900, 901, 1024, 1280 e 1440 px. Per ciascun viewport verifica centratura delle icone visibili, layout della barra, titolo lungo, dimensionamento font, trasposizione e transizioni Accordi/Canta. In Modalità Canta devono risultare nascosti `#play`, `.transpose-control`, il cursore velocità e `#speedReset`; A−/A+ e il testo restano disponibili. L'autoscroll viene avviato prima del cambio modalità e deve risultare fermo subito dopo. Al ritorno in modalità accordi i controlli ricompaiono, la tonalità è conservata e l'autoscroll non riparte automaticamente.
Breakpoint candidato 900 CSS px; Avvia compatto (soglia test 100 px), tolleranza allineamento desktop 1 CSS px. Massimo due righe Accordi, una Canta, nessun overflow o sovrapposizione. La fixture deve garantire overflow prima di provare scroll; mai cliccare controlli nascosti o indebolire asserzioni.
I01 accettata: evidenze storiche, confronto Windows/Linux e collaudo 20/20 [storico L441–510](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/07_test_plan.md#L441-L510) e [STATUS](STATUS.md).

## Archivio delle evidenze
- RF01/RF02/RF13/RF14, M06 e multi: [storico L1–76](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/07_test_plan.md#L1-L76).
- Add/sus, RF22/RF24/RF19: [storico L77–137](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/07_test_plan.md#L77-L137).
- Profilazione e CI D32/D33: [storico L138–218](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/07_test_plan.md#L138-L218).
- M04.4, UI e pipeline D38–D43: [storico L219–374](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/07_test_plan.md#L219-L374).
- I01 review, sospensione superata e collaudi: [storico L375–510](https://github.com/dannyb78/accordi/blob/370aedc169d4f3985b3bf2bb11fca781e20b987d/docs/07_test_plan.md#L375-L510).

## RF06 · D56 · Issue #172

In `music.ts`, `shift()` normalizza esclusivamente le note generate da trasposizioni non nulle: B# → C, E# → F, Cb → B, Fb → E, sia fondamentale sia basso musicale. Suffissi, slash numerici, grammatica, CRD e grafia originale a zero restano invariati. La scelta di leggibilità sostituisce il precedente atteso C#7/E#; nessuna inferenza della tonalità.

`npm test` include in `test.mjs` 525 combinazioni (21 grafie × 25 trasposizioni da −12 a +12), confronto della classe di altezza con tabella indipendente, ripristino esatto a zero e assenza delle quattro grafie per trasposizioni non nulle. Casi mirati: suffissi m7, sus4, add9, slash numerici e musicali, regressione B7/D# +2 → C#7/F. Ripetere regressione web/PWA, preferenze condivise e integrità repertorio tramite CI esistente; coordinare con AC02/I04. Collaudo AC03/AC00 già concluso sul candidato `50f697ce110035a2463e1ffe177ab12bad63ac42` (PR #183): il brano effettivo è Gloria (Buttazzo), non Gloria del Gen. CI 51799029739 positiva; Daniele ha confermato il collaudo locale Windows e i cinque controlli visivi, compreso D# → C a −3 e ripristino a zero. Accettazione tecnica e funzionale AC00 del 26 dicembre 2026 acquisita.

I04.3: riportati sul branch AC02 i blob esatti di `music.ts` e `test.mjs` dal candidato accettato, senza modifiche aggiuntive; baseline dei tre file coincidente con quella della PR. Verifica diretta AC02 su copia isolata: TypeScript strict e 525 combinazioni/casi mirati estratti da `test.mjs` positivi. Suite integrata e PK13 ancora da eseguire sul nuovo candidato, nessun nuovo collaudo musicale reale dichiarato. PR #183 resta aperta; nessun merge main o deploy autorizzato.

I04.4: conferma automatica Windows sul checkpoint `bda463922faf2767eba03d6084ef94d63eaf94fb`: 525 combinazioni D56 positive, 172 sorgenti per ciascuno dei tre viewport (516 verifiche), dieci gruppi di regressione positivi, incluso PK13 funzionale sul candidato 87dc5f4. Dettagli, limiti del cleanup e criteri residui in [consolidamento M02](20_consolidamento_m02.md#i044i045--regressione-integrata-e-raccordo-ac00--27-dicembre-2026). Non ripetere il collaudo funzionale D56 già accettato salvo regressione; PR #183 chiusa senza merge duplicato in M03.3; #172 chiusa in M03.4.


D56 accettata e integrata in I04; evidenze finali nel registro M02. Nessun nuovo test eseguito per questa razionalizzazione.
