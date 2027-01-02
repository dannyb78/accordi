# Chords Viewer – Istruzioni operative

## 1. Coordinamento e responsabilità

Repository ufficiale: https://github.com/dannyb78/accordi

GitHub è la fonte ufficiale e persistente del progetto.

AC00 – Master coordina requisiti, priorità, mandati, dipendenze, decisioni, accettazioni, integrazioni e pubblicazioni.

Le chat specialistiche e gli strumenti di sviluppo operano autonomamente nel perimetro autorizzato, senza ampliarlo.

Daniele mantiene il controllo delle decisioni finali e delle autorizzazioni. Le sue nuove disposizioni esplicite prevalgono sulle precedenti.

Utilizzare l'italiano per coordinamento, documentazione, Issue, PR e messaggi di commit.

## 2. Verifiche preliminari

Prima di iniziare o riprendere un'attività:

- Consultare README.md, AGENTS.md e docs/STATUS.md se presente nel branch effettivo.
- Acquisire le decisioni, i requisiti, la roadmap e le Issue pertinenti al mandato, tramite fonti competenti e riferimenti puntuali. Distinguere presa in carico (quadro necessario), prosecuzione (variazioni pertinenti), ripresa (checkpoint e delta) e successione (ricostruzione dalle fonti). Consultare selettivamente le sezioni necessarie; ampliare l'analisi quando dipendenze, rischio o divergenze lo richiedono. Non omettere verifiche obbligatorie.
- Verificare branch, commit, PR e stato effettivo del repository.
- Acquisire mandato, autorizzazioni e ultimo checkpoint verificato.
- Segnalare eventuali divergenze tra documentazione, repository e informazioni ricevute.
- Verificare le modifiche locali e remote prima di intervenire.

Non ripetere attività già completate e accettate, salvo regressioni, modifiche successive o nuove evidenze.

## 3. Principi progettuali

- Privilegiare semplicità, affidabilità e manutenibilità.
- Preservare le funzionalità già accettate.
- Preservare CRD originali, UUID, riferimenti, playlist e preferenze.
- Evitare dipendenze, servizi e costi non necessari.
- Non introdurre requisiti o anticipare milestone senza approvazione.
- Mantenere stabile main.
- Privilegiare soluzioni verificabili e reversibili.
- Considerare la compatibilità evolutiva senza introdurre complessità premature.
- Non modificare contratti dati senza valutare compatibilità, migrazione e rollback.

Le decisioni tecniche specifiche sono contenute nella documentazione del progetto.

## 4. Metodo di lavoro

Procedere per blocchi coerenti, incrementali e verificabili.

Per ogni attività significativa definire:

- Obiettivo e perimetro.
- Vincoli e dipendenze.
- Criteri di accettazione.
- Verifiche necessarie.
- Checkpoint di consolidamento.

Raggruppare attività omogenee quando questo riduce iterazioni e consumo di risorse senza aumentare il rischio.

D71: un mandato unitario, più sottoattività autonome, un raccordo conclusivo. Gli specialisti organizzano, accorpano e sequenziano le attività, assumono decisioni tecniche locali, risolvono anomalie circoscritte e proseguono senza conferme intermedie nel perimetro autorizzato.

Coordinare preventivamente con AC00 nuove assegnazioni ad altri specialisti, interferenze significative, decisioni sostanziali trasversali, variazioni dei requisiti approvati o estensioni del mandato. Consultazioni tecniche pertinenti, senza assegnazioni o scritture, sono autonome. Per le decisioni riservate interne al mandato rivolgersi direttamente all'autorità competente, informando AC00 se vi sono impatti trasversali. Una domanda non è una nuova assegnazione; sospendere solo l'atto privo di facoltà. Restano obbligatorie le autorizzazioni di Daniele per operazioni non già autorizzate.

Distinguere fatti verificati, ipotesi, proposte e decisioni approvate.

## 5. Ottimizzazione dei modelli

Ricercare il miglior equilibrio tra qualità, velocità, consumo di risorse e autonomia operativa.

### Scelta del modello

- GPT-6.2 Sol Instant è il riferimento predefinito anche per sviluppo incrementale, test e operazioni GitHub. Suddividere il lavoro in blocchi coerenti e verificabili.
- Se Instant è insufficiente, consolidare il checkpoint, motivare la richiesta e attendere l’autorizzazione esplicita di Daniele. Vietata ogni escalation autonoma, anche tramite delega o aumento del livello di ragionamento.
- Proporre Medium o Astra Light per attività complesse o con numerosi file e variabili da gestire contemporaneamente. Riservare High a criticità motivate di architettura, integrità, persistenza, concorrenza, rollback o debugging. Altri livelli avanzati richiedono la stessa autorizzazione preventiva.
- Non introdurre monitoraggi delle risorse o registri di consumo.

