# 04 · Interfaccia

Dal catalogo filtrabile aprire il brano. Conservare gli a capo e le righe vuote. Sugli schermi stretti provare a capo aggiuntivi mantenendo insieme accordo e sillaba. Evidenziare gli accordi e lasciare accessibili trasposizione, ripristino, avvio, pausa e velocità.

Da una playlist mostrare precedente, posizione corrente sul totale e successivo. Verificare i limiti al primo e ultimo elemento. Separare i comandi amministrativi dalla consultazione. La verifica dei permessi deve avvenire anche lato servizio.

## Catalogo locale v0.3

La vista iniziale ordina i titoli in italiano. La ricerca per sottostringa confronta titolo, nome file con estensione e artista, ignorando maiuscole e accenti. Mantiene la grafia originale. Il contatore indica il numero di risultati e Azzera ripristina il catalogo. Per gli omonimi compare il percorso completo anche dopo il filtro.

Aprendo un risultato si parte dall’inizio e dalla tonalità originale. Il pulsante Catalogo ferma lo scorrimento e ripristina posizione e filtro. Un riferimento assente produce un avviso e lascia visibile l’elenco.

## RF14
Un solo comando passa fra catalogo e lettore. È rappresentato da un'icona monitor/schermo con lucchetto, senza testo visibile. Tooltip e nome accessibile descrivono lo stato restituito dal browser; l'evidenziazione compare soltanto quando il Wake Lock è effettivamente acquisito. [Prova e limiti](11_utilizzo.md).

## RF22 · Modalità canta / nascondi accordi

Nel lettore, un pulsante alterna la visualizzazione degli accordi: chitarra quando sono visibili, microfono quando sono nascosti. Il pulsante mantiene il nome accessibile «Modalità canta» e comunica lo stato con aria-pressed; il suggerimento indica l'azione successiva. Il testo, le note, le strofe e le interruzioni restano invariati. In modalità canta gli accordi non occupano spazio verticale; le righe composte soltanto da accordi scompaiono, mentre restano le righe vuote intenzionali del testo. La trasposizione continua ad aggiornare gli accordi nascosti, che ricompaiono già trasposti al ripristino.

La scelta iniziale è «accordi visibili». Si conserva in sessionStorage per la sessione della scheda, anche tra brani, catalogo, playlist e ricaricamento; una nuova sessione parte dalla modalità suona. Nessuna scrittura su CRD, playlist o preferenze condivise.

## v0.6a · Selezione della raccolta

Con una raccolta il selettore è nascosto. Con più raccolte si parte dalla prima e si può cambiare dal catalogo. Il lettore mostra il nome della raccolta sopra il titolo. Filtro e posizione verticale sono in memoria per raccolta finché il documento rimane aperto. Una raccolta vuota e una ricerca senza risultati hanno messaggi distinti.

Il tasto Catalogo funziona anche nel file autonomo. Sul web Indietro e Avanti usano il riferimento composto. Se dopo Indietro si cambia raccolta e si preme Avanti, si riapre il brano nella raccolta originaria. Un riferimento scaduto mostra il catalogo con avviso. Il cambio raccolta non aggiunge passaggi alla cronologia né interrompe il Wake Lock.

## M03 · Navigazione generale dopo il primo collaudo

Libreria raggruppa catalogo, ricerca e selezione raccolta. Playlist comprende consultazione ed editor. Impostazioni ospita la sessione amministrativa. La barra resta in alto e indica la sezione di provenienza. Nel lettore le icone conservano nome accessibile, suggerimento e area di tocco di 44 px. La barra si nasconde durante la lettura a schermo intero tramite Fullscreen API. Nessun nuovo comando di attivazione del tutto schermo. I comandi di ritorno contestuali restano distinti dai collegamenti generali. La bozza resta recuperabile dopo il cambio di sezione.

### M03.2 · Comandi del lettore

Daniele ha confermato il menu e le operazioni di creazione, modifica ed eliminazione delle playlist nella M03.1. In M03.2 Schermo è l’ultimo comando a destra, rappresentato da una sola icona monitor/lucchetto, senza testo visibile e con nome accessibile esteso. Il pulsante resta lo stesso passando tra Libreria, Playlist, Impostazioni ed editor. Nel lettore usare l’icona Libreria per tornare al catalogo. Il comando Lista torna alla playlist di provenienza, accanto ai comandi di sequenza. Trasposizione e autoscroll occupano una riga dedicata. Le build senza menu conservano i comandi precedenti.

In Chromium a 360 px la testata di un brano dalla libreria passa da 156 a 100 px. Verificare anche sul dispositivo fisico. La prova automatica simula il Wake Lock, che il browser headless può rifiutare.

### v0.7 M03 · Menu e Wake Lock

A 360, 768 e 1280 px in Chromium il menu precedente misurava 52 px in Libreria e 44 px nel lettore. Le etichette entrano nella stessa altezza di 44 px anche sullo schermo stretto. Mantenute in tutte le viste, con scomparsa durante la lettura in Fullscreen API. Collaudo locale M03 confermato da Daniele. Nessuna misura fisica aggiuntiva comunicata.

Il comando Schermo usa esclusivamente l'icona monitor/lucchetto, senza etichetta visibile né spunta. Evidenziazione verde soltanto quando il blocco è effettivamente attivo; tooltip e nome accessibile distinguono scelta, stato attivo, sospensione, rifiuto e indisponibilità. Il codice di acquisizione e rilascio non cambia.

