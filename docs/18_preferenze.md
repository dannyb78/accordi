# v0.7 · Preferenze condivise per brano (RF12 e RF23)

D22 approvata da Daniele il 23 dicembre 2026. RF12 [#22](https://github.com/dannyb78/accordi/issues/22), alta: tonalità condivisa sincronizzata fra dispositivi. RF23 [#67](https://github.com/dannyb78/accordi/issues/67), bassa non bloccante: velocità autoscroll, Salva e conferma all'uscita. Lettura pubblica, scrittura solo amministratore D21; modifiche ospite temporanee. Nessuna modifica CRD. Login, ruoli e preferenze individuali rinviati.

## M01 · AC02

Verificare riuso dell'architettura playlist: documento JSON pubblico separato (preferences.json candidato), riferimento composto collectionId/songId, revisione SHA, validazione, trasporto con allowlist fissa, sessione PAT in memoria massimo 8 ore, nessun ampliamento permessi. Definire offset in semitoni, velocità, valori assenti/reset, effetti di modifiche alla sorgente, riferimenti obsoleti, conflitti, errori, perdita risposta e assenza di scritture automatiche. Definire snapshot coerente con catalogo e playlist, lettura offline, aggiornamento della sessione dopo salvataggio confermato e propagazione agli altri dispositivi dopo build/aggiornamento PWA. Proporre estensione trigger dati senza attivarla. Nessun dato personale o credenziale nel JSON. Predisporre separazione concettuale fra valori originali, condivisi, futuri individuali e temporanei senza implementare login o multiutenza. Prove sintetiche; nessun deploy, PAT reale, scrittura reale o modifica workflow senza consenso specifico. Presentare contratto e criteri ad AC00.

## M02 · AC01

Dopo accettazione M01, definire schema, validazione condivisa, documento iniziale vuoto, fixture sintetiche e contratto AC03/AC02. Preservare CRD, UUID e playlist.

## M03 · AC03

Integrare nel lettore ripristino delle preferenze e salvataggio esplicito secondo M01/M02. RF23: velocità ripristinata senza avvio scorrimento; comando Salva abilitato solo per differenze; richiesta Salva / Non salvare / Annulla durante navigazione interna con modifiche non salvate, incluso cambio brano playlist e Indietro. Annulla conserva lettura, Non salvare mantiene preferenze precedenti, Salva continua solo se confermato; errori/offline non perdono la bozza. Chiusura forzata della PWA non garantisce prompt personalizzato. Preservare comandi lettore e navigazione, permessi e gestione multiraccolta. Se RF23 risulta più complessa, completare prima RF12.

## M04 · AC02 e AC00

Regressioni 360/768/1280, omonimi, ripetizioni, ritiri e rinomine; due dispositivi, conflitti, errori, offline, logout e isolamento credenziali e integrità dati/cache. Prove sintetiche prima; collaudo reale e nuovo deploy soltanto previa autorizzazione. Preservare Preview v0.6b, D18, automazione di brani e playlist, registri e CRD. AC00 accetta #22 al termine; #67 separata finché non soddisfatta.

## Contratto M01 proposto ad AC00 · base 4eeef4c

D22 prevale sulla nota storica di riservatezza in 17_playlist. Un solo documento e una sola operazione per i due valori. RF12 resta consegnabile da sola se la gestione dell'uscita RF23 richiede più lavoro. Nessuna attivazione in M01.

### AC01 · dati e risoluzione

Proposta per M02, da formalizzare con schema e fixture. File radice `preferences.json`, vuoto valido `{"version":1,"preferences":[]}`. Esempio sintetico con impronta illustrativa

```json
{"version":1,"preferences":[{"collectionId":"ab8e89d2-8cf0-4c65-a7a2-cab467ad896c","songId":"d3471753-ddbe-432c-9633-19ee93ed03ae","sourceSha256":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","transpose":-2,"scrollPxPerSecond":35}]}
```

- Una voce per coppia UUID valida secondo AC01. Vietati duplicati, chiavi extra, null, conversioni implicite, versioni ignote, dati personali e segreti. Almeno un valore musicale. Interi negli intervalli del lettore main.ts e index.html, trasposizione relativa all'originale da −12 a +12 inclusi senza riduzione modulo 12, velocità da 5 a 90 px CSS/s. Assenza significa rispettivamente 0 e 28. In scrittura omettere il campo riportato al valore originale ed eliminare la voce all'ultimo reset. Preservare gli altri campi musicali e le altre coppie, anche se RF23 è rinviata.
- Proposta conservativa da accettare con M01. La build calcola SHA-256 dei byte CRD per coppia, 64 cifre esadecimali minuscole, senza percorso. Salvare l'impronta della sorgente effettivamente letta. Distinta dallo SHA Git del JSON. Rinomina a identità e byte invariati conserva entrambi i valori. Nuovo ID, ritiro o coppia assente non ereditano nulla per titolo o percorso. Conservare riferimenti obsoleti senza applicarli né eliminarli automaticamente. Se la stessa coppia riappare con identici byte torna valida.
- Impronta diversa sospende entrambi i valori, anche dopo semplici correzioni di testo o fine riga. Avvisare l'amministratore, consentire confronto, riconferma esplicita sul nuovo testo o rimozione. Mai aggiornare l'impronta delle altre voci. Una scrittura da una vecchia build resta associata ai vecchi byte e non si applica al nuovo testo. Il controllo SHA del JSON da solo non rileva variazioni CRD.
- Fornire funzioni pure condivise per validare il documento, risolvere per coppia e impronta (assente, valida, da rivedere, ritirata), preparare una copia aggiornata o rimossa e rilevare operazioni senza effetto. Stesso esito in build, lettore e scrittura. Nessun campo preferenze nei CRD, registri o playlist.

### AC03 · lettore

Per ciascun campo prevale la modifica temporanea, poi in futuro l'individuale, poi la condivisa valida, infine l'originale. Nessun livello individuale implementato. A ogni apertura da catalogo o playlist, anche ripetuta, fermare lo scorrimento, azzerare lo stato precedente, risolvere la coppia e renderizzare dall'originale una volta. La velocità non avvia lo scorrimento. Ospite informato della temporaneità, senza Salva, prompt o invio. Nessuna promozione automatica delle sue modifiche al login.

Conservare in memoria base, bozza e destinazione richiesta. Salva amministrativo solo per differenze effettive rispetto alla base, incluse rimozione o riconferma esplicita di una voce sospesa. Ripristina originale modifica la bozza, tornare alla base annulla le differenze. Indicare che il salvataggio vale per tutti. Il reset del singolo campo conserva l'altro valido. Nessun ripristino implicito di un campo sospeso.

RF23 usa un unico controllo prima di catalogo, cambio raccolta, precedente/successivo, selezione playlist e Indietro interno o browser. Se invariato proseguire. Altrimenti Salva attende conferma remota, Non salvare scarta solo la bozza, Annulla resta nella posizione corrente. Sospendere la navigazione senza duplicare history o saltare occorrenze. Durante l'invio bloccare doppi comandi, lasciare disponibile Logout. In errore restare sul brano con bozza e destinazione, senza avanzare automaticamente alla riconnessione. Ricarica e chiusura forzata possono perdere la bozza, nessuna garanzia di dialogo personalizzato.

### AC02 · integrazione D21 e distribuzione

Riusare identità proprietario, sessione volatile di massimo 8 ore e trasporto Contents di D21. Selettore interno chiuso sui due file playlists.json e preferences.json di dannyb78/accordi su main, senza percorsi forniti dal chiamante esterno. Validatori, basi e SHA separati. Nessun nuovo permesso. PAT e risposte autenticate esclusi da worker, cache, storage, log e artefatti. Lettura pubblica da snapshot anche in HTML offline. Scrittura solo nel contesto online autorizzato D21.

1. Prima di modificare la base amministrativa acquisire con GET autenticata documento validato e SHA del blob. Se il brano differisce dalla copia mostrata, evidenziare lo scarto e richiedere confronto prima di applicare la bozza. Mai usare lo SHA della playlist o del commit dati. File mancante o invalido blocca l'invio, nessuna inizializzazione automatica.
2. Alla conferma esplicita rileggere, confrontare con lo SHA iniziale, validare l'intera copia e inviare un solo PUT condizionato allo stesso SHA. Se mutato anche per altro brano, oppure 409/422, fermarsi, distinguere conflitto da errore di validazione, confrontare e riapplicare manualmente su base aggiornata. Nessuna fusione, coda o retry automatico.
3. Verificare percorso, nuovo SHA e commit come D21. Se la risposta è persa, riconciliare via GET nella sessione valida. Solo documento atteso confermato permette di proseguire, altrimenti conservare la bozza e richiedere verifica esplicita. Offline, permessi insufficienti o errore mantengono la lettura. Logout o scadenza interrompono le richieste, invalidano risposte tardive e lasciano la bozza in pagina. Un PUT già ricevuto può aver avuto effetto. Dopo nuovo accesso verificare prima di reinviare.
4. Dopo conferma aggiornare base e valori musicali in memoria per le riaperture nella pagina, disabilitare Salva. Distinguere salvato su GitHub da distribuito. Ricarica prima della pubblicazione può mostrare lo snapshot precedente. Gli altri dispositivi ricevono i dati dopo build e applicazione dell'aggiornamento PWA.
5. Solo dopo consenso proporre aggiunta di preferences.json ai paths del workflow esistente e nuova revisione applicativa fissata compatibile. Preservare trigger CRD/UUID/playlist, registrazione AC01, permessi, D18 e serializzazione. Generare catalogo, impronte, playlist e preferenze dallo stesso commit dati, includere nello snapshot e nel pacchetto sorgenti. Validare prima della pubblicazione. Versione nuova incompleta o invalida non sostituisce la precedente. Attivazione coerente a lettura conclusa e bozza risolta. Rollback dell'intero insieme compatibile, senza riscrivere main. Per revisioni anteriori al file usare la build storica compatibile. Nessun trigger attivato qui.

### Criteri e verifiche da eseguire

- M02 AC01. Fixture vuota, estremi e fuori intervallo, duplicati, tipi errati, campo singolo, reset parziale e totale, isolamento tra raccolte, omonimi, rinomina, ritiro e modifica byte. Verificare che un aggiornamento non alteri altre coppie o playlist.
- M03 AC03. Web e HTML a 360/768/1280 px. Aperture A/B/A e ripetizioni senza accumulo o avvio scroll, ospite senza PUT, amministratore con Salva disabilitato dopo successo o ritorno alla base. Per #67 provare le tre scelte su ogni via di uscita, anche Indietro, errori e doppio clic.
- M04 AC02. Estendere fixture HTTPS playlist con worker attivo e API simulate. Due editor con stessa base, conflitto e bozza integra, perdita prima/dopo commit, scadenza e logout durante PUT, zero retry e zero segreti persistenti. Verificare SHA indipendenti, aggiornamento in lettura, build guasta, offline e rollback A/B/A, ricostruzione e regressioni playlist, D18, CRD e UUID.
- Solo con consenso specifico, collaudo reale #22. Salvare −2 sul dispositivo A, riaprire, verificare su B dopo pubblicazione anche offline, rimuovere e verificare ritorno a 0 su entrambi. Per #67 aggiungere 35 px/s e reset a 28 senza avvio. Accettazioni separate AC00.

M01 è documentale. Le verifiche sopra sono criteri futuri, non risultati applicativi.
