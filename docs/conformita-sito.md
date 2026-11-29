# Privacy, sicurezza e gestione del sito

Aggiornamento: 30 novembre 2026. Informativa e consenso: versione `2026-11-30.1`.

Questo documento distingue le misure realizzate nel progetto dalle operazioni da applicare nel locale e negli account dei fornitori. Non costituisce una certificazione di conformità legale.

## Dati e decisioni indicati dal titolare

- Titolare: **Curzio Davide**, titolare del Bar da Luciano.
- Sede e recapiti riportati nell'informativa: via Nazareth 20, 35128 Padova; P. IVA 03476210285; davide_patrizia@alice.it; 049 981 3795.
- Prima dell'adozione della nuova regola, il titolare aveva riferito che chat ed email venivano conservate senza una scadenza e consultate dallo staff.
- Il titolare ha approvato e successivamente confermato la nuova regola: cancellazione delle conversazioni ordinarie entro **90 giorni dalla visita**, oppure **dall'ultimo contatto se non segue una prenotazione**. Il termine è una scelta organizzativa adottata per questo trattamento, non un termine imposto in generale dalla legge.
- Il 30 novembre 2026 il titolare ha confermato come in regola gli aspetti esterni precedentemente elencati: contratti e accessi degli altri fornitori e correttezza degli allergeni rispetto alle preparazioni. **Confermato dal titolare; non verificato autonomamente in questa revisione.** Non viene attestata l'esecuzione materiale della cancellazione delle singole conversazioni.
- Hosting dichiarato: **Vercel Hobby gratuito**. Vercel resta escluso dalla conferma sugli altri aspetti esterni: piano per uso commerciale, contratto/DPA applicabile, impostazioni di conservazione e MFA restano da verificare nell'account.

## Misure presenti nel progetto

- Informativa in italiano, inglese, francese, tedesco e spagnolo, con titolare, finalità, basi giuridiche, destinatari, trasferimenti, conservazione e contatti per i diritti.
- Il modulo prepara la richiesta in memoria nel browser. Non esistono API o archivi del sito per le prenotazioni. Premendo il pulsante, i dati vengono comunicati a WhatsApp nell'URL, anche prima di inviare il messaggio nella chat. Il trasferimento dei dati, il collegamento all’informativa completa e le istruzioni di invio e conferma della prenotazione sono descritti nel dettaglio nativo “Privacy delle note e WhatsApp”, inizialmente chiuso sotto il campo note.
- Le note sono facoltative, limitate a 500 caratteri e possono contenere indicazioni organizzative e preferenze alimentari generali, ad esempio chiedere la disponibilità di un’opzione senza glutine, senza motivazioni mediche. Le indicazioni per non inserire diagnosi, allergie o altre informazioni sulla salute e dati delicati sono raccolte nello stesso dettaglio nativo “Privacy delle note e WhatsApp”, insieme ai due paragrafi sul trasferimento dei dati e sulla conferma della prenotazione e al collegamento all’informativa completa. La disponibilità e l’idoneità delle preparazioni richiedono conferma del personale.
- Maps e statistiche restano bloccati fino alla scelta. Le finalità sono separate; la revoca è disponibile dalla pagina Privacy e si sincronizza tra schede. Se il salvataggio delle preferenze fallisce, i servizi facoltativi restano disattivati nella pagina corrente.
- Gli eventi statistici escludono pagine amministrative e API; query e frammenti degli URL delle pagine sono rimossi. Non sono configurati eventi personalizzati o invii dei campi del modulo alle statistiche.
- Font locali e collegamenti esterni senza widget social incorporati.
- Dipendenze aggiornate e header HTTP di protezione. La CSP delle pagine pubbliche permette solo le risorse previste, ma conserva `unsafe-inline` per l'idratazione statica di Next. L'area amministrativa ha una CSP separata per mantenere compatibilità con Keystatic/GitHub.

Le modifiche locali diventano effettive sul dominio pubblico soltanto dopo la pubblicazione e la verifica del relativo deploy.

## Verifiche eseguite sulla versione locale

Il 30 novembre 2026 sono passati i 19 test del progetto, ESLint e la build di produzione. `npm audit` e l'audit delle sole dipendenze di produzione non hanno segnalato vulnerabilità note. Le risposte HTTP delle pagine pubbliche hanno restituito gli header previsti e l'HTML iniziale non include risorse esterne di tipo script, iframe o immagine.

Nel browser sono stati verificati il collegamento all'informativa presso il modulo, le preferenze inizialmente disattivate, l'attivazione della sola mappa senza statistiche, la persistenza della scelta durante la navigazione e il rifiuto di entrambi i servizi. Queste verifiche locali non sostituiscono il censimento delle richieste e dei cookie del dominio pubblico dopo il deploy.

## Applicazione della regola dei 90 giorni

