# M08–M09 · Demo HTTPS

Autorizzata la prima distribuzione su Pages dei due esercizi sintetici. Nessun caricamento dell’HTML autonomo, del catalogo reale o del repository completo.

1. In Settings → Pages → Build and deployment selezionare GitHub Actions. Non selezionare la radice di main come sorgente statica.
2. In Actions → Demo HTTPS avviare Run workflow su main dopo aver verificato la revisione. Nessun avvio su push o PR. Il workflow fissa le azioni a commit specifici. Solo il job deploy ha pages: write e id-token: write. Non sono necessari token personali.
3. Il job build esegue le regressioni, prepara il pacchetto da una copia pulita, controlla il contenuto e carica solo dist/m07/site. I download degli avvisi e dei sorgenti sono online. La demo include un avviso sulla cache e sul trattamento degli IP da parte di Pages.
4. Attendere l’esito di deploy e controllare l’URL restituito. Verificare HTTPS, manifest, entrambe le icone, lettore, accesso ad avvisi e ZIP, avvio senza rete e assenza di altri brani. Riferire ad AC00 la revisione e l’esecuzione. Il collaudo Android RF13/RF14 segue il piano di prova.
5. Se la pubblicazione fallisce conservare il pacchetto precedente e consultare i log. Per il ripristino seguire il README. Non modificare permessi generali né autorizzare il repertorio reale.

Prove locali di preparazione: actionlint, test web della build di rilascio, verifica dei dieci file e ricostruzione delle otto risorse applicative dallo ZIP. Lo stato operativo è nella Issue #28.