## RF24 · Rifinitura visiva dei comandi lettore · #105

- In modalità suona, l'icona della chitarra è sostituita da una nota musicale; in modalità canta resta il microfono.
- I controlli sono raggruppati visivamente per funzione. La dicitura piccola «Traspositore» precede i pulsanti − / 0 / +.
- La spaziatura tra gli strumenti della barra è aumentata e verificata anche su schermi stretti.
- Avvia/Pausa usa il colore di evidenza soltanto quando l'autoplay è attivo (Pausa), tramite lo stato effettivo `data-active` e `aria-pressed`. In pausa o a fine scorrimento torna allo stile neutro, in coerenza con il comando Wake Lock, che si evidenzia soltanto quando il blocco è effettivamente acquisito.
- Sopra il titolo non compare un marchio sostitutivo: la riga dei metadati è nascosta quando raccolta, artista e tonalità non forniscono contenuti.


## RF19 · Ridimensionamento del titolo · #117

I controlli A− / A+ applicano la stessa scala a titolo, testo e accordi. Il titolo mantiene la gerarchia tipografica ed è ridimensionato in modo proporzionale anche quando il valore base dipende dal viewport. Restano invariati scala 100%, passo 10%, limiti 70–150% e persistenza temporanea in sessionStorage. Nessuna preferenza permanente o modifica ai dati musicali.

## Rifinitura UI · Allineamento Modalità canta · #128

Il pulsante Modalità canta è allineato verticalmente agli altri comandi del lettore. Su desktop la barra di navigazione si estende all'altezza dei controlli e il bordo inferiore del pulsante coincide con quello della riga dei controlli A−/A+; su viewport mobile il pulsante resta allineato in alto al comando Catalogo. La correzione riguarda esclusivamente la disposizione visiva: icone, dimensioni, stato accessibile e comportamento RF22 restano invariati. Verifica automatica Chromium a 360, 768 e 1280 px nella PR #129.

## Review UI AC00 · barra globale e stato PWA · Issue #136

La navigazione principale mantiene le etichette testuali dei tre tab Libreria, Playlist e Impostazioni: la valutazione #85 ha concluso che la variante solo icone recupera poco spazio e riduce l'immediatezza. I controlli di stato e blocco a destra sono invece esclusivamente iconici, senza testo visibile. Tooltip e nomi accessibili restano disponibili.

Ordine da sinistra a destra nella parte destra della barra: indicatore connessione/sincronizzazione, indicatore aggiornamento, Wake Lock monitor/lucchetto all'estrema destra.

### Indicatore connessione e disponibilità locale

Un solo spazio iconico con quattro stati principali:
1. **Online, sincronizzazione in corso:** frecce circolari illuminate e animate durante la sincronizzazione dei dati o l'installazione di un aggiornamento applicativo.
2. **Online, aggiornato e sincronizzato:** Wi-Fi illuminato.
3. **Offline, repertorio locale disponibile:** Wi-Fi barrato illuminato; l'app resta utilizzabile con la copia locale.
4. **Offline, repertorio locale non disponibile:** Wi-Fi barrato con X, attenuato/spento.

Lo stato offline dipende dalla verifica effettiva del precache PWA (tutte le risorse attese presenti), non dalla sola assenza di rete. La build HTML autonoma aperta con file:// segnala repertorio locale pronto perché il catalogo è incorporato nel file stesso. Tooltip e nome accessibile distinguono i quattro stati. Un errore di sincronizzazione online usa le frecce statiche in ambra e comunica che è conservata l'ultima copia locale valida.

### Indicatore aggiornamento PWA

Icona dedicata illuminata solo quando un nuovo service worker è effettivamente disponibile in attesa; inattiva altrimenti. La verifica avviene all'avvio, al ritorno in foreground e ogni 60 secondi mentre la pagina è visibile e online. Non viene forzato alcun refresh e la lettura resta attiva fino alla normale chiusura delle finestre richiesta dal flusso PWA.

### Impostazioni e release

Il comando «Aggiorna dati condivisi» mantiene la rilettura pubblica per l'ospite e la rilettura autenticata dei due documenti per l'amministratore, senza PUT automatici. Le Impostazioni mostrano revisione applicativa breve, eventuale revisione dello snapshot dati di fallback (distinta dai dati live) e timestamp di build UTC. I metadati sono incorporati nella build e disponibili offline, senza telemetria o richieste aggiuntive.

Verifiche responsive e funzionali a 360, 768 e 1280 px; nessun testo visibile sui tre controlli iconici; nessuna modifica a Wake Lock, CRD, UUID o dati musicali.

## Stato della review grafica pubblicata · 24 dicembre 2026

La revisione aggregata della PR #136 è ora disponibile nella Preview dopo il deploy manuale riuscito [#51531470396](https://github.com/dannyb78/accordi/actions/runs/51531470396), sul commit `e5002d9a0b0840790b7ce6832616248e94ed90db`. I test automatici della pipeline sono verdi. Questo attesta la disponibilità tecnica, non l'accettazione finale dell'interfaccia: l'utente ha segnalato che la revisione richiede correzioni e fornirà le indicazioni. Non anticipare modifiche o interpretazioni; registrare le richieste in Issue con criteri di accettazione prima dell'implementazione.

La prossima review dovrà ricognire le Issue UI ancora aperte, includere #131 (informazioni release nelle Impostazioni, priorità bassa) e accorpare in un'unica PR le modifiche grafiche compatibili, mantenendo tracciamento distinto per ciascuna Issue.
