# RF21 · Controllo sintattico dei CRD

## Fase 1 · Rapporto manuale da GitHub Actions

Il controllo è disponibile nel workflow **Audit sintassi CRD** (`.github/workflows/crd-syntax-audit.yml`).

### Avvio

1. Aprire **Actions** nel repository `dannyb78/accordi`.
2. Selezionare **Audit sintassi CRD**.
3. Premere **Run workflow** scegliendo il branch `main`.
4. Al termine, aprire la run e scaricare l'artifact **rapporto-sintassi-crd-N**.

Il rapporto è un file Markdown (`crd-syntax-report.md`). Il riepilogo viene mostrato anche nel riquadro di riepilogo della run. L'artifact è conservato per 14 giorni.

Il workflow si avvia esclusivamente manualmente. Non è collegato a push, modifiche del repertorio, dati condivisi o pubblicazione Preview. Usa solo Node.js e le API standard; non richiede dipendenze npm, token personali, e-mail o servizi esterni.

### Controlli eseguiti

La scansione ricorsiva include tutti i file con estensione `.crd` (senza distinzione tra maiuscole e minuscole) sotto `songs/`.

- Parentesi quadre degli accordi: segnala aperture e chiusure non bilanciate nella stessa riga.
- Parentesi graffe delle direttive: segnala aperture e chiusure non bilanciate nella stessa riga.
- Sezioni: verifica le coppie `{soc}` / `{eoc}` e `{sov}` o `{start_of_verse}` con `{eov}` o `{end_of_verse}`. Per la strofa sono accettati entrambi gli alias.
- Commenti: ignora le righe che iniziano con `#`, anche se precedute da spazi.

Il controllo **non valida la grammatica musicale degli accordi**. Verifica soltanto l'equilibrio delle parentesi quadre, così da non segnalare come errori sigle non standard ma intenzionali, per esempio `[F#m+]`, `[Caug]`, `[D/F#]`, `[F6/9]` e `[B7/4]`. Stringhe come `D/F#m` e `Mm-4/7` non sono interpretate come errori sintattici.

### Lettura del rapporto

Per ciascuna anomalia sono indicati percorso del file, riga, colonna, categoria e spiegazione. Il testo del brano non viene copiato nel rapporto. Anche in assenza di errori viene prodotto un rapporto con il numero di file analizzati e la dichiarazione esplicita che non sono state rilevate anomalie strutturali.

Il controllo è un aiuto alla revisione, non un validatore completo dell'intero linguaggio ChordPro: non giudica la correttezza musicale, la validità semantica di tutte le direttive o l'ortografia dei tag. Le segnalazioni vanno verificate prima di modificare il CRD. Non viene effettuata alcuna correzione automatica.

## Fase 2 · Diagnostica integrata nell'app

L'elenco dei brani con warning contestuali in Impostazioni resta l'obiettivo ideale, ma è separato dalla Fase 1 e può essere pianificato dopo v1 se l'impegno tecnico è significativo. Non è incluso nel workflow né in questa consegna.

## Test

Con Node 24, eseguire:

```sh
node --test scripts/audit-crd-syntax.test.mjs
```

I test coprono parentesi mancanti, direttive incomplete, marcatori di sezione, commenti, CRLF, i casi noti Altissimo e Il Signore è vivo e le sigle da non classificare come errori. La suite non legge né modifica i file effettivi in `songs/`.
