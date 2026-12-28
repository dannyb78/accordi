# Bonifica CRD e verifiche incrementali — D63

Issue #12 · AC01, coordinamento AC00 · 29 dicembre 2026.

## Checkpoint del candidato D63 (non ancora accettato)

Base main ebcf354b2225b004584859652224481b4f7eefac; repertoire-data 5e0919e2e5a9ff97f51489e27e364d2b5e0ee0fc, revisione 3. Candidato: 175 brani, 17 CRD modificati, 158 invariati, 175 UUID attivi e 1 ritirato. Nessuna modifica applicativa, workflow, registro, playlist o preferenza.

- A: 501 accordi convertiti; 120 posizioni terminali su 75 righe cantate mantenute, non riassegnate a sillabe.
- C: 279 ulteriori interventi, di cui 259 normalizzazioni italiane. Decisioni Daniele: F#+4 → F#add4; Mm-4/7 → Em4/7 (senza spazio); B/D#7 → F#7/Bb; precedente D/F#m → D/F#; - → m, 7+ → maj7, 4 → sus4 per notazione italiana residua; Am4/7 e Asus4/7 invariati; F#m/+ → F#m+. Non generalizzare le correzioni musicalmente specifiche ad altri brani.
- Sorgenti: ZIP utente 174 brani, tutti corrispondenti ai blob Git (68 byte identici, 106 con normalizzazione CRLF/LF); Cristo speranza delle genti recuperato dal candidato A già verificato. Nei file C con terminazioni miste sono state ripristinate le terminazioni originali riga per riga; contenuto normalizzato identico al candidato testato.
- Audit statico comparativo: 272 token non trasponibili e 2 anomalie strutturali negli originali disponibili; zero nel candidato. Originale Cristo assente dallo ZIP, verificato nel precedente checkpoint A.
- Runtime Node: 13.669 token accordo, 341.725 verifiche di trasposizione (-12..+12), 4.375 rendering su DOM simulato, zero difformità; 6 fallback conservativi preesistenti di Siyahamba, senza perdita di contenuto. Test ufficiali Node catalogo/playlist/preferenze 12/12; generazione locale snapshot schema 1 ripetibile, 175 brani; registri invariati.
- Sul candidato byte-identico al tree previsto (175/175 blob), ripetuti i 12 test Node con esito positivo e la generazione deterministica dello snapshot: 250522 byte, SHA-256 00ae1eabc966de85343cedfc812b7120c6494f002aaf14a4d92fe9718c4967d0. Prova locale, non una revisione pubblicata.
- Riserva: Chromium reale non disponibile nell’ambiente. Verificare rendering 360/768/1280, 120 code, regressione completa CI sul candidato effettivo, diritti di distribuzione. Nessuna accettazione o pubblicazione implicita.

## Registro di riferimento incrementale

[Baseline D63](24_bonifica_crd_baseline.json): per ogni SongRef (collectionId comune e songId) contiene percorso, blob Git SHA-1 precedente e blob candidato, più ID ritirato. È un riferimento di audit, non un nuovo contratto runtime né un registro di identità alternativo. Non contiene accordi, testi o copie del repertorio.

Lo stato è **candidate_pending_acceptance**: AC00 deve registrare la revisione Git effettivamente accettata (acceptedCommit) e lo stato accepted solo dopo il collaudo, l'integrazione e la verifica che il tree reale dei CRD corrisponda al candidato. Se il candidato cambia, aggiornare i blob interessati e reiterare le verifiche pertinenti. Non usare data di modifica locale o timestamp ZIP come fonte di confronto.

