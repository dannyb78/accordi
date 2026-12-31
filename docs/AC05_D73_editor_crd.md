# AC05 · D73 — Editor CRD v0.8.3
31 dicembre 2026 · Issue #164 · PR #219 · stato candidato non accettato.
Baseline main e5c0abf4a938780e0b97c69849bd4e8c58a91f4b; repertoire-data cfb7eaa3f6704a8596ecf22f41e04dcea8e62085, schema 2 revisione 8 (checkpoint iniziale). Produzione v0.8.2.
## Mandato
D71/D72/D73: E01/E02 approvate; E03/E04 ed E05 automatico autorizzati. Un solo branch/PR. Esclusi merge, pubblicazione, scritture CRD reali di prova, modifiche registri, creazione/importazione/rinomina/eliminazione, bonifica massiva, nuovi servizi/dipendenze. Instant; escalation solo previa autorizzazione.
## Contratti
CT01 SongRef immutabile; CT02 registri coerenti e percorso confinato; CT03 Git autorevole e avviso divergenza; CT04 bozza volatile; CT05 renderer condiviso, trasposizione zero, notazione di presentazione; CT06 solo sorgente; CT07 sessione D21; CT08 PUT condizionato e no-op; CT09 conflitto conserva bozza; CT10 esito incerto senza retry cieco; CT11 overlay volatile; CT12 commit, pubblicazione, acquisizione, attivazione distinti; CT13 confine sicuro e integrità snapshot. Rischio residuo multi-file non atomico accettato D72; nessun rollback automatico.
## Interfaccia
U01 accesso amministratore online fuori Canta; U02 testo/anteprima responsive; U03 preview condivisa; U04 stato lettore preservato e autoscroll fermato; U05 stati espliciti; U06 guardia uscita; U07 bozza volatile anche durante perdita rete; U08 conflitto e riacquisizione esplicita; U09 salvataggio singolo; U10 overlay isolato e attivazione sicura; U11 accessibilità e viewport.
## Matrice di tracciabilità (copertura da verificare)
| Criteri | Moduli / prove previste |
|---|---|
| CE01–03, CE15, CP01–03, CP05 | editor-github.ts; mock identità, ritiro, percorso |
| CE04–11, CE18 | reader-render.ts, editor-ui.ts; regressione lettore e preview browser |
| CE12–14, CE16, CP04, CP06, CP08–10 | editor-source.ts, editor-github.ts; unitari e fault injection |
| CE17, CP07, CP11–15 | playlist-store/UI, loader, overlay; regressione D45 e browser |
| U01–11 | editor-ui.ts, main.ts, style.css; browser e collaudo dispositivi |
## Evidenze
Test unitari e browser sintetici predisposti, non ancora eseguiti. Test browser iniziale verifica bozza, annullamento uscita, PUT simulato, overlay e cambio revisione a 320/1440 px; non costituisce copertura completa. Fixture PWA aggiornate. CI Draft saltata. Nessuna accettazione implicita.
## Ripresa
Verificare conformità registri reali, equivalenza renderer, packaging, guardie sessione/navigazione, completare matrice e regressione D45. Solo candidato completo Ready. Collaudo remoto e dispositivi subordinato ad autorizzazione separata; eventuale rollback con nuovo commit autorizzato e pipeline esistente, non riscrittura storia.
