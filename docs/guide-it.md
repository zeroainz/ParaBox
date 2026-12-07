# ParaBox · Scatola con maniglia e perni

Apri **index.html** (oppure la copia **ParaBox.html**) in Chrome, Edge o Firefox. Funziona offline. Seleziona **Italiano** in alto a destra. Al primo accesso la lingua è inglese. Il browser ricorda la scelta quando la memoria locale è disponibile. Salva le quote in JSON prima di chiudere la scheda. La configurazione iniziale ha il vano da **200 × 150 × 80 mm** (60 mm di profondità nel fondo e 20 mm nel coperchio), due clip, due cerniere, maniglia frontale, otto perni e otto fermi a R. Il pulsante **Modello originale senza accessori** richiama la versione storica da 120 × 70 mm. **Ripristina** riapre l’esempio con tutti gli accessori.

Il parametro **Spazio dita** aggiunge **18 mm** alla lunghezza determinata da supporti e bracci. Con la maniglia iniziale distesa a 0°, l’apertura è larga **85 mm**. Al centro, tra la parete e il bordo interno della presa, restano **57,8 mm**.

![Quote interne del modello iniziale in millimetri](ParaBox-200x150.svg)

Con la maniglia frontale distesa a 0°, l’ingombro totale è 208,52 × 235,46 × 84,8 mm. I pezzi si stampano separatamente.

## Quote e anteprima

- La lunghezza segue il lato delle clip. La larghezza va dalle clip alle cerniere. Le due altezze interne vanno dalle superfici piane al piano di chiusura. Gli angoli interni sono raccordati e il fondo ha uno smusso.
- Le quote esterne di ingresso sono riferite al guscio con clip e cerniere. **Ingombro totale** comprende anche maniglia e perni nell’angolo selezionato. La ferramenta aggiunta a mano resta esclusa.
- Il numero di supporti anteriori e posteriori è regolabile separatamente. I limiti dipendono da ingombri, spazio per i fermi e rampe di stampa.
- La guarnizione continua ha sezione 1,8 × 1,4 mm. La sede segue il perimetro. Il labbro del coperchio entra nominalmente di 0,3 mm nella guarnizione libera, simulando la compressione. Usa materiale deformabile e prova la tenuta.
- Trascina con il tasto sinistro per ruotare e con il destro per spostare. Gira la rotella per lo zoom. Premere il tasto centrale non muove il modello. Su touchscreen usa un dito per ruotare e due per spostare o cambiare lo zoom. Doppio clic per ricentrare. I pulsanti colorati mostrano e nascondono i pezzi. Maiusc + clic isola un gruppo. Disattivando l’ultimo gruppo tornano visibili tutti.

Se una quota è incompatibile, il programma mantiene visibile l’ultimo modello valido e blocca l’esportazione. Correggi il valore indicato prima di scaricare i pezzi.

## Maniglia

**Fondo · lato clip** è la configurazione da valigetta. Le clip vengono distanziate verso gli angoli. Le due staffe fanno corpo con il fondo. I bracci si allargano per lasciare spazio alle dita. Montali all’esterno delle staffe. Inserisci un perno per lato, con testa esterna e fermo interno. Per aprire le clip porta la maniglia a 0°. Piegandola verso il basso può sporgere sotto il fondo. Il configuratore indica la sporgenza.

**Fianco destro o sinistro** usa lo stesso principio. Le staffe si posizionano tra le nervature. Un angolo positivo solleva la maniglia.

**Sopra il coperchio** usa un arco con fulcri sui due fianchi del coperchio. La faccia esterna resta piana per la stampa. Le staffe hanno prefori ciechi profondi 5,25 mm. Usa due viti adatte alla plastica, con rondelle e lunghezza scelta in funzione dello spessore del braccio e della profondità disponibile. Lascia libertà di rotazione. In questa versione il peso passa dal coperchio e dalle chiusure. I perni della maniglia sono sostituiti dalle viti.

In **Staffe, fori e sezione** puoi regolare interasse e quota asse dal fondo, con 0 per il calcolo automatico. Sul coperchio la distanza tra i bracci dipende dalla scatola. Spessore, larghezza della presa e dei bracci, gioco laterale e diametro dei passaggi sono modificabili. La luce effettiva può superare quella richiesta per rispettare le distanze di montaggio.

## Perni a testa larga

Attivando **Genera perni stampabili**, le orecchie di fondo e coperchio passano ai fori da 3,4 mm con tetto a 45°. L’orientamento del tetto segue il verso di stampa di ciascun pezzo. Disattivando l’opzione tornano i fori originali per viti.

| Tipo | Copie di esempio | Gambo | Lunghezza totale |
| --- | ---: | ---: | ---: |
| Cerniera | 2 | 3,15 mm | 35,32 mm |
| Clip | 4 | 2,95 mm | 35,32 mm |
| Maniglia | 2 | 3,15 mm | 21,72 mm |

Il gioco predefinito è 0,25 mm **sul diametro**. Le clip hanno un passaggio da 3,2 mm. Il diametro del loro perno tiene conto di questo foro. La testa standard misura 5,4 × 2 mm. L’estremità appiattita passa nel foro del supporto e contiene l’occhiello trasversale da 1 mm. Puoi regolare diametro del foro del fermo, testa e gioco assiale. La testa dei perni della maniglia aumenta automaticamente se il gambo è grande.

