# 03 · Dati

Proposta da collaudare. Un registro associa ID permanenti ai percorsi in songs/. Il catalogo generato espone ID, percorso, titolo e, quando disponibili, artista e tonalità. Usare il nome del file senza estensione se manca il titolo. Aggiornare il registro durante una rinomina senza cambiare ID. Segnalare riferimenti mancanti.

Esempio di playlist JSON con ordine esplicito

```json
{"id":"p01","name":"Prova","songs":["s03","s01"]}
```

Tenere le preferenze di tonalità separate dalle liste e indicizzate per utente e ID brano. La persistenza privata sincronizzata resta da progettare. Evitare dati personali nel catalogo pubblico.
