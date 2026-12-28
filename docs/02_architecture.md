# 02 · Architettura

> **I07 (28 dicembre 2026):** le istruzioni e le evidenze relative a HTML autonomo, Demo/Preview sono storiche. Per i comandi operativi e le prove correnti vale [I07](22_dismissione_legacy.md#html-autonomo) e il [README](../README.md).

Confermati TypeScript, Vite, CSS e ChordSheetJS 18.0.0 con lockfile e adattatore conservativo in music.ts. Separare parsing, trasposizione e resa grafica. Conservare il testo originale per il ripristino. Evitare dipendenze a runtime da CDN. Nel campione, 9 segmenti su 340 richiedono il recupero tramite scansione delle parentesi. Conservare questa via e gli avvisi per sigle ambigue. Ripetere i test prima di aggiornare la dipendenza.

La v0.5 prevede build autonoma e build web distinte. La demo autorizzata usa GitHub Pages HTTPS, workflow Actions ad avvio manuale, manifest PWA e service worker con cache versionata, integrità e aggiornamento alla chiusura dei client. La build web legge esclusivamente i due esercizi sintetici approvati in D18. Nessun backend, database o CDN a runtime. Per i dettagli vedere [distribuzione](15_pages.md). Isolare la lettura dei dati per consentire una futura sorgente riservata. Per proteggere i testi occorrerà anche chiudere l’accesso pubblico ai dati e riesaminare cache e copie distribuite.

Per la scrittura (Issue #5, prima di v0.6b) valutare prima la soluzione con amministratore unico e token limitato alla sessione e al repository; se insufficiente, valutare GitHub App e un servizio intermedio gratuito. Verificare identità, permessi, percorso, formato e revisione prima di scrivere. Nessun segreto nel codice distribuito. Multiutente e ruoli rinviati. Ogni ulteriore distribuzione o modifica di configurazione richiede autorizzazione.