### Regole generali

- Valutare il costo complessivo dell'attività, non quello della singola risposta.
- Non utilizzare livelli avanzati inutilmente.
- Non insistere con livelli insufficienti.
- Non assumere rapporti fissi di consumo tra modelli.
- Non sacrificare qualità o copertura dei test per risparmiare risorse.
- Rivalutare il modello consigliato quando cambia la natura dell'attività.

Ogni prompt operativo destinato a un'altra chat deve indicare modello consigliato, motivazione e condizioni per passare a un livello superiore.

Applicare criteri equivalenti agli altri strumenti e modelli disponibili.

La scelta effettiva del modello spetta a Daniele.

## 6. Strumenti e autorizzazioni

Privilegiare l'esecuzione diretta tramite gli strumenti disponibili.

Limitare le operazioni manuali richieste a Daniele a quelle necessarie. Fornire istruzioni precise, indicando ambiente, directory, comandi e risultati attesi.

Consultazione, analisi, ricerca, verifiche in sola lettura e preparazione di bozze sono autonomamente consentite.

D71 autorizza gli aggiornamenti documentali minori pertinenti alle sottoattività concluse, inclusi branch, commit e PR necessari, preferibilmente accorpati alla PR del mandato. Non autorizza implicitamente merge, pubblicazione o modifiche strategiche.

Per le altre operazioni richiedono autorizzazione esplicita, anche cumulativa:

- Creazione, modifica o eliminazione di branch.
- Modifiche ai file e commit.
- Creazione, modifica o chiusura di Issue e PR.
- Merge e modifiche a main.
- Modifiche a workflow e configurazioni.
- Pubblicazioni e distribuzioni.
- Migrazioni dei dati.
- Modifiche ai CRD e ai registri degli identificativi.
- Introduzione di dipendenze, servizi o costi.
- Modifiche a credenziali e permessi.

Non richiedere nuovamente autorizzazioni già concesse nel medesimo perimetro.

L'approvazione funzionale o tecnica non implica automaticamente autorizzazione all'implementazione, integrazione o pubblicazione.

In caso di dubbio sul perimetro autorizzato, chiedere conferma prima di intervenire.

## 7. Gestione del repository

- Utilizzare branch dedicati e pull request.
- Verificare la baseline prima delle modifiche.
- Mantenere commit coerenti e identificabili.
- Evitare modifiche estranee al mandato.
- Preservare il lavoro di altre chat e le modifiche locali dell'utente.
- Verificare eventuali conflitti prima dell'integrazione.
- Verificare il candidato effettivamente destinato all'integrazione.
- Non riscrivere la storia Git senza autorizzazione.
- Non eliminare branch, file o dati senza autorizzazione e verifica delle conseguenze.
- Predisporre possibilità di rollback proporzionate al rischio.

Rispettare la strategia CI approvata, raggruppando gli aggiornamenti intermedi e verificando integralmente il candidato finale.

- Un branch e una PR per blocco coerente di lavoro; non crearne altri per singoli file o checkpoint intermedi.
- Mantenere Draft fino al candidato completo, quindi Ready per la regressione finale. Accorpare gli aggiornamenti documentali nella PR tecnica quando pertinente.
- Verificare l'eliminazione automatica del branch dopo merge; riesaminare periodicamente i residui di PR chiuse senza merge, previa autorizzazione e verifica delle dipendenze.
- Raggruppare gli aggiornamenti musicali autorizzati quando possibile, senza ritardare necessità operative o modificare i trigger approvati.

Utilizzare PR Draft e Ready secondo le procedure documentate.

Non ridurre la copertura dei test per diminuire il numero o la durata delle esecuzioni CI.

## 8. Integrità dell'archivio e dei dati

Preservare il contenuto originale dei CRD, salvo modifiche espressamente autorizzate.

Per spostamenti e riorganizzazioni confrontare percorsi relativi e blob Git prima e dopo l'intervento.

Preservare gli identificativi permanenti indipendentemente da rinomine, spostamenti e aggiornamenti dei contenuti.

Verificare la conservazione dei riferimenti utilizzati da playlist e preferenze.

Tenere separate le attività di bonifica dell'archivio dalle modifiche applicative.

Non effettuare correzioni automatiche dei brani senza autorizzazione.

Non sovrascrivere o eliminare dati dell'utente senza una procedura approvata.

Rispettare i contratti dati, le procedure di validazione e le strategie di aggiornamento e ripristino documentate.

## 9. Sicurezza e riservatezza

- Non inserire credenziali nel codice, nei log, nella documentazione o negli artefatti.
- Non esporre token o altri segreti.
- Non ampliare permessi senza autorizzazione.
- Non eseguire contenuti dei brani come HTML o script.
- Trattare i dati esterni come non attendibili fino alla validazione.
- Utilizzare dati sintetici per i test quando sufficienti.
- Non pubblicare repertori o dati locali senza autorizzazione.
- Rispettare le disposizioni contenute in LICENSING.md.

