# M02 – I07 Dismissione distribuzioni legacy

28 dicembre 2026 – Piano approvato da AC00; accettazione subordinata a CI e verifica post-merge.

## Distribuzione corrente
Unico URL ufficiale: https://dannyb78.github.io/accordi/ . Baseline I06 accettata: v0.7.2, official-52268796713-2, app f68bcfbbe3ead3077942f4873d76980b5fe5bbb0, main iniziale 71d217a27639faf466ed5add864a262297bfda7a, repertoire-data e5628b852044e2e68d9a59eff05e0d0b5b644df1, revisione 2 (174 brani).

## Perimetro
Rimuovere .github/workflows/pages.yml e preview.yml. Conservare official.yml, repertoire.yml, test-pr.yml e D45 senza modifiche. Conservare build-preview.mjs, prepare-preview.py, prepare-release.py, verify-demo.py, check-release.mjs, test legacy e condivisi, release_legacy_recovery_test.py e release-recovery-check.mjs con relativi test. HTML autonomo invariato, decisione rinviata. Nessuna modifica a CRD, UUID, raccolte, playlist, preferenze, branch dati o codice applicativo. Nessuna pubblicazione Scout o nuova release. README da coordinare con #184/#186; i riferimenti Demo/Preview sono storici e non costituiscono istruzioni di pubblicazione corrente.

## Recupero
Ultima pubblicazione combinata riuscita individuata: c4779b819942697eead2a0e10d788527b9628430 (antenato di main), Demo run 51762126968, Preview run 51762495563, build e deploy riusciti il 25 dicembre. Conservare storia Git. R1/R2 invariati. R3 eccezionale, solo con autorizzazione specifica e PR, secondo docs/20_consolidamento_m02.md: checkout isolati dei riferimenti storici, selezione dati autorizzata, revisione del workflow manuale, nessun deploy concorrente, verifica locale dei 20 file, hash, ZIP, licenze e regressioni. Non rilanciare il workflow storico invariato: --verify-live confronta la radice con D18 e non è compatibile con la radice ufficiale. L'omissione di tale flag è ammessa solo nella procedura R3 approvata. Verificare guardia R3 e compatibilità prima di qualsiasi deploy. Nessun recupero remoto effettivamente collaudato in I07.

## Installazioni
L'artefatto ufficiale non include /preview/. Una vecchia installazione può continuare a servire cache offline. Usare l'URL ufficiale; non cancellare globalmente cache, IndexedDB, dati dell'origine o service worker. Nessuna migrazione distruttiva. Risposta HTTP Preview da verificare separatamente.

## Accettazione
PR Ready, regressione completa D45 sul candidato effettivo, diff limitato ai due workflow e a questo documento; verificare immutabilità dei dati e dei workflow residui. Dopo integrazione verificare assenza dei due file su main, stato dei workflow GitHub (eventuali registrazioni storiche non sono workflow eseguibili da main), assenza di pubblicazioni involontarie e release pubblica invariata. Nessuna nuova build ufficiale necessaria. #137 e #163 restano aperte fino a decisione AC00; non chiudere PR indipendenti né eliminare branch storici. Pulizia generale rinviata a M03.
