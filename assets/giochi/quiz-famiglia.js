// Quiz sulla famiglia Bertolin: solo fatti presenti nei libri e nelle schede del sito.
(() => {
  const { $, crea, mescola, fumetto, nota } = G;
  const DOMANDE = [
    { d: 'Quanti anni ha Alvise?', g: 'Quattordici', a: ['Dodici', 'Sedici'], s: 'Alvise ha quattordici anni.', chi: 'alvise' },
    { d: 'Di che colore sono i capelli di Alvise?', g: 'Rossi', a: ['Neri', 'Biondi'], s: 'Capelli rossi e occhiali che scivolano sul naso.', chi: 'alvise' },
    { d: 'Chi ha regalato ad Alvise il taccuino nero con l’elastico?', g: 'Il nonno', a: ['La mamma', 'Il comandante Vidoni'], s: 'Il taccuino è un regalo del nonno.', chi: 'alvise' },
    { d: 'Che lavoro fa mamma Elena?', g: 'Il medico di pronto soccorso', a: ['L’insegnante', 'La farmacista'], s: 'Per questo vede subito una fasciatura fatta male.', chi: 'elena' },
    { d: 'Di che cosa si occupa papà Gino in Comune?', g: 'È assessore alla sicurezza', a: ['È il sindaco', 'Comanda la polizia locale'], s: 'È assessore alla sicurezza in un paese di ottomila abitanti in provincia di Pordenone.', chi: 'gino' },
    { d: 'Elisa ed Emma sono…', g: 'Gemelle di nove anni', a: ['Cugine', 'Compagne di scuola'], s: 'Due gemelle che non potrebbero essere più diverse.', chi: 'emma' },
    { d: 'Chi capisce le persone da come si muovono?', g: 'Emma', a: ['Elisa', 'Papà Gino'], s: '«Le persone camminano tutte con una musica.»', chi: 'emma' },
    { d: 'Che cosa non mangia Emma?', g: 'Salsicce e wurstel', a: ['La pizza', 'Il gelato'], s: 'Mangia di tutto, tranne quelli. Spiegazione: «non mi piace dentro».', chi: 'emma' },
    { d: 'Chi perde giacche, chiavi e una scarpa sola?', g: 'Elisa', a: ['Emma', 'Alvise'], s: 'Elisa ha paura di quasi tutto, perde le cose e chiude le discussioni con una frase.', chi: 'elisa' },
    { d: 'Ogni quanti giorni papà Gino perde l’inalatore?', g: 'Ogni undici giorni', a: ['Ogni giorno', 'Una volta all’anno'], s: 'Puntuale come un orologio: ogni undici giorni.', chi: 'gino' },
    { d: 'Chi è il comandante Vidoni?', g: 'Il comandante della polizia locale del paese', a: ['Un poliziotto di Berlino', 'Il portiere dell’albergo'], s: 'Risponde al secondo squillo, e di solito la terza cosa che dice è quella che conta.', chi: 'vidoni' },
    { d: 'Quale frase dice papà Gino?', g: '«Un fatto senza ora è un’opinione.»', a: ['«Chi va piano va sano e va lontano.»', '«Tutto è bene quel che finisce bene.»'], s: 'Per lui un fatto vale solo se sai quando è successo.', chi: 'gino' },
    { d: 'Come si chiamano le tre colonne del taccuino di Alvise?', g: 'Quello che so, quello che penso, quello che posso provare', a: ['Chi, dove, quando', 'Prima, durante, dopo'], s: 'La terza colonna resta vuota più a lungo delle altre.', chi: 'alvise' },
    { d: 'In quale città è ambientato il secondo libro?', g: 'Parigi', a: ['Vienna', 'Berlino'], s: '«Le transenne del Louvre», tra Natale e l’Epifania.', chi: 'elisa' },
    { d: 'Che cosa scrive la mamma quando un’indagine si fa seria?', g: 'Le regole di sicurezza, da firmare tutti e cinque', a: ['Una lettera alla polizia', 'Un messaggio al nonno'], s: 'Servono a proteggere. E chi le rompe ne risponde, anche se aveva ragione.', chi: 'elena' },
  ];
  const QUANTE = 10;
  let ordine, n, punti;
  const mostra = () => {
    const q = ordine[n];
    $('#conta').textContent = 'Domanda ' + (n + 1) + ' su ' + QUANTE;
    $('#punti').textContent = 'Giuste: ' + punti;
    $('#testo').textContent = q.d;
    $('#spiega').hidden = true; $('#avanti').hidden = true;
    $('#scelte').replaceChildren(...mescola([q.g, ...q.a]).map((r) => {
      const b = crea('button', { class: 'scelta', type: 'button' }, r);
      b.addEventListener('click', () => rispondi(r, b));
      return b;
    }));
  };
  const rispondi = (r, b) => {
    const q = ordine[n];
    $('#scelte').querySelectorAll('button').forEach((x) => { x.disabled = true; if (x.textContent === q.g) x.classList.add('giusta'); });
    if (r === q.g) { punti++; nota(880, 0.2); fumetto(q.chi, '«Esatto.»'); } else { b.classList.add('sbagliata'); nota(180, 0.3); fumetto(q.chi, '«Quasi. Rileggi la risposta giusta.»'); }
    $('#punti').textContent = 'Giuste: ' + punti;
    $('#spiega').textContent = q.s; $('#spiega').hidden = false;
    $('#avanti').textContent = n + 1 < QUANTE ? 'Prossima domanda' : 'Vedi il risultato';
    $('#avanti').hidden = false;
  };
  const fine = () => {
    $('#gioco').hidden = true; $('#fine').hidden = false;
    $('#fine-testo').textContent = punti + ' su ' + QUANTE + '. ' + (punti === QUANTE ? 'Conosci i Bertolin meglio di loro stessi.' : punti >= 7 ? 'Sei praticamente di famiglia.' : 'Ti manca qualche pagina: i Bertolin ti aspettano nei libri.');
    $('#fine').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  $('#avanti').addEventListener('click', () => { n++; n < QUANTE ? mostra() : fine(); });
  const parti = () => {
    ordine = mescola(DOMANDE).slice(0, QUANTE); n = 0; punti = 0;
    $('#fine').hidden = true; $('#gioco').hidden = false;
    fumetto('elena', '«Dieci domande sulla famiglia. Ogni volta cambiano. Niente suggerimenti dal fondo della classe.»');
    mostra();
  };
  $('#ancora').addEventListener('click', parti);
  parti();
})();
