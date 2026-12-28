# D61 · Pacchetti e raccolte — ratifica architetturale
28 dicembre 2026. Issue #185. Baseline ba85888e1d765a08b6ca75859cce8c2e533343c9. Repertorio schema 1, revisione 3, 175 brani; produzione v0.7.2.

## Decisioni ratificate
- A: packageId UUID permanente, appartenenza univoca delle raccolte; collectionId + songId invariati.
- B: schema 2 del repertorio, lettura retrocompatibile dello schema 1.
- C: snapshot completo atomico e unica pipeline dati.
- D: isolamento generazioni IndexedDB, migrazione transazionale, conservazione copie legacy; nessuna cancellazione automatica.
- E: struttura fisica Palazzaccio invariata.
- F: collaudo remoto R1 obbligatorio prima della migrazione ufficiale; revisioni monotone, D62, protocollo e autorizzazione separati.
- G: piano P01–P09 e responsabilità sotto riportati.
- H: v0.8.0 proposta, non ratificata; raccordo roadmap necessario.

## Piano
| Blocco | Attività | Responsabile | Modello |
|---|---|---|---|
| P01 | Contratto archivio e identità | AC01 | Medium |
| P02 | Schema 2, adattatore e loader | AC02 | Medium |
| P03 | Persistenza e migrazione | AC02 | High |
| P04 | Navigazione gerarchica | AC03 | Medium |
| P05 | Pipeline e packaging | AC02 | Medium |
| P06 | Collaudo integrato locale | AC01/02/03 | Medium |
| P07 | Regressione candidato | AC02 | Medium |
| P08 | Distribuzione e migrazione | AC02/AC00 | Medium |
| P09 | Accettazione finale | AC00 | Instant |

P04 preparabile dopo stabilizzazione P01/P02. High per criticità architetturali, transazionali o integrità non risolte con Medium.

## Vincoli e checkpoint
D63 #12 precede implementazione D61; AC01 mantiene priorità bonifica. P01/P02 autorizzati esclusivamente per progettazione contrattuale e preparazione tecnica, senza modifiche applicative, CRD, migrazioni o pubblicazioni. P03–P09 non autorizzati. Preservare UUID, playlist, preferenze, CRD, allowlist ufficiali; Scout esclusivamente locale. D45/D62, D50/D51 e D24 preservate. RF16 e D57–D60 indipendenti; nessuna anticipazione login, multiutenza o #41. Pubblicare client compatibile prima di attivare schema 2; definire comportamento client legacy, isolamento generazioni e rollback prima dello sviluppo. Rischi: interferenza generazioni, attivazione prematura schema 2, inclusione Scout, R1 non collaudato. R1 richiede protocollo verificabile e autorizzazione separata. Nessun test runtime D61 dichiarato. Specifiche di dettaglio P01/P02 da sottoporre ad AC00 prima dell'implementazione.