1. Curzio Davide incarica le sole persone che devono gestire richieste e prenotazioni e definisce chi verifica la cancellazione. L'accesso dell'intero staff non è automaticamente necessario: assegnarlo in base alle mansioni e revocarlo quando terminano.
2. Controllare anche le conversazioni già esistenti. Eliminare quelle ordinarie che hanno superato il termine, dopo aver separato soltanto gli eventuali dati che devono essere conservati per uno specifico obbligo o una controversia concreta.
3. Verificare le scadenze almeno settimanalmente, pianificando la cancellazione prima del novantesimo giorno. Considerare chat archiviate, posta inviata, allegati scaricati, dispositivi collegati e cestini.
4. Per una conservazione ulteriore, registrare motivo, dati strettamente necessari, persone autorizzate e data di riesame. Non usare l'eccezione come motivo per conservare tutte le chat senza scadenza.
5. Esaminare le impostazioni dei backup e documentare tempi e modalità di eliminazione delle copie. Dopo un ripristino applicare nuovamente le cancellazioni previste. Non promettere cancellazioni delle copie del fornitore che l'account non consente di controllare.
6. Non riutilizzare i recapiti delle prenotazioni per marketing o liste di diffusione senza aver valutato separatamente informativa e base giuridica. Se arrivano informazioni delicate non richieste, il titolare ne valuta necessità e presupposti prima di un ulteriore utilizzo; eliminare quelle non necessarie.

Il sito non può cancellare automaticamente le conversazioni contenute in WhatsApp o nella casella Alice. Il titolare ha confermato la regola dei 90 giorni; la sua applicazione alle conversazioni e alle copie rimane a cura del locale secondo la procedura sopra indicata.

## Hosting, account e conferme esterne

| Verifica | Stato e azione necessaria |
| --- | --- |
| Uso commerciale dell'hosting | Hobby è dichiarato dal titolare; Vercel lo riserva all'uso personale non commerciale. Passare a un piano che permetta l'uso commerciale oppure migrare verso un hosting adatto. Nessun acquisto o cambio piano è stato effettuato. |
| DPA, ruoli e trasferimenti | Per gli altri fornitori, gli aspetti contrattuali sono confermati dal titolare; non verificati autonomamente in questa revisione. Per Vercel resta da verificare la versione contrattuale applicabile e documentare ruoli e garanzie effettive. Conservare i riferimenti ai contratti applicabili. |
| Log e statistiche Vercel | Rilevare impostazioni e tempi effettivi del piano scelto, comprese eventuali integrazioni o esportazioni; rendere più specifica l'informativa quando questi dati sono disponibili. |
| Accessi | Gli accessi degli altri fornitori sono confermati dal titolare; non verificati autonomamente in questa revisione. Per Vercel rimangono da verificare MFA e permessi. Mantenere gli accessi degli altri servizi limitati alle persone incaricate e rimuovere quelli non necessari. |
| CMS | Gli aspetti esterni relativi agli accessi sono confermati dal titolare. Il flusso autenticato non è stato provato autonomamente tramite il suo account: nel controllo del deploy verificare accesso autorizzato, rifiuto di un account senza permessi di scrittura, salvataggio e pubblicazione. |
| Dati aziendali e menù | Titolare corretto in base alle indicazioni ricevute. Correttezza degli allergeni confermata dal titolare, non verificata autonomamente sulle ricette. Mantenere aggiornati recapiti e allergeni di ogni preparazione in base alle schede effettive dei prodotti. |

La conferma ricevuta sugli aspetti esterni non viene presentata come una valutazione legale indipendente di tutta l'attività. Per l'accessibilità, l'ambito dei servizi e l'eventuale esenzione per microimpresa ai sensi del D.Lgs. 82/2022 dipendono dai dati effettivi dell'impresa; non sono dedotti dal solo aspetto del sito.

Un plugin Vercel è disponibile, ma al momento della revisione non era installato o collegato: non sono stati letti o modificati gli account tramite tale integrazione.

## Verifica della versione pubblicata

- Conservare codice e testi effettivamente pubblicati con data e versione. Il cambiamento di versione richiede una nuova scelta a chi aveva autorizzato servizi; i rifiuti precedenti vengono rispettati.
- Su un profilo browser senza preferenze, verificare richieste di rete e storage prima della scelta, dopo il rifiuto, con il solo consenso Maps, con il solo consenso statistiche e dopo la revoca. Un eventuale cookie tecnico impostato dall'hosting deve essere censito con finalità e durata effettive.
- Verificare anche i cookie e le richieste caricati dalla mappa dopo l'attivazione e mantenere aggiornati i riferimenti del fornitore. Il sito non può eliminare direttamente cookie di un altro dominio.
- Controllare header HTTP, navigazione, traduzioni e modulo sul dominio pubblico. La conferma della prenotazione deve continuare ad arrivare dal locale.
- Eseguire `npm test`, `npm run lint`, `npm run build` e `npm audit` dopo gli aggiornamenti delle dipendenze; approfondire gli avvisi in base all'esposizione effettiva.

## Riferimenti ufficiali

- [Garante: principi del trattamento, basi giuridiche e informativa](https://www.garanteprivacy.it/home/principi-fondamentali-del-trattamento).
- [Garante: FAQ su cookie, consenso e documentazione delle scelte](https://www.garanteprivacy.it/faq/Cookie).
- [Vercel: condizioni per l'uso commerciale](https://vercel.com/docs/limits/fair-use-guidelines).
- [Vercel: Data Processing Addendum](https://vercel.com/legal/dpa).
- [AgID: domande frequenti sull'accessibilità, comprese le microimprese](https://accessibilita.agid.gov.it/domande-frequenti/).