1. Stampa un perno di prova. Verifica scorrimento, foro trasversale e scatto della clip. Se necessario correggi il gioco prima di produrre la serie.
2. Unisci fondo e coperchio e inserisci i perni delle cerniere. Con due cerniere procedi dai lati esterni verso il centro.
3. Infila il perno superiore della clip nel foro chiuso. La linguetta punta verso il basso e si aggancia al perno inferiore.
4. Monta la maniglia. Blocca ogni perno con un fermo a R stampato. In alternativa puoi disattivare i fermi stampati e usare una coppiglia o un filo metallico piegato. Per il foro nominale da 1 mm prova filo da 0,6–0,8 mm. Controlla che le estremità non interferiscano con le parti mobili.
5. Con più chiusure verifica anche lo spazio necessario per infilare i perni dall’esterno. La presenza di spazio a montaggio finito non garantisce l’accesso durante l’assemblaggio. Se le staffe ostacolano l’inserimento, modifica la disposizione o scegli ferramenta idonea.

## Fermi a R stampabili

Apri **Perni con fermo → Stampa fermi a R**. In **Ingrandisci il montaggio** puoi isolare un perno e il suo fermo, ruotarli e alternare le viste chiusa, esplosa e di stampa. Il pulsante **Scarica un fermo STL** esporta una sola copia. Il pacchetto completo indica il numero richiesto.

La stessa forma serve per cerniere, clip e maniglia. Con due cerniere e due clip servono sei fermi. La maniglia sul fondo ne richiede altri due. La maniglia sul coperchio usa invece viti. Per il foro nominale da 1 mm, la linguetta diritta misura 0,50 × 0,60 mm. Il fermo può essere provato anche sui perni della versione precedente con lo stesso occhiello.

1. Stampa piatto un solo fermo di prova in un materiale tenace, per esempio PETG. Con lo spessore iniziale di 0,60 mm puoi usare tre strati da 0,20 mm, incluso il primo. Controlla che lo slicer generi una linea continua lungo la linguetta. Un primo strato troppo schiacciato può impedire l’inserimento.
2. Allinea il ramo dritto con il foro. Il ramo elastico resta all’esterno, dal lato della punta del perno. Premi finché il dentino supera il lato opposto dell’occhiello. Prova una leggera trazione. Per rimuoverlo allarga appena la molla e tira la testa.
3. Sulle cerniere monta la testa del fermo verso il fondo, con la punta corta in alto. Con la testa in alto il coperchio può urtarla. Controlla che il perno non ruoti trascinando il fermo durante l’apertura. Sulle clip orienta la testa in alto sul perno superiore e in basso su quello inferiore.
4. Se la linguetta fatica a entrare, controlla che il foro sia libero e aumenta il gioco di poco. Se il fermo si sfila, verifica lo scatto del dente. Puoi regolare gioco, larghezza della molla, sporgenza del dente e altezza della presa. Il gioco indicativo riduce entrambe le dimensioni della sezione rettangolare rispetto al foro. Verifica sempre le quote effettive mostrate.
5. Per trasporto frequente, carichi importanti o se il fermo tende a ruotare, usa una coppiglia metallica a basso profilo e verifica il montaggio. La prova CAD non misura elasticità, tenuta o durata del fermo.

## Stampa ed esportazione

**Stampa** mostra ogni pezzo nell’orientamento del relativo STL, con tutte le copie necessarie. Il rosso segnala facce rivolte verso il basso oltre 45° rispetto alla verticale della parete. Il controllo è geometrico. Non simula ponti, raffreddamento, adesione o limiti del piatto.

- Fondo sulla base, coperchio capovolto e guarnizione distesa.
- Clip sul fianco con asse del foro verticale. Maniglia sulla faccia larga con smussi a 45°.
- Perni in verticale con testa sul piano. Valuta un brim per i pezzi sottili. I perni possono rompersi tra gli strati, soprattutto vicino all’occhiello. Per carichi importanti preferisci perni metallici e verifica anche le staffe e le chiusure. Nessuna portata è stata certificata.

**Esporta → STL → Tutti i componenti** crea uno ZIP con una forma per tipo, quantità nel nome, istruzioni in `assembly.txt` e parametri in `settings.json`. Puoi esportare anche un solo pezzo. **STEP** salva solidi separati in posizione chiusa con l’angolo maniglia scelto. La cronologia CAD originale non è inclusa. Per modificare nuovamente i parametri conserva il JSON con **Salva quote**. **Carica quote** legge anche le configurazioni della versione precedente.

## Verifica e manutenzione del progetto

Le viste aperta ed esplosa illustrano il montaggio. Controlla sul pezzo reale l’inserimento dei perni, la flessione delle clip, la rotazione del coperchio e la compressione della guarnizione. Le prove geometriche di una configurazione non garantiscono il funzionamento di tutte le varianti.

Per modificare l’app, aggiorna i sorgenti in `src/` e le guide in `docs/`. Con Node.js esegui `node src/test.cjs`, poi `node src/build.cjs`. Per pubblicare su GitHub Pages carica la cartella con `index.html` nella radice e seleziona il ramo `main` e la cartella `/ (root)` nelle impostazioni Pages.

## Crediti

ParaBox adatta [Rugged Box (Parametric) di Whity](https://www.printables.com/model/258431-rugged-box-parametric), basato sul lavoro di Yanev. Mantieni i crediti, indica le modifiche e condividi le geometrie derivate con la stessa [licenza CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) per uso non commerciale.
