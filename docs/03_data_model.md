# 03 · Dati locali v0.3

> **I07 (28 dicembre 2026):** le istruzioni e le evidenze relative a HTML autonomo, Demo/Preview sono storiche. Per i comandi operativi e le prove correnti vale [I07](22_dismissione_legacy.md#html-autonomo) e il [README](../README.md).

## Contratto AC01 → AC03

`npm run build` produce `dist/catalog.json`, un array ordinato per percorso (ordine delle stringhe JavaScript). Questo indice resta compatibile con la prima raccolta. Vite espone tutte le raccolte tramite `SONG_COLLECTIONS`. Esempio sintetico escluso dall’indice reale

```json
[
  {"id":"ab8e89d2-8cf0-4c65-a7a2-cab467ad896c","path":"songs/L'alba.crd","title":"L'alba","artist":"Esempio","key":"F#m"},
  {"id":"d3471753-ddbe-432c-9633-19ee93ed03ae","path":"songs/Alba II.crd","title":"L'alba"}
]
```

- `id` è una stringa opaca permanente. Copie e omonimi hanno ID distinti. Non usare posizione, titolo, nome file o hash come chiave.
- `path` è il percorso esatto relativo alla radice, con separatore / e senza ./ iniziale. Per la ricerca ricavare il nome dal segmento finale. Normalizzare solo le chiavi di ricerca.
- `title` usa l’ultimo titolo non vuoto (title o t, anche senza graffa finale), altrimenti il nome del file senza estensione. Il lettore condivide readTitle e conserva il testo successivo alla direttiva.
- `artist` e `key` sono stringhe assenti se manca la direttiva autonoma corrispondente. Vale l’ultimo valore non vuoto. Nessuna deduzione da accordi, commenti o nomi. Visualizzare i valori come testo.

In main.ts si usa il [contratto delle raccolte](16_raccolte.md). La coppia `{collectionId, songId}` identifica ogni brano, anche quando il selettore è nascosto. `resolveSong` restituisce brano e sorgente nella stessa raccolta oppure undefined. Il campo path è relativo alla raccolta. Nessuna ricerca globale di riserva. sample.json serve solo alla regressione.

## Registro versionato song-ids.json

Ogni coppia contiene UUID e percorso oppure null per gli ID ritirati. Non rigenerare il registro. Controllare il diff insieme a songs/ in ogni PR. La scansione ricorsiva legge .crd anche maiuscolo in UTF-8 all’avvio di Vite e in build. Riavviare dev dopo cambi all’archivio.

1. Per aggiungere, copiare il file in songs/ e lasciare la registrazione al workflow repertoire.yml secondo I05/I06. Per una verifica locale senza scritture usare `node --input-type=module -e "import {loadCollections} from './collections.mjs'; console.log(loadCollections('.',{readOnly:true}).map(c=>c.catalog.length))"` (rifiuta UUID mancanti). L’UUID è casuale solo alla prima registrazione. Due copie di lavoro devono condividere il registro aggiornato prima di usare i nuovi ID.
2. Per modificare lo stesso brano lasciare invariata la coppia. Per rinominare, spostare il file e cambiare solo il percorso della coppia esistente prima della build. Aggiornare anche sample.json se coinvolto. Nessuna corrispondenza automatica per somiglianza.
3. Per un ritiro autorizzato sostituire il percorso con null senza cancellare la coppia. Un altro brano allo stesso percorso riceverà un nuovo UUID. Anche per una sostituzione diretta ritirare prima il vecchio ID, poiché a percorso invariato la build presume continuità.
4. Percorsi mancanti, associazioni doppie o ID ripetuti bloccano la build. Correggere il registro confrontandolo con Git prima di riprovare. Un percorso mancante nel campione richiede anche la revisione del campione.
5. Con Node 24 eseguire `npm ci` e `npm test` con CHROMIUM impostato sul browser disponibile. Non versionare dist/.

Dalla v0.6a i riferimenti per playlist e preferenze sono coppie (collectionId, songId). Vedi [contratto M01](16_raccolte.md). La sincronizzazione privata è futura. Il catalogo locale contiene percorsi potenzialmente personali e non va pubblicato.

## Dalla copia di prova al repertorio definitivo

La consegna di RF01 è il generatore. I 168 record descrivono il collaudo iniziale v0.3. `dist/catalog.json` è un prodotto della build, escluso da Git. Non editarlo né importarlo come fonte. Il registro versionato è invece lo stato persistente delle identità.

Prima della prima build o dell’avvio di Vite sul repertorio definitivo, preparare su branch dedicato il confronto fra i due archivi. Conservare gli ID solo per le corrispondenze confermate, aggiornando i percorsi. A parità di nome verificare comunque che sia lo stesso brano. Risolvere i dubbi con Daniele prima di assegnare le identità. Per le voci di prova escluse dal repertorio dopo approvazione, conservare l’ID con percorso null. Se i due insiemi sono del tutto indipendenti, ritirare tutte le vecchie associazioni. Non cancellare il registro.

Verificare il campione di regressione con AC03. Generare l’indice, controllare che ogni CRD abbia una voce, confrontare due build e verificare i riferimenti di eventuali liste e preferenze. Versionare il registro insieme ai cambi autorizzati dell’archivio. La procedura non autorizza la rimozione dei CRD.

## v0.6b · Playlist

Il [contratto M02](17_playlist.md#m02--contratto-dati-v1--ac01) usa un documento versionato pubblico con UUID delle liste e sequenze di SongRef. L’ordine e le occorrenze appartengono alla lista. Le preferenze future restano esterne.

## v0.7 · Preferenze pubbliche condivise

[Contratto M02](18_preferenze.md#m02--contratto-dati-v1) per preferences.json. Identità SongRef indipendente da playlist e contenuto CRD. D22 e D23 prevalgono sulle precedenti ipotesi di riservatezza. Solo lettura pubblica e scrittura amministrativa D21.
