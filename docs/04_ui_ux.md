# 04 · Interfaccia

Dal catalogo filtrabile aprire il brano. Conservare gli a capo e le righe vuote. Sugli schermi stretti provare a capo aggiuntivi mantenendo insieme accordo e sillaba. Evidenziare gli accordi e lasciare accessibili trasposizione, ripristino, avvio, pausa e velocità.

Da una playlist mostrare precedente, posizione corrente sul totale e successivo. Verificare i limiti al primo e ultimo elemento. Separare i comandi amministrativi dalla consultazione. La verifica dei permessi deve avvenire anche lato servizio.

## Catalogo locale v0.3

La vista iniziale ordina i titoli in italiano. La ricerca per sottostringa confronta titolo, nome file con estensione e artista, ignorando maiuscole e accenti. Mantiene la grafia originale. Il contatore indica il numero di risultati e Azzera ripristina il catalogo. Per gli omonimi compare il percorso completo anche dopo il filtro.

Aprendo un risultato si parte dall’inizio e dalla tonalità originale. Il pulsante Catalogo ferma lo scorrimento e ripristina posizione e filtro. Un riferimento assente produce un avviso e lascia visibile l’elenco.

## RF14
Un solo tasto passa fra catalogo e lettore. La spunta rappresenta la scelta della sessione e il testo lo stato restituito dal browser. [Prova e limiti](11_utilizzo.md).

## RF22 · Modalità canta / nascondi accordi

Nel lettore, un pulsante alterna la visualizzazione degli accordi: chitarra quando sono visibili, microfono quando sono nascosti. Il pulsante mantiene il nome accessibile «Modalità canta» e comunica lo stato con aria-pressed; il suggerimento indica l'azione successiva. Il testo, le note, le strofe e le interruzioni restano invariati. In modalità canta gli accordi non occupano spazio verticale; le righe composte soltanto da accordi scompaiono, mentre restano le righe vuote intenzionali del testo. La trasposizione continua ad aggiornare gli accordi nascosti, che ricompaiono già trasposti al ripristino.

La scelta iniziale è «accordi visibili». Si conserva in sessionStorage per la sessione della scheda, anche tra brani, catalogo, playlist e ricaricamento; una nuova sessione parte dalla modalità suona. Nessuna scrittura su CRD, playlist o preferenze condivise.

## v0.6a · Selezione della raccolta

Con una raccolta il selettore è nascosto. Con più raccolte si parte dalla prima e si può cambiare dal catalogo. Il lettore mostra il nome della raccolta sopra il titolo. Filtro e posizione verticale sono in memoria per raccolta finché il documento rimane aperto. Una raccolta vuota e una ricerca senza risultati hanno messaggi distinti.

Il tasto Catalogo funziona anche nel file autonomo. Sul web Indietro e Avanti usano il riferimento composto. Se dopo Indietro si cambia raccolta e si preme Avanti, si riapre il brano nella raccolta originaria. Un riferimento scaduto mostra il catalogo con avviso. Il cambio raccolta non aggiunge passaggi alla cronologia né interrompe il Wake Lock.

## M03 · Navigazione generale dopo il primo collaudo

Libreria raggruppa catalogo, ricerca e selezione raccolta. Playlist comprende consultazione ed editor. Impostazioni ospita la sessione amministrativa. La barra resta in alto e indica la sezione di provenienza. Nel lettore le icone conservano nome accessibile, suggerimento e area di tocco di 44 px. La barra si nasconde durante la lettura a schermo intero tramite Fullscreen API. Nessun nuovo comando di attivazione del tutto schermo. I comandi di ritorno contestuali restano distinti dai collegamenti generali. La bozza resta recuperabile dopo il cambio di sezione.

### M03.2 · Comandi del lettore

Daniele ha confermato il menu e le operazioni di creazione, modifica ed eliminazione delle playlist nella M03.1. In M03.2 Schermo è l’ultimo comando a destra, con stato visibile e nome accessibile esteso. Il pulsante resta lo stesso passando tra Libreria, Playlist, Impostazioni ed editor. Nel lettore usare l’icona Libreria per tornare al catalogo. Il comando Lista torna alla playlist di provenienza, accanto ai comandi di sequenza. Trasposizione e autoscroll occupano una riga dedicata. Le build senza menu conservano i comandi precedenti.

In Chromium a 360 px la testata di un brano dalla libreria passa da 156 a 100 px. Verificare anche sul dispositivo fisico. La prova automatica simula il Wake Lock, che il browser headless può rifiutare.

### v0.7 M03 · Menu e Always ON

A 360, 768 e 1280 px in Chromium il menu precedente misurava 52 px in Libreria e 44 px nel lettore. Le etichette entrano nella stessa altezza di 44 px anche sullo schermo stretto. Mantenute in tutte le viste, con scomparsa durante la lettura in Fullscreen API. Collaudo locale M03 confermato da Daniele. Nessuna misura fisica aggiuntiva comunicata.

Always ON sostituisce Schermo nel menu. Nessuna spunta. Evidenziazione verde solo quando il blocco è effettivamente attivo. Lo stato testuale resta leggibile anche senza colore. Restano il nome accessibile esteso e la distinzione tra preferenza richiesta e blocco effettivo. Il codice di acquisizione e rilascio non cambia.

## RF24 · Rifinitura visiva dei comandi lettore · #105

- In modalità suona, l'icona della chitarra è sostituita da una nota musicale; in modalità canta resta il microfono.
- I controlli sono raggruppati visivamente per funzione. La dicitura piccola «Traspositore» precede i pulsanti − / 0 / +.
- La spaziatura tra gli strumenti della barra è aumentata e verificata anche su schermi stretti.
- Avvia/Pausa usa il colore di evidenza soltanto quando l'autoplay è attivo (Pausa), tramite lo stato effettivo `data-active` e `aria-pressed`. In pausa o a fine scorrimento torna allo stile neutro, in coerenza con Always ON, che si evidenzia soltanto con Wake Lock effettivamente acquisito.
- Sopra il titolo non compare un marchio sostitutivo: la riga dei metadati è nascosta quando raccolta, artista e tonalità non forniscono contenuti.


## RF19 · Ridimensionamento del titolo · #117

I controlli A− / A+ applicano la stessa scala a titolo, testo e accordi. Il titolo mantiene la gerarchia tipografica ed è ridimensionato in modo proporzionale anche quando il valore base dipende dal viewport. Restano invariati scala 100%, passo 10%, limiti 70–150% e persistenza temporanea in sessionStorage. Nessuna preferenza permanente o modifica ai dati musicali.

## Rifinitura UI · Allineamento Modalità canta · #128

Il pulsante Modalità canta è allineato verticalmente agli altri comandi del lettore. Su desktop la barra di navigazione si estende all'altezza dei controlli e il bordo inferiore del pulsante coincide con quello della riga dei controlli A−/A+; su viewport mobile il pulsante resta allineato in alto al comando Catalogo. La correzione riguarda esclusivamente la disposizione visiva: icone, dimensioni, stato accessibile e comportamento RF22 restano invariati. Verifica automatica Chromium a 360, 768 e 1280 px nella PR #129.
