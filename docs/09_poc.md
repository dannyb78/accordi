# AC03 · Campione della Issue #1

Revisione 75d7f05433867a2f22e89e81deff830f3a795143, 168 CRD. Per tutti i casi conservare righe, spazi e posizione delle sigle anche dopo +2, −2 e ritorno a zero.

| Percorso | Risultato atteso |
|---|---|
| songs/Agnello di Dio (Buttazzo).crd | D/F# e G/B diventano E/G# e A/C# |
| songs/Benedetto Tu Signore.crd | F6/9 diventa G6/9, ritornello distinto |
| songs/Lodi all'Altissimo (Tu Sei).crd | Titolo dal file, C#7/E# e C#7/4 a +2 |
| songs/Il Canto dell'amore.crd | 132 caratteri, spazi multipli e A(no3)6/9 leggibili |
| songs/Re di Gloria.crd | Avviso per D/F#m, D/F# trasposto |
| songs/Emmanuel Tu Sei.crd | Bassi e suffissi 4/7 distinti |
| songs/Alleluia (lode cosmica).crd | Conservare /#11 e commento a fine riga |
| songs/Altissimo.crd | Titolo incompleto visibile, segnalare Mm-4/7 |
| songs/Il Signore è vivo.crd | Riga 24 con [F#m+ letterale e avviso |
| songs/Abbracciami.crd | Separare i ritornelli dalle strofe |
| songs/Adagio in SOLm di Albinoni.crd | F#7/4 mantiene /4 |
| songs/Hark! the Herald Angels Sing.crd | Testo dopo Verse e Brige visibile |

Caso sintetico aggiuntivo per accordi adiacenti, spazi, righe vuote e testo simile a HTML.

## Resoconto AC00 · 21 dicembre 2026

Campione 88e9e00, codice verificato 9444bb8 (branch ac03/poc, PR collegata alle Issue #1–3). File principali: sample.json, music.ts, main.ts, index.html, style.css, configurazione Vite, inline.mjs, manifest npm con lockfile e test.mjs. Nessun CRD modificato.

### Prova locale

Con Node 24 eseguire `npm ci` e `npm run build`. Aprire dist/ChordsViewer.html nel browser. Il file autonomo incorpora solo i dodici CRD e un esempio sintetico. Non pubblicarlo. Per ripetere i test impostare CHROMIUM sul percorso del browser e lanciare `npm test` (predefinito /usr/bin/chromium).

1. Scegliere Lodi all'Altissimo e premere due volte +. Cercare C#7/E# e C#7/4. Toccare il numero fra − e + per ripristinare. Provare anche −2.
2. Su Il Canto dell'amore controllare le righe lunghe e gli spazi. Avviare, regolare la velocità e mettere in pausa.
3. In Re di Gloria controllare l'avviso su D/F#m. In Il Signore è vivo controllare la riga 24.
4. Annotare dispositivo, browser, brano e riga di ogni scostamento. Controllare soprattutto la leggibilità delle sillabe quando due accordi sono molto vicini.

### Evidenze e limiti

Chromium headless 158.0.8127.0, Node 24.24.0. Build e test superati. ChordSheetJS 18.0.0 fissata. Ricostruzione esatta di 524 righe incluse quelle vuote e finali. Su righe grezze 66 letture alternative, comprese direttive. Separando le direttive come nel visualizzatore, 331 segmenti su 340 letti direttamente, 9 recuperati con scansione delle parentesi. Le direttive di struttura diventano titolo, indicazioni o evidenziazione. Le sigle Si, Mm-4/7 e D/F#m rimangono invariate con avviso. Il ripristino riparte dalla sorgente.

I cinque esempi del piano superano +2 e −2. Per i suffissi numerici si traspone la fondamentale conservando il suffisso. Nessuna deduzione della tonalità globale. Il controllo automatico delle altre sigle verifica la corrispondenza tra modello e pagina, senza validazione musicale indipendente di ogni grafia.

| Schermata sintetica a +2 | Prova | Risultato |
|---|---|---|
| [360 × 800](prove/prova-360.png) | Smartphone emulato | Superata |
| [768 × 1024](prove/prova-768.png) | Tablet emulato | Superata |
| [1280 × 800](prove/prova-1280.png) | Desktop headless | Superata |

Per ogni larghezza provati 12 CRD e sintetico a 0, +2, −2 e ripristino. Confronto di righe, spazi, ordine degli accordi, coordinate orizzontali di accordo e sillaba, colore distinto, assenza di sovrapposizioni e debordi. Avvio, aumento di velocità e pausa verificati sul brano lungo. Il testo simile a HTML rimane letterale.

Proposta per AC00: mantenere la libreria con adattatore fino al collaudo fisico. Prima di distribuire verificare licenza GPL-2.0-only di ChordSheetJS e diritti sui brani. Restano da provare browser e dispositivi reali, ergonomia in esecuzione e spaziatura dei cambi ravvicinati. Attendere la valutazione di Daniele prima dell'accettazione finale v0.1 e del passaggio a v0.2.

## AC03 · Revisione 0.1.1 dopo il primo collaudo di Daniele

- main.ts nasconde le righe che iniziano con # senza aggiungere righe vuote. Le annotazioni {c:...} e {comment:...} restano visibili.
- Per le strofe usare [la sintassi ChordPro](https://chordpro.org/chordpro/directives-env/) con `{start_of_verse: label="Prima strofa"}` e `{end_of_verse}` su righe autonome. Anche `{Verse:Intro}` mostra solo Intro e conserva eventuale testo sulla stessa riga.
- Altissimo ha un titolo privo della graffa finale. Il visualizzatore recupera il titolo con avviso. Seconda schermata non disponibile per confermare la corrispondenza.
- test.mjs verifica anche la resa letterale HTML con dati iniettati solo durante il test. Schermate sintetiche aggiornate. Test Chromium a 360, 768 e 1280 px superati.
- Nessun CRD modificato. Per la bonifica successiva Daniele conferma D/F# al posto di D/F#m in Re di Gloria, riga 9. In Il Signore è vivo, riga 24, manca la parentesi finale in `[F#m+`. Chiarire se mantenere il +. Le sette righe GuitarTapp sono ora nascoste.
- Nessuna pubblicazione. Resta in corso il collaudo v0.1.

## AC03 · Chiusura v0.1 e avvio v0.2 per AC00

Daniele ha confermato di aver svolto le prove pratiche e dato il via libera a proseguire. Accettata la v0.1 a c780bd5 (PR #8 e #9). Dispositivi, browser e risultati individuali delle prove manuali non specificati.

Prima modifica v0.2, Issue #10. music.ts riconosce anche aug. test.mjs controlla Caug, C+, F#m+ e Daug/F# a 0 e ±2, la visibilità dei comandi a pagina scorsa, trasposizione e ripristino durante lo scorrimento e arresto con azzeramento al cambio brano. Build e regressione Chromium a 360, 768 e 1280 px superate.

Aggiornati roadmap, cronologia e resoconto. Nessun intervento sui CRD. Per AC01 (#6), Daniele conferma il + in [F#m+] e l'errore Mm-4/7 in Altissimo. Em4/7 resta un'ipotesi. Prima del catalogo verificare con AC00 la chiusura della v0.2. Nessun servizio attivato o rilascio pubblico.

## Verifica conclusiva AC00 · 22 dicembre 2026

Confermata l’accettazione di v0.1 a c780bd5. Su a14b57c ripetuti npm ci offline e npm test con CHROMIUM impostato sul binario disponibile. Build riuscita, 524 righe, 9 recuperi su 340 segmenti, prove a 360, 768 e 1280 px superate. Albero songs/ invariato rispetto a 75d7f05. Soddisfatti i criteri tecnici della Issue #10 integrata con PR #11. Chiusa v0.2. Non è documentata una nuova prova manuale specifica della v0.2. La copertura dell’intero archivio sarà verificata nella v0.3.