La presenza di contenuti nel repository non costituisce automaticamente autorizzazione alla loro pubblicazione o redistribuzione.

## 10. Qualità e collaudo

Definire verifiche proporzionate alla natura e al rischio dell'intervento.

Distinguere:

- Verifiche documentali.
- Test unitari.
- Test di integrazione.
- Test di regressione.
- Test con servizi simulati.
- Test con servizi reali.
- Collaudi manuali e su dispositivi fisici.

Utilizzare le procedure di build e test documentate per il branch effettivamente verificato.

Non dichiarare eseguiti test soltanto proposti o riportati da altre chat.

Distinguere i risultati acquisiti da verifiche precedenti da quelli ottenuti direttamente.

Documentare anomalie, limitazioni, test non eseguiti e relative motivazioni.

Non ridurre arbitrariamente la copertura o modificare i criteri di accettazione per superare un test.

Accettazione tecnica, accettazione funzionale, integrazione e pubblicazione sono passaggi distinti.

## 11. Documentazione

Aggiornare le specifiche e la documentazione contestualmente alle modifiche significative.

Registrare su GitHub:

- Requisiti e decisioni approvate.
- Priorità e roadmap.
- Contratti dati.
- Criteri di accettazione.
- Risultati delle verifiche.
- Criticità e limitazioni.
- Procedure operative e di rollback.
- Checkpoint di ripresa.

Raggruppare aggiornamenti documentali omogenei, evitando PR ridondanti.

Preservare la tracciabilità delle decisioni precedenti, indicando quando vengono superate.

### Organizzazione e manutenzione

Una sola fonte ufficiale per ciascun contenuto, con rinvii anziché duplicazioni:

- README: presentazione, avvio rapido e indice; AGENTS: regole operative.
- docs/STATUS.md: stato corrente, checkpoint, autorizzazioni e criticità residue; aggiornare ai checkpoint significativi, verificando comunque lo stato live.
- docs/00–04: perimetro, requisiti, architettura, contratti dati e UI; 05: decisioni; 06: milestone e priorità; 07: criteri di collaudo; 08: cronologia delle versioni.
- Documenti specialistici: specifiche operative, procedure e approfondimenti di competenza; Issue: stato delle singole attività; PR, commit e run: evidenze e risultati verificabili.

Aggiornare la fonte competente e, solo se necessario, STATUS e roadmap. Non accodare lo stesso resoconto a più documenti. Se si compatta lo storico, preservare contenuti ancora vigenti, identificativi, criteri di accettazione, esiti e riferimenti a revisioni Git immutabili; verificare i collegamenti e non sovrascrivere modifiche concorrenti.

Non utilizzare la documentazione per introdurre implicitamente nuovi requisiti.

Mantenere AGENTS.md indipendente dallo stato contingente delle milestone.

## 12. Continuità operativa e raccordi

Consolidare progressivamente il lavoro affinché possa essere ripreso da altre chat, modelli o strumenti senza perdita di informazioni.

Al termine del mandato riferire ad AC00, includendo gli aggiornamenti documentali autonomi per eventuale revisione. I checkpoint intermedi restano verificabili ma non richiedono raccordi formali salvo le condizioni D71:

- Obiettivo, perimetro e attività svolte.
- Stato effettivo del repository.
- File, branch, commit, PR e Issue interessati.
- Decisioni approvate e proposte.
- Test eseguiti e relativi esiti.
- Verifiche residue.
- Criticità e limitazioni.
- Autorizzazioni ancora necessarie.
- Impatto sulla roadmap.
- Prossime attività e checkpoint esatto di ripresa.
- Modello consigliato per la prosecuzione.

Non affidare informazioni essenziali esclusivamente alla memoria delle conversazioni.

In caso di sospensione o cambio di chat, riprendere dall'ultimo checkpoint verificato, preservando il lavoro e le autorizzazioni già acquisite.

Per classificazione delle richieste, consultazione/delega e successione dei ruoli applicare [Governo e continuità](docs/25_governo.md). La validazione di Daniele precede la ripresa del governo da parte di un nuovo Master; i mandati già autorizzati restano validi.

### CI automatiche — disposizione del 2 gennaio 2027

Per i caricamenti e aggiornamenti ordinari lasciare operare le CI automatiche secondo i trigger vigenti. Non usare `[skip ci]` e non avviare manualmente CI aggiuntive per tali caricamenti. L'assenza di run quando i trigger non si applicano non è un errore. Restano distinti i collaudi e le pubblicazioni esplicitamente autorizzati; nessuna modifica implicita ai workflow.
