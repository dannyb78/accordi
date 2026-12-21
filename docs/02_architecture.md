# 02 · Architettura

Confermati TypeScript, Vite, CSS e ChordSheetJS 18.0.0 con lockfile e adattatore conservativo in music.ts. Separare parsing, trasposizione e resa grafica. Conservare il testo originale per il ripristino. Evitare dipendenze a runtime da CDN. Nel campione, 9 segmenti su 340 richiedono il recupero tramite scansione delle parentesi. Conservare questa via e gli avvisi per sigle ambigue. Ripetere i test prima di aggiornare la dipendenza.

Prevedere test e catalogo generato con GitHub Actions, distribuzione statica su Pages e successiva cache PWA. Isolare la lettura dei dati per consentire una futura sorgente riservata. Per proteggere i testi occorrerà anche chiudere l’accesso pubblico ai dati e riesaminare cache e copie distribuite.

Per la scrittura valutare GitHub App e un servizio intermedio gratuito. Verificare identità, ruolo, percorso, formato e revisione prima di scrivere. Impedire ai collaboratori di cambiare CRD, codice e workflow. Nessun segreto nel client. Servizi e pubblicazione ancora da autorizzare.
