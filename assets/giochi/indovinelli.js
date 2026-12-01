// Indovinelli: dodici oggetti e parole dei Gialli di Alvise. Tre risposte, un aiutino da un personaggio.
(() => {
  const { $, crea, mescola, fumetto, nota } = G;
  const INDOVINELLI = [
    { testo: 'Ho la copertina nera e un elastico che mi tiene chiuso. All’inizio di ogni storia sono quasi vuoto, alla fine sono pieno di orari, frecce e disegni.', giusta: 'Il taccuino di Alvise', altre: ['La lista della mamma', 'Il diario di Elisa'], aiuto: ['elisa', '«Gliel’ha regalato il nonno. Io non ci scrivo mai: è suo.»'], spiega: 'Il taccuino nero con l’elastico è un regalo del nonno ad Alvise.' },
    { testo: 'Quando funziono faccio un rumore buffo. In valigia non viaggio mai da solo: siamo sempre in tre.', giusta: 'L’inalatore, detto «pouff»', altre: ['Il cuscino da viaggio', 'Il pallone da spiaggia'], aiuto: ['gino', '«Io e Alvise siamo allergici agli acari. Ne servono due, il terzo è di scorta.»'], spiega: 'Alvise lo chiamò «pouff» a quattro anni, sentendo il rumore dello spruzzo.' },
    { testo: 'Sto in mezzo a una grande piazza e segno l’ora di tante città del mondo, tutte nello stesso momento.', giusta: 'L’orologio mondiale di Alexanderplatz', altre: ['Il Big Ben di Londra', 'L’orologio del campanile'], aiuto: ['alvise', '«In tedesco si chiama Weltzeituhr. Dà il titolo al primo libro.»'], spiega: 'L’orologio mondiale sta ad Alexanderplatz, a Berlino.' },
    { testo: 'Sono una barriera a strisce e chiudo un passaggio. Tutti mi vedono, quasi nessuno mi guarda.', giusta: 'La transenna', altre: ['Il semaforo', 'Il cancello'], aiuto: ['gino', '«Io le guardo eccome. Soprattutto quando sono messe nel posto sbagliato.»'], spiega: 'Le transenne fuori posto sono al centro del secondo libro, a Parigi.' },
    { testo: 'Sto attaccata al frigorifero, scritta in stampatello. Ho quarantadue voci e l’ultima dice «respirare».', giusta: 'La lista della mamma', altre: ['Il registro di classe', 'La ricetta della nonna'], aiuto: ['elena', '«Tre settimane prima della partenza. E nessuno in casa aveva il coraggio di guardarla.»'], spiega: 'È la lista per la partenza del primo libro.' },
    { testo: 'Ho due spinotti tondi e in Germania entro in ogni presa. Nella lista sono alla voce trentuno.', giusta: 'La spina Schuko', altre: ['La presa inglese', 'Il caricabatterie del telefono'], aiuto: ['elena', '«Schuko, non quello inglese. Gino, non comprarlo tu.»'], spiega: 'La Schuko è la spina tedesca: la mamma l’ha messa in lista per non sbagliare adattatore.' },
    { testo: 'Sono di metallo e sto sulla strada. Sotto di me ci sono tubi e gallerie, e io ne chiudo la porta.', giusta: 'Il tombino', altre: ['La panchina', 'Il lampione'], aiuto: ['emma', '«Se ci salti sopra fa un rumore diverso. Più vuoto.»'], spiega: 'Il tombino chiude l’accesso a tubi e gallerie sotto la strada.' },
    { testo: 'Sono di plastica gialla e costo otto euro. In cinque battiamo lo stesso minuto.', giusta: 'Gli orologi del terzo libro', altre: ['I biglietti del tram', 'I braccialetti dell’amicizia'], aiuto: ['alvise', '«Al polso di gente che non si conosce. Tutti uguali. Annotato.»'], spiega: 'I cinque orologi gialli da otto euro danno il titolo al terzo libro, ambientato a Vienna.' },
    { testo: 'Sono una frittella sottilissima, dolce o salata. A Parigi mi cuociono davanti a te.', giusta: 'La crêpe', altre: ['La pizza', 'Lo strudel'], aiuto: ['emma', '«Io mangio di tutto. Tranne i wurstel. Questa però è francese.»'], spiega: 'La crêpe è tipica della Francia: si trova nel glossario del sito.' },
    { testo: 'Ho tre colonne: quello che so, quello che penso, quello che posso provare. La terza resta vuota più a lungo delle altre.', giusta: 'Il metodo di Alvise', altre: ['La tabellina del tre', 'Il calendario della scuola'], aiuto: ['alvise', '«Un indizio fa sospettare. Una prova fa sapere.»'], spiega: 'È il modo in cui Alvise mette in ordine un caso sul taccuino.' },
    { testo: 'Sono una ruota così grande che da lassù vedi Vienna dall’alto. Abito in un grande parco.', giusta: 'La ruota panoramica del Prater', altre: ['La giostra dei cavalli', 'Il mulino a vento'], aiuto: ['gino', '«Il Prater è il parco più famoso di Vienna. La ruota la vedi da lontano.»'], spiega: 'Il Prater è il grande parco di Vienna famoso per la sua ruota panoramica.' },
    { testo: 'Al pronto soccorso decido chi va visitato per primo. La mamma ha la mia voce: ferma, calma, e nessuno discute.', giusta: 'Il triage', altre: ['La sala d’attesa', 'La ricetta'], aiuto: ['elena', '«Prima chi sta peggio. Sempre. Anche in famiglia.»'], spiega: 'Il triage è il momento in cui si decide chi è più urgente.' },
  ];
  let ordine, n, punti, aiutoUsato;
  const mostra = () => {
    const q = ordine[n];
    aiutoUsato = false;
    $('#conta').textContent = (n + 1) + ' su ' + ordine.length;
    $('#punti').textContent = 'Indovinati: ' + punti;
    $('#testo').textContent = q.testo;
    $('#spiega').hidden = true; $('#avanti').hidden = true; $('#aiuto').disabled = false;
    $('#scelte').replaceChildren(...mescola([q.giusta, ...q.altre]).map((r) => {
      const b = crea('button', { class: 'scelta', type: 'button' }, r);
      b.addEventListener('click', () => rispondi(r, b));
      return b;
    }));
    fumetto('alvise', '«Indovinello numero ' + (n + 1) + '. Leggi bene: ogni parola è un indizio.»');
  };
  const rispondi = (r, b) => {
    const q = ordine[n];
    $('#scelte').querySelectorAll('button').forEach((x) => { x.disabled = true; if (x.textContent === q.giusta) x.classList.add('giusta'); });
    if (r === q.giusta) { punti++; nota(880, 0.2); fumetto('emma', aiutoUsato ? '«Giusto! Con un aiutino, ma giusto.»' : '«Giusto! Al primo colpo.»'); }
    else { b.classList.add('sbagliata'); nota(180, 0.3); fumetto('elisa', '«No. Era: ' + q.giusta + '.»'); }
    $('#punti').textContent = 'Indovinati: ' + punti;
    $('#spiega').textContent = q.spiega; $('#spiega').hidden = false;
    $('#avanti').textContent = n + 1 < ordine.length ? 'Prossimo indovinello' : 'Vedi il risultato';
    $('#avanti').hidden = false; $('#aiuto').disabled = true;
  };
  const fine = () => {
    $('#gioco').hidden = true; $('#fine').hidden = false;
    const tot = ordine.length;
    $('#fine-testo').textContent = punti + ' su ' + tot + '. ' + (punti === tot ? 'Nemmeno Alvise con il taccuino aperto.' : punti >= tot - 3 ? 'Occhio da investigatore: ti è sfuggito poco.' : 'Gli indizi c’erano tutti. Rileggili con calma e riprova.');
    $('#fine').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  $('#aiuto').addEventListener('click', () => { const [chi, frase] = ordine[n].aiuto; aiutoUsato = true; fumetto(chi, frase); nota(520, 0.12); $('#aiuto').disabled = true; });
  $('#avanti').addEventListener('click', () => { n++; n < ordine.length ? mostra() : fine(); });
  const parti = () => { ordine = mescola(INDOVINELLI); n = 0; punti = 0; $('#fine').hidden = true; $('#gioco').hidden = false; mostra(); };
  $('#ancora').addEventListener('click', parti);
  parti();
})();
