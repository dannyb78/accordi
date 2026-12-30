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

La prossima review ha ora perimetro definito dalle Issue #150 e #151, da implementare in un'unica PR mantenendo tracciabilità separata. #131 (informazioni release nelle Impostazioni) è stata completata nella PR #136 e risulta chiusa.

## Prossima review UI · barra principale e lettore responsive · Issue #150 e #151 · 24 dicembre 2026

### Barra principale · Issue [#150](https://github.com/dannyb78/accordi/issues/150)

Rendere omogenei i tre controlli iconici a destra della barra principale (connessione/sincronizzazione, aggiornamento PWA, Wake Lock): dimensione visiva coerente, asse di allineamento comune e centratura orizzontale/verticale nei rispettivi contenitori. L'area del pulsante Wake Lock può restare leggermente più grande, ma l'icona monitor/lucchetto deve essere centrata al suo interno. Conservare stati, tooltip, nomi accessibili, aree di attivazione e comportamento già approvati. La correzione è globale e deve valere anche su desktop, non solo sui viewport stretti.

### Barra del lettore · Issue [#151](https://github.com/dannyb78/accordi/issues/151)

La disposizione si adatta allo spazio effettivamente disponibile, senza riconoscere marche, modelli o categorie di dispositivo e senza ottimizzazioni per le sole risoluzioni dei dispositivi personali.

La visibilità dei comandi segue anche la modalità funzionale:
- **Modalità accordi:** traspositore e tutti i controlli dell'autoscroll (avvio/pausa e velocità) restano disponibili.
- **Modalità Canta:** traspositore e controlli dell'autoscroll non vengono mostrati; entrando in questa modalità un eventuale autoscroll attivo viene fermato e non riparte automaticamente tornando alla modalità accordi. La tonalità già selezionata resta invariata.
- A−/A+ restano disponibili in entrambe le modalità.

Quando la modalità accordi è attiva e lo spazio è ridotto, la barra dei comandi occupa al massimo due righe. Il controllo della velocità/autoscroll deve avere ingombro contenuto e proporzionato, senza espandersi fino a occupare inutilmente una riga intera. Su spazi intermedi e ampi la barra conserva una disposizione ordinata e leggibile. La disposizione desktop corrente resta il riferimento da non regredire.

In questa fase non spostare A−/A+ accanto al titolo e non eliminare funzioni: intervenire prima sulla larghezza del controllo autoscroll e sulla visibilità contestuale. Le due Issue restano separate per la tracciabilità, ma le modifiche saranno implementate insieme in un'unica PR grafica.

### Verifica e stato

Verificare il layout su una matrice di viewport stretti, intermedi e ampi, con orientamenti diversi; i modelli fisici personali sono solo eventuali strumenti di controllo, non requisiti né target di sviluppo. Verificare anche la leggibilità del titolo/testo/accordi, l'assenza di overflow e la conservazione di RF19, RF22, trasposizione, autoscroll, Wake Lock e navigazione.

**Stato: pianificato.** Le issue e i requisiti sono consolidati; non sono ancora state apportate modifiche al codice applicativo né avviata una pubblicazione.



## Implementazione candidata · Issue #150 e #151 · 24 dicembre 2026

La barra principale usa contenitori coerenti e centratura esplicita per i glifi di connessione, aggiornamento e Wake Lock; l'area Wake Lock è leggermente più ampia, con SVG centrato. Il lettore applica la visibilità contestuale tramite una classe di modalità: in Modalità Canta nasconde traspositore e tutti i comandi autoscroll, incluso il ripristino velocità; l'eventuale autoscroll viene arrestato all'ingresso. La tonalità e i controlli A−/A+ restano invariati. Nei viewport stretti la velocità ha larghezza contenuta e i controlli si dispongono su non più di due righe. Le regole dipendono dallo spazio disponibile, non da dispositivi specifici. La CI #51611749708 è verde; resta il collaudo visivo della Preview prima del merge e della pubblicazione.

## I01.3 - Aggiornamento layout candidato PR #153

Il pulsante Canta e' l'ultimo comando del gruppo musicale.
Fino a 900 CSS px il layout Accordi usa due righe:
traspositore e A-/A+ nella prima; Avvia/Pausa compatto,
velocita' e Canta nella seconda.
La colonna velocita' misura 120 CSS px.
In Modalita' Canta restano A-/A+ e Canta su una sola riga.
La navigazione resta separata dai comandi musicali.
Oltre 900 px si conserva il layout orizzontale desktop.
Questa disposizione supera il precedente allineamento
mobile di Canta con Catalogo e la griglia a due colonne.
Stati, tonalita', accessibilita' e logiche restano invariati.
Collaudo locale positivo; accettazione definitiva pendente.


### I01.5 - Accettazione impaginazione transitoria (25/12/2026)

Collaudo HTTPS su Motorola Edge 60 Neo positivo.
Daniele accetta l'impaginazione corrente come soluzione
transitoria. Etichetta coro Palazzaccio visibile nel lettore.

