# D61 P05 — Pipeline e packaging

29 dicembre 2026 · #185. Dipendenze: P01 #204, P02 #205, P03 #206 e
integrazione UI P04 (AC03). Baseline main 8f8bd76d7c6c5372db1b18390276a2296e17c98b;
repertoire-data 346d06c603dfaa5296f103e70da5e6532b0ad4eb, schema 1 revisione 6.
Questa PR non autorizza merge, pubblicazione o caricamento di repertorio reale.

## Scope e generazione

- `repertoire-scope.json`: version 1, array ordinato di collectionId approvati.
  Inizialmente solo Palazzaccio. Configurazione di distribuzione separata dai
  registri sorgente P01. Il codice non autorizza automaticamente un nuovo ID
  perché è presente sul disco, nel package, nel registro o nel precedente snapshot.
- La pipeline legge lo scope dal commit main osservato (non da sorgente storica).
  Verifica i registri P01 e radici non sovrapposte, seleziona prima di leggere i CRD,
  copia esclusivamente blob Git corrispondenti al checkout e registri della
  raccolta approvata. Non legge i file nelle radici escluse. Runtime e ZIP non
  ricevono radici fisiche, registri sorgente, CRD separati o dati condivisi.
- Un solo generatore musicale: P01 `loadHierarchicalCollections`, proiezione
  schema 1 mediante `loadCollections`; schema 2 via `encodeRepertoireV2` P02.
  Identità ritirate nei registri sorgente, non nello snapshot; una raccolta
  autorizzata mancante o ritirata blocca la normale generazione. Uno snapshot
  storico può contenere un sottoinsieme approvato. Una riduzione dello scope
  che escluda una raccolta dello snapshot corrente richiede una procedura
  separata, non avviene implicitamente.
- I registri rimangono presso ogni raccolta. I nuovi UUID sono proposti nel
  checkout temporaneo; registro/i e branch dati entrano con lo stesso push
  atomico, senza force push. Conservati i prefissi dei registri; percorsi logici,
  CRD e SongRef immutati. I test usano remote bare locali.

## Transizione

1. Integrare P01–P05 come candidato unitario, regressione D45 e verifica dei
   gate; non integrare isolatamente i componenti. Con manifest remoto schema 1,
   anche la gerarchia P01 genera soltanto la proiezione Palazzaccio schema 1.
   Il mero spostamento dei file non incrementa la revisione se il modello
   rimane identico. Un bootstrap resta schema 1.
2. Pubblicare **prima** il client v0.8.0, da commit approvato, con fallback
   esatto schema 1: `PACKAGE_REPERTOIRE`, `REPERTOIRE_INITIAL_TEXT`,
   `REPERTOIRE_INITIAL_MANIFEST`. Il builder rifiuta il package se
   main.ts non integra il loader/sessione P03; P04 deve collegarli. Il
   gate dell'artefatto verifica `clientSchemaVersion: 2` (metadato release,
   non versione del repertorio); browser prova anche apertura di IndexedDB v2.
3. Verificare online/offline e installazione effettiva del client compatibile.
   Una release ufficiale v0.8.0 con tale metadato e fallback schema 1 deve
   essere servita dall'URL Pages ufficiale. Vietato introdurre schema 2 se
   il client non è stato effettivamente pubblicato e collaudato.
4. Su workflow Repertorio indipendente, dispatch manuale
   `activate-schema2`, `client_revision` = SHA completo del client
   v0.8.0 approvato, `source_revision` vuoto, `publish` falso.
   Dry-run effettivo, nessuna scrittura remota. Verificare scope, attuale
   revisione, SHA e integrità del risultato; solo dopo specifica autorizzazione
   ripetere con publish vero. Il CLI acquisisce release.json ufficiale;
   prova modalità/versione/SHA, capability, manifest fallback e ancestry,
   verifica di nuovo prima del push. Nessun trigger automatico può attivare
   lo schema 2. Scope selezionato prima della lettura dei dati.
