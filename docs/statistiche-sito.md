# Statistiche del sito

1. In Vercel aprire Analytics, scegliere il progetto del sito e premere Enable.
2. Pubblicare questa versione tramite il normale flusso GitHub/Vercel.
3. Visitare il sito ufficiale e autorizzare Statistiche (Vercel) nel banner.
4. Controllare le prime visualizzazioni nel pannello Analytics di Vercel.

Le statistiche non sono retroattive. Contano soltanto chi autorizza la raccolta e può caricare lo script; non equivalgono al totale delle persone che visitano il sito. In sviluppo locale la raccolta è disattivata.

Il banner contiene Rifiuta, Personalizza e Accetto. Le preferenze separate per statistiche e Google Maps sono nella pagina Privacy, collegata dal banner. Il pulsante sulla mappa abilita soltanto Maps. Preferenze cookie nel footer apre le impostazioni senza modificare le scelte. Le caselle applicano subito la scelta; Rifiuta entrambi revoca entrambi i servizi. Quando si revocano statistiche già attive e il salvataggio riesce, la pagina viene ricaricata per rimuovere lo script e i relativi listener. La revoca si sincronizza anche tra schede.

Ogni evento verifica sia la scelta attiva in memoria sia quella salvata. Se il browser impedisce il salvataggio, entrambi i servizi facoltativi rimangono disattivati nella pagina corrente e compare un avviso. Si tenta di rimuovere una precedente scelta; se anche la rimozione è impedita, non viene forzato un ricaricamento che potrebbe ripristinarla. L'utente può riprovare o cancellare i dati del sito dal browser.

Gli indirizzi delle pagine vengono privati di query e frammenti; amministrazione e API sono escluse. Non sono configurati eventi personalizzati.

Prima della pubblicazione verificare nell’account Vercel il piano e i tempi effettivi di conservazione dei report, i termini del trattamento e le garanzie applicabili ai trasferimenti internazionali, completando l’informativa se necessario. L’aggiunta del consenso non sostituisce questi adempimenti.

Documentazione:
- https://vercel.com/docs/analytics/quickstart
- https://vercel.com/docs/analytics/privacy-policy
- https://www.garanteprivacy.it/faq/cookie

## Registrazione delle preferenze

Ogni nuova scelta salva maps, analytics, recordedAt (data ISO UTC) e policyVersion (2026-11-30.1) nel browser. I vecchi rifiuti sono rispettati senza inventare una data; un consenso positivo privo della versione corrente richiede una nuova scelta. Non esiste un registro server. Conservare le versioni effettivamente pubblicate di informativa, banner e codice e documentare il funzionamento del meccanismo scelto. Un registro centralizzato non viene aggiunto automaticamente: introdurrebbe ulteriore trattamento da giustificare e gestire.

## Conferme del titolare e verifiche Vercel

Il 30 novembre 2026 il titolare ha indicato l'uso del piano Vercel Hobby gratuito. Le condizioni Vercel riservano Hobby all'uso personale non commerciale: per il sito del bar serve un piano che ammetta l'uso commerciale o un diverso hosting adatto. Non è stato effettuato alcun cambio di piano. Riferimento: https://vercel.com/docs/limits/fair-use-guidelines

Il titolare ha confermato il termine di 90 giorni per le conversazioni ordinarie e gli aspetti esterni precedentemente elencati, compresi contratti e accessi degli altri fornitori e correttezza degli allergeni. Sono conferme del titolare, non verifiche autonome effettuate tramite gli account.

Vercel resta escluso da queste conferme: non sono stati verificati nell'account i contratti accettati, le impostazioni di conservazione o l'autenticazione a due fattori. Non confondere la finestra di consultazione dei report con la cancellazione da backup o altri sistemi del fornitore. Restano inoltre la pubblicazione delle modifiche e la verifica sul dominio pubblico. Le procedure e lo stato delle conferme sono in [conformita-sito.md](conformita-sito.md).
