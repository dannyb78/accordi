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