5. Nuova revisione = revisione corrente + 1; nessun azzeramento. Dopo la
   transizione tutti gli aggiornamenti, inclusi rollback storici da schema 1,
   sono schema 2. La mappatura P02 assegna Palazzaccio al suo packageId
   permanente. Rollback storico conserva snapshot passati, CRD e main,
   watermark e numerazione; successivo sync esplicito ripristina il contenuto.
   Conservare la possibilità di rollback applicativo a un client compatibile.
   Una v0.7.2 già installata conserva la propria copia legacy e non acquisisce
   schema 2; non ripubblicarla come client corrente dopo la transizione.
   Operazioni straordinarie richiedono AC00/Daniele.

La selezione app/data e le impronte del packaging I03/I05 restano obbligatorie.
Il pacchetto contiene esclusivamente gli undici file Pages previsti, i sorgenti
GPL e avvisi; lo scope è solo metadato di configurazione. Il worker continua
a verificare hash delle risorse. Nessun workflow applicativo parte a causa
delle sole modifiche a playlist/preferenze. Permessi esistenti: verify read,
publish write; nessuna modifica alle protezioni D62 o a credenziali.

## Scout

Nuova decisione: Scout online per v0.8.0, ma nessun materiale reale autorizzato
al caricamento in questa PR. Fixture sintetica P01 con tre raccolte, esclusione
verificata anche con file sentinella fuori scope. La procedura di inclusione
effettiva segue l'accettazione P05 e l'autorizzazione separata al caricamento
dopo controllo dei diritti per repository pubblico **e** Pages.

Dopo il checkpoint AC00: predisporre un branch dedicato con
`songs/scout/01_CANTI_SCOUT`, `02_CANTI_LITURGICI`, `03_CANTI_VARI`;
assegnare una volta i packageId/collectionId permanenti, aggiungere registri
per raccolta, limitare la modifica alla regola .gitignore /songs/scout/ e
aggiornare lo scope con i soli tre ID approvati. Nessun force-add. Generare
cataloghi/UUID localmente, verificare CRD, conteggi, D63 incrementale,
stabilità UUID, assenza di extra, e presentare PR con collaudo.
Prima del push verso GitHub, verificare che tutti quei contenuti siano
effettivamente distribuibili: il repository stesso è pubblico.
Il caricamento dei file ammessi precede il candidato effettivo di release
v0.8.0; la distribuzione dati schema 2 segue la pubblicazione/accettazione del
client. Finché schema 1 è remoto, Scout non entra nello snapshot ufficiale.

## Collaudo e limiti

Eseguiti su copia locale combinata P01 #204 + P02 #205 + P03 #206 + modifiche P05:
- 80/80 Node: P05-T01–T06, PUB01–13, PIPE01–10 (incluso hook POSIX),
  PSEL01–10, PK, registry P01, catalogo e collections; build deterministiche.
- 18/18 Python: release_package_test, release_pages_site_test,
  release_legacy_recovery_test; incluse verifica marker schema 2 e rifiuto
  del vecchio client.
- I056 preflight con repository locale e input approvato: positivo.
- Proiezione completa reale locale P01 rispetto a layout legacy:
  175/175 cataloghi, UUID e sorgenti identici; nessuna modifica ai CRD.
- YAML analizzato localmente. Nessuna CI GitHub remota eseguita per P05.

Residui: integrazione P04 in main.ts e gate browser del pacchetto effettivo
v0.8.0; regressione completa sul candidato unitario, P03-T05–T12 IndexedDB
nativo (Chromium assente nell'ambiente locale di prova), prova remota e
dispositivi dopo autorizzazione. Il pacchetto ZIP v0.8.0 reale e il workflow
effettivo non sono ancora collaudati; non dichiararne l'accettazione.
R1 resta acquisito per schema 1; rollback schema 2 provato soltanto in locale.
