# 04 · Interfaccia

Dal catalogo filtrabile aprire il brano. Conservare gli a capo e le righe vuote. Sugli schermi stretti provare a capo aggiuntivi mantenendo insieme accordo e sillaba. Evidenziare gli accordi e lasciare accessibili trasposizione, ripristino, avvio, pausa e velocità.

Da una playlist mostrare precedente, posizione corrente sul totale e successivo. Verificare i limiti al primo e ultimo elemento. Separare i comandi amministrativi dalla consultazione. La verifica dei permessi deve avvenire anche lato servizio.

## Catalogo locale v0.3

La vista iniziale ordina i titoli in italiano. La ricerca per sottostringa confronta titolo, nome file con estensione e artista, ignorando maiuscole e accenti. Mantiene la grafia originale. Il contatore indica il numero di risultati e Azzera ripristina il catalogo. Per gli omonimi compare il percorso completo anche dopo il filtro.

Aprendo un risultato si parte dall’inizio e dalla tonalità originale. Il pulsante Catalogo ferma lo scorrimento e ripristina posizione e filtro. Un riferimento assente produce un avviso e lascia visibile l’elenco.

## RF14
Un solo tasto passa fra catalogo e lettore. La spunta rappresenta la scelta della sessione e il testo lo stato restituito dal browser. [Prova e limiti](11_utilizzo.md).

## v0.6a · Selezione della raccolta

Con una raccolta il selettore è nascosto. Con più raccolte si parte dalla prima e si può cambiare dal catalogo. Il lettore mostra il nome della raccolta sopra il titolo. Filtro e posizione verticale sono in memoria per raccolta finché il documento rimane aperto. Una raccolta vuota e una ricerca senza risultati hanno messaggi distinti.

Il tasto Catalogo funziona anche nel file autonomo. Sul web Indietro e Avanti usano il riferimento composto. Se dopo Indietro si cambia raccolta e si preme Avanti, si riapre il brano nella raccolta originaria. Un riferimento scaduto mostra il catalogo con avviso. Il cambio raccolta non aggiunge passaggi alla cronologia né interrompe il Wake Lock.

## M03 · Navigazione generale dopo il primo collaudo

Libreria raggruppa catalogo, ricerca e selezione raccolta. Playlist comprende consultazione ed editor. Impostazioni ospita la sessione amministrativa. La barra resta in alto e indica la sezione di provenienza. Nel lettore le icone conservano nome accessibile, suggerimento e area di tocco di 44 px. La barra si nasconde durante la lettura a schermo intero tramite Fullscreen API. Nessun nuovo comando di attivazione del tutto schermo. I comandi di ritorno contestuali restano distinti dai collegamenti generali. La bozza resta recuperabile dopo il cambio di sezione.