Ottimizzazioni approvate, priorita media, dopo M02:
- Raggruppare Avvia/Pausa e velocita.
- Disporre i controlli su una sola riga quando lo spazio lo consente.
- Ottimizzare tablet e smartphone in orizzontale.
- Preservare Canta come ultimo comando.

Nessuna ulteriore modifica CSS nella PR #153.

## v0.8.1 · Lettore e libreria

Candidato AC03 del 29 dicembre 2026. Sostituisce le precedenti misure del lettore e le indicazioni storiche su avvio e velocità. Riferimenti #175, #177 e #165.

- Pacchetto e Raccolta usano una colonna comune per le etichette. I livelli con una sola scelta restano impliciti.
- Avvia e ripresa attendono cinque secondi. Il pulsante mostra 5…1 e poi Pausa. Un solo ciclo di animazione governa attesa e scorrimento. Pulsante, uscita, navigazione, cambio brano, Canta e pagina nascosta annullano senza ripartenza. Scorrimento manuale, velocità, carattere, notazione e trasposizione conservano lo stato.
- [Velocità e compatibilità D58](18_preferenze.md#v081--d58). Le dimensioni di Avvia e del comando numerico rimangono stabili. Canta chiude la fila musicale e mantiene i soli comandi del carattere e di ritorno alla modalità accordi.
- La notazione iniziale INTL si configura in Impostazioni sul dispositivo. Il comando IT/INTL indica la notazione corrente e la alterna per tutta la pagina, anche tra brani. Ricaricando si legge il valore configurato. La conversione avviene dopo la trasposizione, sulla fondamentale e sul basso. Suffissi, frazioni numeriche e sigle non riconosciute restano intatti. Il lettore conserva la prima riga visibile se cambia l'impaginazione.
- L'icona applicativa è attenuata a riposo, animata e inattiva durante l'installazione, evidenziata e azionabile quando il worker è in attesa. Errore distinto. Il comando mostra le istruzioni per la chiusura manuale di tutte le finestre dopo il salvataggio. Nessuna attivazione forzata. La sincronizzazione dati rimane separata.
- B06, decisione proposta ad AC00. Il worker attuale elimina le cache applicative precedenti durante activate. Forzare skipWaiting richiederebbe coordinare lettori, bozze, salvataggi e finestre concorrenti, conservare gli asset necessari ai vecchi client e verificare versione effettiva e offline dopo il cambio di controllo. Rinviare questo protocollo a un blocco dedicato.

### Prova fisica prima del rilascio

Su Motorola Edge 60 Neo e Samsung Tab S9 FE, in verticale e orizzontale, usare il candidato isolato con dati sintetici e scritture simulate.

1. Alternare i due pacchetti, verificare gli allineamenti, il filtro e la posizione. Aprire una playlist tra raccolte e tornare in libreria.
2. Avviare, annullare a metà, riprendere, modificare velocità e trasposizione durante l'attesa. Provare cambio brano, Canta, secondo piano e ritorno. Controllare Wake Lock e assenza di spostamenti dei comandi.
3. Provare 1, 10, 15, 60 e una voce storica 90. Verificare eredità, salvataggio della sola trasposizione, reset separati e totale. Nessuna scrittura sul repository condiviso.
4. Cambiare notazione durante lo scorrimento, anche con bassi e alterazioni. Verificare la stessa riga, cambio brano, Canta, default locale e riapertura.
5. Con due finestre e una bozza simulata verificare installazione, disponibilità e istruzioni senza ricaricamento. Salvare, chiudere entrambe, riaprire, verificare versione e avvio offline.

## v0.8.2 · Rifiniture lettore

B01 approvato da Daniele dopo il collaudo v0.8.1 (12/12 verifiche sui due dispositivi). Sostituisce la disposizione precedente e la dicitura IT/INTL nel lettore.

- Traspositore (−, valore, +), Carattere (A−, A+), Autoscroll (Avvia/Pausa, cursore, valore/reset), Visualizzazione (Do/C, Canta). Intestazioni comuni e distanze ridotte nei gruppi. Una o due righe, Canta ultimo.
- Do e C sono sempre visibili sullo stesso pulsante, con la scelta attiva evidenziata e sottolineata. L'etichetta accessibile esplicita stato e azione. Le regole RF16 restano invariate.
- Il [default locale della velocità](18_preferenze.md#v082--default-locale-della-velocità) è configurabile in Impostazioni, con la stessa scala D58. Il pulsante di reset indica il valore corrente e il default nel titolo.

Procedura di collaudo fisico per la regressione · su Edge 60 Neo e Tab S9 FE in verticale e orizzontale, verificare gruppi, assenza di sovrapposizioni e stabilità del countdown, Do/C durante lo scorrimento e Canta. Impostare 23 px/s, aprire un brano senza velocità esplicita e uno con valore esplicito, provare reset parziale e totale con scritture simulate; riaprire l'app offline, verificare default conservato e isolamento tra dispositivi. Le altre prove accettate della v0.8.1 restano valide.

Esito v0.8.2 comunicato da Daniele il 30 dicembre 2026 · Motorola Edge 60 Neo 12/12 e Samsung Tab S9 FE 12/12. Nessuna verifica in sospeso.
