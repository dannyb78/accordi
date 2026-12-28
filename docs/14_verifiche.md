# M07 · Verifica preliminare della distribuzione

> **I07 (28 dicembre 2026):** le istruzioni e le evidenze relative a HTML autonomo, Demo/Preview sono storiche. Per i comandi operativi e le prove correnti vale [I07](22_dismissione_legacy.md#html-autonomo) e il [README](../README.md).

AC02 · 22 dicembre 2026 · [Issue #28](https://github.com/dannyb78/accordi/issues/28) · base 2b06035. Analisi tecnica. Nessuna autorizzazione alla pubblicazione o concessione di licenza con questo documento.

## Aggiornamento D17 e D18 · 22 dicembre 2026

Approvata la [licenza del software](../LICENSING.md), separata dal repertorio. Autorizzata la scelta dei due soli esercizi sintetici. Il curatore ha ricavato e adattato gli accordi dei brani di prova. Restano distinti i diritti sui testi e sulle composizioni. Successivamente Daniele ha autorizzato il ritiro della sola copia di sincronizzazione. La pubblicazione resta da autorizzare. Conservare i crediti degli autori. Il riferimento già segnalato è un metadato di sincronizzazione distinto da un credito musicale.

### Preparazione locale del pacchetto

1. Node 24, Python 3.11+, npm ci. Ripetere npm test e npm run test:web prima della preparazione. npm test rigenera dist/ e può cancellare i pacchetti locali.
2. Scaricare [l’archivio della revisione npm](https://codeload.github.com/martijnversluis/ChordSheetJS/tar.gz/445f38ee269313be8ba7bc00aa4636af277075da). Eseguire `python3 prepare-release.py /percorso/ChordSheetJS.tar.gz` dalla radice. Se cambia l’impronta dell’archivio, verificare la provenienza prima di aggiornare lo script. Usare una directory di lavoro pulita, senza precedente dist/m07/site.
3. Il solo pacchetto candidato è dist/m07/site/. Contiene otto risorse applicative e i download online avvisi.txt e sorgenti.zip, esclusi dalla cache musicale. La procedura non pubblica nulla. Non distribuire dist/, dist-web/ o lo ZIP automatico del repository.
4. Estrarre sorgenti.zip in una directory vuota. Seguire BUILD.txt per ricostruire gli otto file con npm ci e node build-web.mjs --release. La distribuzione della libreria usa il modulo npm fissato nel lockfile. Sono acclusi sorgenti della mappa, grammatiche e strumenti della revisione corrispondente, font di input con OFL e codice del polyfill Vite. Esclusi esempi, test e modulo PDF opzionale della libreria.

Prova locale superata. Ricostruzione dell’app con npm ci --offline da cache npm, otto file identici. Nessuna corrispondenza letterale con ID, percorsi e CRD completi nei 306 elementi dello ZIP. Test web eseguiti anche sul lettore con collegamenti di rilascio. Non verificata la ricompilazione indipendente della libreria. Alla prima distribuzione verificare anche il download dal sito. Serve ancora definire la gestione del repertorio pubblico e, prima di attivare il sito, completare l’informativa applicabile.

## Verifiche preliminari antecedenti a D17 e D18

La demo con due esercizi sintetici è separata dai 168 CRD. Resta da completare la distribuzione delle licenze e dei sorgenti. Proposta a Daniele, previa conferma della titolarità del codice e dei contributi: GPL-2.0-only per il programma combinato, con ambito esplicito che escluda il repertorio. Documentare separatamente provenienza e riutilizzo degli esercizi e delle icone generate. Nessun brano reale è stato convalidato per distribuzione. Non serve decidere ora quali includere.

Il repository è già pubblico. Manca una licenza generale nei percorsi LICENSE, LICENSE.md e COPYING. [Visibilità e licenza](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository) sono distinte.

## Software effettivamente incluso

- ChordSheetJS 18.0.0, Martijn Versluis, GPL-2.0-only. Integrità npm identica al lockfile. Il gitHead npm identifica la [revisione sorgente](https://github.com/martijnversluis/ChordSheetJS/tree/445f38ee269313be8ba7bc00aa4636af277075da). Verificati versione e blob LICENSE identico al pacchetto. Il modulo lib/module.js è incorporato nel bundle. La mappa contiene 119 sorgenti sotto src/ e parser generati. Per ricostruire la libreria servono anche grammatiche e strumenti di generazione. La mappa da sola non è la consegna prevista.
- La lista dei moduli Vite della demo conferma anche vite/modulepreload-polyfill.js. Conservare l’avviso MIT del nucleo Vite 8.4.5. Nessun modulo PDF o jsPDF rilevato. TypeScript e Playwright sono strumenti di sviluppo. Riesaminare il contenuto se si cambiano librerie o si ridistribuiscono strumenti.
- Per la [GPL v2, §§1–3](https://spdx.org/licenses/GPL-2.0-only.html) adottare prudenzialmente la distribuzione del programma combinato sotto GPL v2. Conservare copyright e avvisi applicabili, garanzia esclusa, modifiche e date. Dopo approvazione aggiungere licenza e accesso dalla pagina agli avvisi e al sorgente corrispondente della precisa release. Offrire dalla stessa sede un archivio separato con codice modificabile, icone, esercizi, script, lockfile, sorgenti completi di ChordSheetJS della revisione fissata e materiali necessari alla ricostruzione. Verificare anche la provenienza del codice generato e del polyfill, il contenuto dell’archivio e la ricostruzione prima del rilascio. Evitare archivi automatici del repository intero. Escludere songs/, registro, cronologia, rapporti e output locali. Non caricare automaticamente l’archivio sorgente nella cache musicale.
- Ripetere la verifica prima di condividere l’HTML autonomo. La licenza aggiunta in inline.mjs non dimostra l’adempimento completo e il file incorpora il repertorio.

## Controllo ripetibile

Con Node 24, eseguire npm ci, npm run build:web e node check-release.mjs dalla radice. Il controllo esamina le versioni dichiarate, gli otto file ammessi e la presenza letterale di ID, percorsi e testi interi anche in forma JSON. Produce dist/m07/THIRD-PARTY-NOTICES.txt con i testi GPL e MIT ricavati dalle dipendenze installate. Usare l’output solo dopo un esito positivo. La build locale ordinaria può pulire dist/. Non pubblicare dist/ né considerare questi avvisi una licenza dell’app.

Prove superate sulla demo. Nessuna corrispondenza, output identico anche senza archivio e registro in M06. Una prova isolata con ID sintetico coincidente ha provocato il rifiuto atteso. Invariati gli otto file web, l’HTML autonomo, il registro e i CRD. La ricerca letterale non rileva tutti i frammenti, codifiche o riferimenti indiretti. Conservare il controllo del processo di build e la verifica manuale.

## Archivio e dati personali

168 file, 167 contenuti binari distinti. Ricerca preliminare sui nomi e sui testi. Nessun riscontro per le espressioni usate per email, telefoni italiani, URL espliciti e marcatori comuni di licenza. Presenti righe con # in 45 file. Riesaminare a mano commenti, metadati e riferimenti a occasioni private. Il caso già segnalato in docs/00_project.md interessa anche il registro dei percorsi. Nessuna attestazione di assenza di dati personali.

Aggiornamento del 22 dicembre 2026. Eliminata la copia di sincronizzazione dal ramo principale e rimosso il percorso dal registro, conservando l’ID ritirato. Il riferimento storico resta nelle revisioni precedenti. Un nuovo commit non elimina le copie storiche. Qualsiasi riscrittura, rimozione o cambio di visibilità richiede valutazione e consenso dedicati. [Limiti della rimozione su GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository).

Per ogni futuro ID reale verificare in un registro riservato titolarità, eventuale pubblico dominio, versione, traduzione, arrangiamento, permessi di riproduzione, diffusione web, copia offline, condizioni e prova. Escludere i casi incerti. [Direttiva 2001/29/CE, artt. 2–3](https://eur-lex.europa.eu/legal-content/IT/TXT/?uri=CELEX:32001L0029).

Prima del rilascio precisare chi gestisce il sito, contatto, trattamento applicabile e rimozione dei dati locali. La demo non richiede login e non integra analitiche. [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) registra gli indirizzi IP per sicurezza. Il browser conserva risorse e brani nella cache del sito. Per rimuoverli cancellare i dati del sito nel browser, tenendo conto di altri progetti sulla stessa origine. [Minimizzazione, art. 5 GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj).

Aggiornamento dopo D17, D18 e M10: M08 e M09 sono state autorizzate ed eseguite esclusivamente per la demo. La v0.5 è accettata; vedere [15_pages.md](15_pages.md). Le verifiche sui brani reali e le autorizzazioni per distribuzioni ulteriori restano distinte.
