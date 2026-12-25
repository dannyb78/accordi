# Repertorio indipendente - I02.2

## 1. Riferimenti

Decisioni D50 e D51. Piano operativo: docs/20_consolidamento_m02.md.
Branch: ac02/m02-i02-repertorio.
Baseline originaria: c4779b819942697eead2a0e10d788527b9628430.
Baseline recupero: d6cbd44261e06b087f03c58f8cdfb8a926864c98.

## 2. Contratto dati

Manifest e snapshot completi, schemaVersion 1.
Revisione di pubblicazione intera positiva e monotona, distinta dallo SHA Git sorgente.
Snapshot immutabile: snapshots/<revision>/repertoire.json.
Integrita mediante dimensione e SHA-256 dei byte non compressi.
Pubblicazione coerente di manifest e snapshot nello stesso commit.

## 3. Validazione

Schemi JSON Draft 2020-12 e validatore TypeScript condiviso.
Verifica manifest, dimensione, hash, UTF-8, JSON e coerenza snapshot.
Identificativi univoci per raccolta, percorsi validi e corrispondenza catalogo-sorgenti.
Raccolte vuote ammesse. CRD originali preservati.
Nessuna nuova dipendenza.

## 4. Revisioni e compatibilita

Aggiornamenti ordinari successivi alla massima revisione accettata.
Stessa revisione e stesso hash: nessun aggiornamento.
Stessa revisione e hash diverso: errore di integrita.
Rollback locale distinto dalla massima revisione accettata.
Rollback remoto mediante nuova revisione monotona.
Conservare riferimenti playlist e preferenze anche se temporaneamente non risolvibili.
D21-D24 e D51.11 preservate.

## 5. Verifiche del 25 dicembre 2026

Windows, Node 24.22.3, npm 11.19.1.
Prima postazione: 53/53 test specifici, 68/68 complessivi, 169 brani alle tre risoluzioni.
Snapshot iniziale: 249994 byte; SHA-256 c6f7a140218f2f28249278319723b1eb3b933c4e0a58f0397a688e209f4db585.
Seconda postazione: ricostruzione funzionale dei file sulla baseline aggiornata.
Compilazione TypeScript positiva, 53/53 test specifici, nessun test saltato.
npm test: exit code 0; conteggio complessivo non verificato direttamente.
172 brani verificati a 360, 768 e 1280 px.
Snapshot aggiornato: 254555 byte; SHA-256 9ab5a141ebc9c4a1c06906711fe7142e076b0d38691e5324719d4bd7b06cc7d9.
Validazione snapshot positiva e registro UUID invariato.

## 6. Limiti e attivita residue

Identita byte per byte con la prima postazione non certificata.
Schemi verificati sintatticamente; nessun motore JSON Schema dedicato.
I02.3: generatore non mutante, riproducibilita e misure P01/VT08.
I02.4-I02.7: loader, IndexedDB, sincronizzazione e collaudo integrato.
Anomalie shared-data-pwa, playlist-pwa e multi-web da investigare in I04.

## 7. Coordinamento AC00

PR #182 integrata; D52-D56 consolidate.
Pubblicazione anticipata PR #153 positiva secondo Daniele.
D56 e Issue #172 affidate ad AC03, regressione coordinata con I04.
Issue #163 aperta fino al collaudo del repertorio indipendente.
D50, D51 e RP01-RP20 invariati.
Nessuna modifica ai workflow o pubblicazione applicativa in I02.2.
