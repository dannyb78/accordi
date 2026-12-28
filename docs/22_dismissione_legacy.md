# M02 – I07 Dismissione distribuzioni legacy

28 dicembre 2026 – Piano approvato da AC00; accettazione subordinata a CI e verifica post-merge.

## Distribuzione corrente
Unico URL ufficiale: https://dannyb78.github.io/accordi/ . Baseline I06 accettata: v0.7.2, official-52268796713-2, app f68bcfbbe3ead3077942f4873d76980b5fe5bbb0, main iniziale 71d217a27639faf466ed5add864a262297bfda7a, repertoire-data e5628b852044e2e68d9a59eff05e0d0b5b644df1, revisione 2 (174 brani).

## Perimetro
Rimuovere .github/workflows/pages.yml e preview.yml. Conservare official.yml, repertoire.yml, test-pr.yml e D45 senza modifiche. Conservare build-preview.mjs, prepare-preview.py, prepare-release.py, verify-demo.py, check-release.mjs, test legacy e condivisi, release_legacy_recovery_test.py e release-recovery-check.mjs con relativi test. HTML autonomo inizialmente invariato; successivamente AC00 ne ha approvato la dismissione separata (vedi sotto). Nessuna modifica a CRD, UUID, raccolte, playlist, preferenze, branch dati o codice applicativo. Nessuna pubblicazione Scout o nuova release. README da coordinare con #184/#186; i riferimenti Demo/Preview sono storici e non costituiscono istruzioni di pubblicazione corrente.

## Recupero
Ultima pubblicazione combinata riuscita individuata: c4779b819942697eead2a0e10d788527b9628430 (antenato di main), Demo run 51762126968, Preview run 51762495563, build e deploy riusciti il 25 dicembre. Conservare storia Git. R1/R2 invariati. R3 eccezionale, solo con autorizzazione specifica e PR, secondo docs/20_consolidamento_m02.md: checkout isolati dei riferimenti storici, selezione dati autorizzata, revisione del workflow manuale, nessun deploy concorrente, verifica locale dei 20 file, hash, ZIP, licenze e regressioni. Non rilanciare il workflow storico invariato: --verify-live confronta la radice con D18 e non è compatibile con la radice ufficiale. L'omissione di tale flag è ammessa solo nella procedura R3 approvata. Verificare guardia R3 e compatibilità prima di qualsiasi deploy. Nessun recupero remoto effettivamente collaudato in I07.

## Installazioni
L'artefatto ufficiale non include /preview/. Una vecchia installazione può continuare a servire cache offline. Usare l'URL ufficiale; non cancellare globalmente cache, IndexedDB, dati dell'origine o service worker. Nessuna migrazione distruttiva. Risposta HTTP Preview da verificare separatamente.

## Accettazione
PR Ready, regressione completa D45 sul candidato effettivo, diff limitato ai due workflow e a questo documento; verificare immutabilità dei dati e dei workflow residui. Dopo integrazione verificare assenza dei due file su main, stato dei workflow GitHub (eventuali registrazioni storiche non sono workflow eseguibili da main), assenza di pubblicazioni involontarie e release pubblica invariata. Nessuna nuova build ufficiale necessaria. #137 e #163 restano aperte fino a decisione AC00; non chiudere PR indipendenti né eliminare branch storici. Pulizia generale rinviata a M03.


## HTML autonomo

Decisione AC00: la PWA ufficiale assolve RF13; nessuna esportazione HTML alternativa. La prima integrazione (#190, main 06f5c0cb0ef9583f27fbf465ac5f6a9ecaaea79e) ha rimosso i due workflow legacy, senza pubblicazione. Il secondo candidato elimina inline.mjs, vite.config.mjs, i comandi build/dev autonomi e gli indici dist/catalog.json e dist/collections.json (prodotti esclusivamente dalla build rimossa). I generatori catalog.mjs e collections.mjs, il registro e il builder PWA sono condivisi e conservati.

RF13 viene verificato sulla PWA con worker effettivo, stesso profilo e A/B/A su loopback, ricarica offline e confronto degli ID. Le prove del catalogo verificano tutti i CRD, metadati, identità, ricerca e percorsi; le verifiche di sorgenti, collisioni multiraccolta, parsing, trasposizione, autoscroll, history e Wake Lock restano alle tre larghezze. Le prove playlist e preferenze simulano l'amministrazione in fixture PWA isolata, senza token o scritture reali; conservata la prova iframe senza finestre native. I test su manifest, indici statici e singolo file vengono sostituiti dai controlli equivalenti sul catalogo PWA, bundle, worker e asset. Nessuna modifica alle suite CI, ai workflow residui, ai dati musicali o alle procedure R3. I comandi e le evidenze delle precedenti milestone sono storici, non più istruzioni operative.

Comandi: npm test, npm run test:web, npm run test:ci -- ARCHIVIO_UPSTREAM. Il builder di test è build-web.mjs; pwa-test-fixture.mjs prepara solo directory private dist/ e server loopback, senza nuova linea di distribuzione. L'artefatto unico pubblicabile resta dist/site/. La CI completa sul candidato di merge è necessaria prima dell'integrazione; non occorre ripubblicare la PWA per questa sola rimozione infrastrutturale. Eventuale rollback: revert della PR o checkout storico isolato, nessuna riscrittura Git. README coordinato con stato corrente; eventuale sovrapposizione #184/#186 da riconciliare con AC00 prima delle loro integrazioni.

Verifiche locali della preparazione: controllo sintattico dei test, build PWA e 82 test Node superati con archivio sintetico isolato; le build delle fixture del lettore sono riuscite. Chromium non avviabile in questo ambiente (binario assente), pertanto i test browser restano da eseguire in CI sul candidato effettivo. Il codice applicativo condiviso non viene modificato, incluso il comportamento storico in contesto file, ora non più distribuito.

## Esito I07 – 28 dicembre 2026

PR #190 integrata (06f5c0cb0ef9583f27fbf465ac5f6a9ecaaea79e), CI 52278306746 positiva. PR #191 integrata (53c01dc9cbda437eb6ecc32e1356d50ed371e7dc), candidato 23e043b6c524d35905adb1a58059550c8a62e5fe, CI 52299515591 positiva. Verifica post-merge: main contiene soltanto official.yml, repertoire.yml e test-pr.yml; inline.mjs e vite.config.mjs assenti. Repertoire-data invariato a e5628b852044e2e68d9a59eff05e0d0b5b644df1. Nessun nuovo run di pubblicazione rilevato; ultima pubblicazione ufficiale 52268796713. Nessun nuovo collaudo fisico o recupero R3 remoto. Proposta di chiusura tecnica I07 ad AC00; riconciliazione documentale #184/#186 e decisioni #137/#163 restano ad AC00. Risposta HTTP Preview non verificata direttamente.