Dopo accettazione, in un checkout locale aggiornato e pulito:
```bash
git diff --name-status -M <acceptedCommit> HEAD -- songs/ song-ids.json collections.json
git ls-tree -r HEAD -- songs/
```
Il primo comando elenca le differenze nette; il secondo fornisce i blob attuali senza leggere i brani. Confrontare anche il manifest per chiave permanente, non soltanto il nome: nuovo UUID = aggiunta; UUID esistente e blob diverso = modifica; percorso diverso a UUID invariato = rinomina/spostamento; UUID non attivo = ritiro. Blob invariato e identità invariata = nessuna bonifica musicale necessaria. Distinguere variazioni di fine riga e metadati dalle modifiche musicali; segnalare anche eventuali incongruenze o registri divergenti. Verificare la storia Git quando occorre rilevare modifiche successivamente annullate. Se D61 cambia la struttura fisica, usare la radice effettiva di ogni raccolta e il SongRef invariato.

## Prompt riutilizzabile per AC01

Copiare il seguente mandato e sostituire i campi tra parentesi quadre. L'approvazione del prompt non autorizza automaticamente commit, merge o pubblicazione.

> # AC01 — Bonifica incrementale CRD
>
> **Modello consigliato:** GPT-6.2 Sol – Instant per ricognizione e modifiche puntuali; Medium per correzioni multiple, audit comparativo e test; High soltanto per criticità di parsing, trasposizione o integrità non risolvibili con Medium. Preferire blocchi circoscritti senza ridurre qualità o copertura.
>
> Repository: https://github.com/dannyb78/accordi
>
> Coordinamento AC00. Mandato: [Issue/decisione]. Ultimo checkpoint accettato: [SHA o riferimento al manifest di audit]. Perimetro/autorizzazioni: [specificare].
>
> 1. Leggere README, AGENTS, STATUS, docs/24_bonifica_crd.md e registro di riferimento. Verificare main, repertoire-data, branch, PR, registri e modifiche concorrenti. Se il riferimento è ancora un candidato non accettato, completare il checkpoint anziché dichiararlo baseline definitiva.
> 2. Confrontare SongRef, percorso e blob Git rispetto all'ultima verifica accettata. Elencare aggiunte, modifiche, rinomine, ritiri e incongruenze; limitare l'audit dei contenuti ai brani nuovi/modificati, salvo regressione o richiesta esplicita di audit completo. Utilizzare esclusivamente CRD forniti dall'utente o archivio locale autorizzato; non recuperare opere protette da fonti esterne.
> 3. Audit temporaneo in sola lettura: accordi su righe autonome, ChordPro, parentesi, direttive, commenti, copyright, notazione IT/EN, bassi, suffissi, trasposizione, allineamento e posizioni terminali. Segnalare file/riga/categoria/severità. Distinguere errore oggettivo da ambiguità musicale. Conservare testi e armonie, non inventare accordi mancanti.
> 4. Applicare localmente soltanto correzioni autorizzate. Preservare UUID, percorsi, playlist, preferenze, commenti, copyright e terminazioni di riga ove possibile. Le decisioni D63 specifiche dei singoli brani non sono regole universali. Raggruppare in una sola sessione i dubbi musicali effettivi da chiarire con Daniele.
> 5. Confrontare prima/dopo: contenuto non musicale, ordine e numero degli accordi salvo correzioni autorizzate, hash e riferimenti. Testare parser effettivo, trasposizione -12..+12, rendering 360/768/1280 e posizioni terminali; regressione e generatore readOnly. Distinguere DOM simulato da Chromium reale e collaudo fisico; non dichiarare positivi test non eseguiti.
> 6. Predisporre un unico candidato contenente soltanto le modifiche necessarie. Non modificare parser per compensare CRD errati, non introdurre tool permanenti, workflow o dipendenze; non riattivare RF21. Verificare diritti di distribuzione. Scout non pubblicabile. Coordinare branch/PR Draft, Ready, CI, merge, pubblicazione e migrazione secondo autorizzazioni distinte.
> 7. Restituire ad AC00 il rapporto con elenco correzioni, dubbi residui, test/esiti, integrità, riserve, commit/PR se autorizzati e modello consigliato. Aggiornare il manifest di audit con le identità e i blob effettivi; registrare stato accepted e SHA definitivo solo dopo accettazione AC00. Conservare il precedente checkpoint nella storia Git.

