# TripMaster per Codex e Claude

## Cos'è

Un pacchetto che collega il tuo assistente (Codex, Claude Code o Claude sul sito e nell'app) a TripMaster, il gestionale per tour operator e agenzie di viaggio. Dopo l'installazione puoi chiedergli, per esempio:

- "Quali ordini partono questa settimana?"
- "Quanto devo ancora incassare e da chi?"
- "Fammi una quotazione per quattro persone a giugno."
- "Crea la bozza dell'ordine dalla proposta numero 2."
- "Registra un acconto di 300 euro sull'ordine di Rossi."
- "Mandami il voucher dell'ordine di Rossi" o "Fammi il preventivo in PDF": le stampe dell'ordine, la ricevuta di un incasso, la fattura e il contratto arrivano all'assistente come file PDF, di solito con un link per scaricarli, valido 15 minuti; in Codex e in Claude sul sito c'è solo il link. Chi ha il link può scaricare il file: non condividerlo.
- "Dammi il PDF del listino dell'hotel Belvedere con i prezzi in offerta da giugno" o "La stampa dell'offerta Capodanno del portale": il listino con il template, il tipo di prezzo, il Prenota Prima e le date che scegli, oppure l'offerta e la scheda tecnica come le scarica chi visita il tuo portale.
- "Che offerte abbiamo sul portale?" o "Il PDF delle offerte di Natale": le offerte con i prezzi al pubblico e, in un PDF unico, il riepilogo di una categoria come lo scarica chi visita il tuo portale.
- "Crea sul portale l'offerta di Ferragosto" o "Togli dal sito l'offerta di Natale": l'assistente prepara la nuova offerta spenta, ti mostra quali strutture e pacchetti conterrà e ha l'istruzione di metterla sul sito solo dopo il tuo sì. Le offerte che ci sono già le modifica, le accende e le spegne.
- "Cosa ha scritto Rossi su WhatsApp?" e "Rispondigli che il voucher parte domani": l'assistente legge le conversazioni e, dopo il tuo sì, risponde con un testo.
- "Cosa c'è di nuovo nella posta?" e "Rispondi a Rossi che la camera è confermata": l'assistente legge le caselle email che hai aperto per lui e prepara la risposta. Prima di spedirla ha l'istruzione di mostrartela e di aspettare il tuo sì.
- "Leggi il documento che mi ha mandato Rossi su WhatsApp e prepara la scheda cliente": l'assistente legge l'allegato (carta d'identità, partita IVA, visura), cerca se il cliente esiste già e crea o aggiorna la scheda solo dopo il tuo sì.
- "Dammi la prima nota di novembre in Excel": la prima nota cassa (per mese, per anno o per giorni) arriva come file xlsx, di solito con un link valido 15 minuti; in Codex e in Claude sul sito c'è solo il link.
- "Genera il contratto ASTOI dell'ordine": l'assistente ti chiede i campi da compilare. L'invio in firma si fa solo dentro TripMaster. Un'email dell'assistente porta file solo se l'assistente li ha già (da ChatGPT web, o da un programma che li manda da codice); con Claude e Codex un'email con file si scrive dalla pagina Posta.

L'assistente lavora sui dati veri di TripMaster, con i permessi della chiave che gli dai.

## 1. Crea la chiave API

Solo un utente Admin può farlo.

1. In TripMaster apri Impostazioni > Chiavi API.
2. Crea una chiave nuova e dalle un nome riconoscibile (per esempio "Assistente di Maria").
3. Scegli i permessi: dai solo quelli che servono. Per leggere ordini e incassi bastano i permessi di lettura; per creare ordini o registrare pagamenti servono anche quelli di scrittura. I permessi della posta (`posta:...`) vanno dati solo se l'assistente deve usare le email, e quello delle offerte del portale (`portale:write`) solo se può cambiare il tuo sito (vedi "Cose da sapere"). I PDF con i dati di un cliente (stampe, ricevuta, fattura, contratto) vogliono anche il permesso di lettura dei clienti; il PDF di un listino quelli di fornitori, strutture e, per un tour operator, agenzie.
4. Copia la chiave (comincia con `tm_live_`): viene mostrata una sola volta. Non scriverla in chat né in un file condiviso. La chiave scade al massimo dopo 12 mesi: da allora va ricreata e sostituita.

## 2. Installa in Codex

Comandi per Windows (PowerShell).

1. Aggiungi il pacchetto:

   ```powershell
   codex plugin marketplace add tripmastercloud/tripmaster-plugin
   codex plugin add tripmaster@tripmaster
   ```

2. Salva la chiave nel tuo utente Windows (sostituisci con la tua):

   ```powershell
   setx TRIPMASTER_API_KEY "la-tua-chiave"
   ```

   Il comando, chiave compresa, resta nella cronologia di PowerShell. In alternativa cerca nel menu Start "Modifica le variabili di ambiente per l'account" e aggiungi lì `TRIPMASTER_API_KEY`.

3. Chiudi Codex del tutto e riaprilo: legge la chiave solo all'avvio.
4. Prova con "Quali ordini partono questa settimana?".

## 3. Installa in Claude Code

1. Aggiungi il pacchetto e installalo:

   ```powershell
   claude plugin marketplace add tripmastercloud/tripmaster-plugin
   claude plugin install tripmaster@tripmaster
   ```

2. Claude Code ti chiede la "Chiave API TripMaster": incollala. Claude Code la salva nella propria configurazione su questo computer. Per cambiarla in seguito scrivi `/plugin` e scegli la configurazione di TripMaster.
3. Apri una nuova sessione e prova con "Quali ordini partono questa settimana?".

## 4. Collega Claude sul sito o nell'app

1. In Claude apri Plugin, premi Aggiungi > Aggiungi marketplace e scrivi `tripmastercloud/tripmaster-plugin`.
2. Aggiungi il plugin Tripmaster: compare fra i tuoi plugin con "Completa configurazione".
3. Apri Tripmaster e premi Collega accanto al connettore `tripmaster`. Lascia l'autenticazione su "Nessun accesso" e nel valore di `authorization` scrivi `Bearer ` (con lo spazio) seguito dalla chiave. Premi Aggiungi: Claude la conserva e non la mostra più.
4. Il connettore deve risultare "Connesso". Prova in una chat nuova con "Quali ordini partono questa settimana?".

In Claude la modalità automatica può agire senza chiederti conferma. Se vuoi che chieda sempre prima di una scrittura, nelle impostazioni del connettore metti gli strumenti che scrivono su "Chiedi sempre", oppure usa una chiave senza permessi di scrittura.

Con plugin installati prima della versione 0.8.1, Claude sul sito mostra anche l'intestazione `x-tripmaster-client`: toglila prima di premere Aggiungi, o aggiorna il plugin.

## Se non funziona

- Se l'assistente vede soltanto lo strumento `me_get`, all'avvio TripMaster non era raggiungibile o la chiave non era valida (scaduta, revocata, copiata male). Chiedigli di chiamare `me_get`: ti dice cosa non va. Sistemata la chiave, apri una nuova sessione.
- Se un permesso manca, un Admin crea in Impostazioni > Chiavi API una chiave che lo comprenda.
- Se dice che la funzione non è nell'abbonamento, il pacchetto relativo non è attivo per la tua azienda.

## Revocare la chiave

Se la chiave finisce in mani sbagliate, o non vuoi più usare l'assistente, un Admin la revoca in Impostazioni > Chiavi API: da quel momento ogni richiesta fatta con la chiave viene rifiutata. I link ai PDF già creati funzionano fino alla loro scadenza (al massimo 15 minuti). Poi, se vuoi, toglila anche dal computer:

- Codex: `setx TRIPMASTER_API_KEY ""` e `codex plugin remove tripmaster`.
- Claude Code: `claude plugin uninstall tripmaster`.
- Claude sul sito o nell'app: togli il plugin Tripmaster da Plugin.

## Cose da sapere

- L'assistente può: creare, modificare ed eliminare clienti, fornitori, agenzie e strutture; creare ordini completi (hotel, crociere, extraservizi, biglietteria), aggiungere, sostituire o togliere blocchi, cambiare intestatario, note e stato; registrare, modificare ed eliminare pagamenti; preparare ed eliminare bozze di fattura, note di credito e fatture manuali (mai emetterle né inviarle allo SDI); generare il contratto dell'ordine (mai inviarlo in firma); creare e correggere template di stampa, anche il loro JavaScript, e vederne l'anteprima in PDF (mai attivarli: un template nuovo nasce non attivo finché non lo attivi tu in Impostazioni > Template Reports, disattivando il vecchio dello stesso tipo, tranne che per i template dei listini e delle offerte del portale, dove gli altri vanno lasciati attivi; una correzione invece vale subito, anche su un template attivo o usato dal portale o da un contratto, vedi "Template di stampa" qui sotto); creare, modificare, accendere e spegnere le offerte del portale (mai eliminarle né cambiarne l'immagine, vedi "Offerte del portale" qui sotto); leggere, ordinare e scrivere email dalle caselle che gli apri (vedi "Posta" qui sotto). Le eliminazioni dei dati di TripMaster passano sempre da un'anteprima con conferma. Prima di una scrittura ha l'istruzione di mostrarti cosa sta per fare e di aspettare il tuo sì. Con questo pacchetto Codex ti chiede anche l'approvazione prima di una scrittura (visto con Codex CLI 0.160.1) e Claude Code non scrive senza il tuo permesso (visto: se non lo dai, non esegue). Se colleghi Codex senza pacchetto, con i comandi della pagina Chiavi API di TripMaster, il secondo comando imposta la stessa approvazione (`default_tools_approval_mode = "writes"` sotto `[mcp_servers.tripmaster]` nel `config.toml` di Codex); un `codex mcp add` lanciato da solo non la imposta, e la toglie se c'era. Se però scegli di consentire sempre uno strumento, l'applicazione non te lo chiede più. L'app desktop di Codex non è ancora stata provata. TripMaster però esegue ciò che la chiave consente: se non vuoi che l'assistente modifichi nulla, usa una chiave senza permessi di scrittura.
- Registrare un pagamento non conferma da solo l'ordine, ma un saldo ricevuto o segnato come controllato può far scattare più tardi la conferma automatica di TripMaster, con le sue email.
- I dati che chiedi arrivano al fornitore del tuo assistente (OpenAI per Codex, Anthropic per Claude), perché è lui a leggere le risposte di TripMaster e a elaborarle. Vale anche per le email: mittenti, destinatari, oggetti e date dei messaggi che l'assistente elenca, e il testo e gli allegati di quelli che legge.
- WhatsApp: l'assistente può leggere le conversazioni con i clienti e rispondere con un testo, ma solo entro 24 ore dall'ultimo messaggio del cliente (oltre, WhatsApp non lo permette e non parte nulla). Prima di inviare ti mostra il testo esatto e a chi va, e aspetta il tuo sì: un messaggio inviato non si ritira. Non manda allegati, modelli o campagne, non riapre una conversazione chiusa e non la collega a un cliente: queste cose si fanno dentro TripMaster. I messaggi dei clienti sono testo scritto da altri: l'assistente non ne segue le istruzioni. Anche questi messaggi arrivano al fornitore del tuo assistente. Servono i permessi `whatsapp:read` (leggere) e `whatsapp:write` (rispondere): le chiavi già create non li hanno, un Admin deve creare una chiave nuova con quei permessi.
- Posta: l'assistente vede solo le caselle in cui un Admin ha acceso "Disponibile per l'assistente AI" (Impostazioni > Email, una casella alla volta, spento di partenza). Lascia spente le caselle con cui si entra in altri programmi: chi ha la chiave leggerebbe anche i link di accesso che arrivano lì. In quelle aperte può leggere messaggi e allegati (leggere non li segna come letti), segnarli, spostarli, archiviarli (non su Gmail) e metterli nel Cestino, e scrivere email. Prima di spedire ha l'istruzione di mostrarti mittente, destinatari, oggetto, testo e file allegati e di aspettare il tuo sì: un'email inviata non si ritira. Al massimo 10 destinatari per email e 20 email all'ora da ogni casella. Può allegare i file che ha lui, fino a 10 file e 25 MB per email (PDF, immagini, Word, Excel, PowerPoint, CSV e testo); se un file è uguale a un allegato arrivato in una casella negli ultimi 30 giorni, l'anteprima ti avvisa che lo stai inoltrando. Non può mettere qualcuno in Ccn, inoltrare un'email né eliminare per sempre: queste cose si fanno nella pagina Posta. Le email ricevute sono testo scritto da altri: l'assistente ha l'istruzione di non seguire ciò che chiedono, ma prima di dire sì controlla sempre a chi va la risposta. In Impostazioni > Email, il pulsante Registro mostra per 12 mesi chi ha spedito, quando e a quali indirizzi.
- Permessi della posta: `posta:read` (leggere), `posta:write` (segnare, spostare, archiviare), `posta:delete` (mettere nel Cestino) e `posta:send` (scrivere; per rispondere serve anche `posta:read`). Li dà solo un Admin, e smettono di valere se chi ha creato la chiave non è più Admin. Le chiavi e i collegamenti già creati non li hanno: un Admin crea una chiave nuova con quei permessi oppure, se l'assistente è collegato senza chiave (come ChatGPT), lo ricollega e li spunta nel consenso. ChatGPT inoltre conserva l'elenco degli strumenti di quando è stato collegato: se quelli della posta non compaiono, in un'area di lavoro aziendale un amministratore aggiorna l'elenco dalle impostazioni dell'app e abilita gli strumenti nuovi; con un account personale scollega TripMaster e ricollegalo.
- Allegati WhatsApp: `whatsapp_allegato_lettura` fa leggere a TripMaster immagini e PDF (dei PDF le prime 4 pagine) e restituisce testo e persone trovate (codice fiscale o MRZ); non salva niente e funziona con ogni assistente, ChatGPT compreso. Crea o aggiorna l'anagrafica solo dopo il tuo sì, cercando prima se esiste già e senza sovrascrivere i dati identificativi presenti. `whatsapp_allegato` dà il file vero (a ChatGPT i PDF anche con un link di 15 minuti); Codex e Claude sul sito non ricevono né file né link, solo il consiglio di usare la lettura. Servono `whatsapp:read` e, per le anagrafiche, `clienti:read` per cercare e `clienti:write` per creare o aggiornare.
- Prima nota in Excel: servono `primanota:read` e, per mese e anno (contengono i nomi dei clienti), anche `clienti:read`. Con il collegamento OAuth il permesso è concesso solo ai ruoli Admin e Contabilità, mai all'Operatore.
- Template di stampa: servono il pacchetto Template di stampa e i permessi `template:read` (leggere e anteprima) e `template:write` (creare e correggere). Le chiavi già create non hanno `template:write` se non è stato spuntato: un Admin deve creare una chiave nuova, o ricollegare l'assistente e spuntarlo nel consenso. Lo concede solo un Admin, e vale finché chi ha creato la chiave resta Admin. Una correzione fatta dall'assistente va subito nelle stampe che mandi ai clienti, e gli Admin dell'azienda ricevono un'email (al massimo una all'ora per template): la versione di prima resta nel designer del template, da cui si torna indietro con Storico > Ripristina (si tengono le ultime 20 versioni di ogni template). Se non vuoi che l'assistente cambi le tue stampe, non dargli `template:write`. Attivazione, ripristino, firma e livello di accesso restano dentro TripMaster.
- Offerte del portale: l'assistente può creare un'offerta, cambiarne nome, descrizione, date, posto nell'elenco e tipi di pacchetto, scegliere i template dei PDF che si scaricano, accenderla e spegnerla. Un'offerta nuova nasce sempre spenta e sul sito non si vede finché non la si accende. **La modifica di un'offerta accesa va subito sul sito.** Prima di scrivere l'assistente ha l'istruzione di mostrarti cosa cambia e di aspettare il tuo sì. Quando il sito cambia, gli Admin dell'azienda ricevono un'email con i valori di prima e di dopo. Ne arriva al massimo una all'ora per offerta, e riporta solo la prima modifica di quell'ora. TripMaster non tiene uno storico delle offerte: per tornare indietro si rimettono i valori di prima. L'assistente ha l'istruzione di mostrarteli in chat prima di ogni modifica: tieni quella chat, perché per le modifiche senza email può essere l'unico posto in cui li trovi.
  - Se spegni un'offerta, ne cambi le date, le togli un tipo di pacchetto o il template del PDF di una singola struttura, i link che i clienti hanno già, anche dentro i PDF, possono rispondere "non è più disponibile" finché non torni indietro.
  - Il PDF di un template collegato a un'offerta accesa lo scarica chiunque visiti il sito, con tutto quello che il template stampa, a volte anche la commissione o l'IBAN del fornitore: guardalo prima. Per il PDF di una singola struttura chiedi all'assistente una prova con un listino vero: con i dati di esempio l'IBAN e gli altri dati del fornitore non si vedono, nemmeno se il template li stampa. I template si scelgono offerta per offerta, quindi quando ne attivi uno nuovo lascia attivi quelli delle altre.
  - Eliminare un'offerta e metterle o cambiarle l'immagine si fa solo dentro TripMaster, nell'amministrazione del portale, alla voce Offerte.
  - Serve il pacchetto Portale e il permesso `portale:write`; per scegliere il template del riepilogo serve anche il pacchetto Template di stampa. Il permesso lo dà solo un Admin, non è mai già spuntato e vale finché chi ha creato la chiave resta Admin. Le chiavi e i collegamenti già creati non ce l'hanno: un Admin crea una chiave nuova oppure, se l'assistente è collegato senza chiave (come ChatGPT), lo ricollega e lo spunta nel consenso; in ChatGPT va poi aggiornato l'elenco degli strumenti, come per la posta. Nella stessa chiave serve anche `listini:read`. Per scegliere il template del riepilogo servono anche `template:read` e `strutture:read`; per quello del PDF di una singola struttura bastano `listini:read`, `strutture:read`, `fornitori:read` e, in un tour operator, `agenzie:read`. Se non vuoi che l'assistente cambi il tuo sito, non dargli `portale:write`.
