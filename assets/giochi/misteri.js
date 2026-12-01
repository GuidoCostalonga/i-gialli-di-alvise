// Mini misteri: ogni personaggio vede una cosa sola. Il caso si risolve mettendo insieme gli indizi.
(() => {
  const { $, crea, fumetto, nota, persone } = G;
  const CASI = [
    { titolo: 'La chiave del lucchetto', apertura: '«Mezz’ora alla partenza. Il lucchetto della valigia grande è chiuso e la chiave non c’è più. Dove è finita?»',
      indizi: {
        alvise: ['«Alle 18.05 la chiave era sul mobile dell’ingresso. Alle 18.20 non c’era più. In mezzo, per l’ingresso, sono passati solo papà ed Emma.»', 'Dalle 18.05 alle 18.20 nell’ingresso passano solo papà ed Emma.'],
        emma: ['«Io sono passata ballando, sì. Ma avevo le mani piene: portavo i tre pouff alla valigia piccola.»', 'Emma aveva le mani occupate dai tre pouff.'],
        elisa: ['«Sul mobile, accanto alla chiave, c’era il portachiavi della macchina, quello con la pallina rossa. È sparito anche lui.»', 'Insieme alla chiave è sparito il portachiavi della macchina.'],
        elena: ['«Quando tuo padre telefona prende in mano tutto quello che trova. E se lo mette in tasca senza accorgersene.»', 'Papà, al telefono, si mette in tasca quello che trova.'],
        vidoni: ['«Assessore, mi ha chiamato alle 18.12. A un certo punto ha detto: aspetti, prendo le chiavi della macchina.»', 'Alle 18.12 papà, al telefono con Vidoni, prende le chiavi della macchina.'],
      },
      scelte: [
        { t: 'Nella tasca della giacca di papà', giusta: true },
        { t: 'Nella tasca della felpa di Emma', no: 'Emma aveva le mani piene di pouff: non poteva prendere niente.' },
        { t: 'Nella borsetta di Elisa', no: 'Elisa non è passata dall’ingresso tra le 18.05 e le 18.20.' },
        { t: 'Caduta dietro il mobile', no: 'Allora il portachiavi della macchina sarebbe rimasto sul mobile. Invece è sparito anche lui.' },
      ],
      spiega: 'Nell’ingresso sono passati solo papà ed Emma (Alvise). Emma aveva le mani piene (Emma). Con la chiave è sparito il portachiavi della macchina (Elisa), e papà, al telefono, ha preso proprio le chiavi della macchina (Vidoni) mettendo in tasca tutto quello che aveva in mano (mamma). La chiave era attaccata al portachiavi, nella sua giacca.',
      chiude: ['gino', '«Ah. Ecco perché la tasca pesava.»'] },
    { titolo: 'Il pacchetto sullo zerbino', apertura: '«Alle 7.40 suona il campanello. Quando apriamo non c’è nessuno: solo un pacchetto sullo zerbino. Chi l’ha lasciato?»',
      indizi: {
        alvise: ['«Il campanello ha suonato alle 7.40. Il postino passa sempre dopo le dieci: l’ho segnato per un mese.»', 'Il postino passa sempre dopo le dieci.'],
        emma: ['«Ho sentito i passi sulle scale, dopo. Lenti, uno alla volta, con una pausa ogni due gradini. Come chi ha male a un ginocchio.»', 'Passi lenti, con una pausa ogni due gradini.'],
        elena: ['«Il pacchetto è ancora tiepido. Dentro c’è una torta di mele appena sfornata.»', 'Dentro c’è una torta di mele ancora tiepida.'],
        gino: ['«Sullo zerbino, accanto alle impronte delle scarpe, c’è un cerchietto piccolo. Lo lascia un bastone.»', 'Sullo zerbino c’è il segno di un bastone.'],
        elisa: ['«Il nastro del pacchetto è a quadretti bianchi e azzurri. Uguale alle tende del secondo piano.»', 'Il nastro è uguale alle tende del secondo piano.'],
      },
      scelte: [
        { t: 'La signora del secondo piano, ottant’anni e il forno sempre acceso', giusta: true },
        { t: 'Il postino', no: 'Il postino passa sempre dopo le dieci, e il campanello ha suonato alle 7.40.' },
        { t: 'Il corriere con il furgone', no: 'I corrieri salgono di corsa. Questi passi erano lenti, con una pausa ogni due gradini.' },
        { t: 'Il ragazzo del bar, in bicicletta', no: 'Il ragazzo del bar non cammina con il bastone, e non sforna torte di mele.' },
      ],
      spiega: 'Non è il postino, che passa dopo le dieci (Alvise). Chi è salito ha passi lenti, come chi ha male a un ginocchio (Emma), e cammina con il bastone (papà). La torta è appena sfornata (mamma) e il nastro è uguale alle tende del secondo piano (Elisa). È un regalo della vicina, per il viaggio.',
      chiude: ['elena', '«Allora si ringrazia. Di persona, e prima di partire.»'] },
    { titolo: 'I biglietti del museo', apertura: '«Colazione in albergo, prima del museo. Alle 8.30 i biglietti non ci sono più. Nessuno li ha rubati: allora dove sono?»',
      indizi: {
        alvise: ['«Alle 8.15 i biglietti erano dentro la guida della città, a pagina 112. L’ho annotato.»', 'Alle 8.15 i biglietti sono nella guida, a pagina 112.'],
        elisa: ['«La guida adesso è sul tavolo, ma il segnalibro è a pagina 40. Qualcuno l’ha spostata e si è aperta.»', 'La guida è stata spostata: il segnalibro è finito a pagina 40.'],
        emma: ['«Il cameriere è passato tre volte. La terza si è fermato da noi e ha sollevato la guida per appoggiare i piatti.»', 'Il cameriere ha sollevato la guida per appoggiare i piatti.'],
        gino: ['«Sul vassoio del cameriere, sotto le tazze sporche, c’era un foglio piegato. Color crema, come i biglietti.»', 'Sul vassoio del cameriere c’è un foglio color crema.'],
        elena: ['«Sotto il tavolo ho guardato bene: solo briciole. E nelle nostre tasche non ci sono.»', 'Sotto il tavolo e nelle tasche non ci sono.'],
      },
      scelte: [
        { t: 'Scivolati sul vassoio del cameriere quando ha spostato la guida', giusta: true },
        { t: 'Caduti sotto il tavolo', no: 'La mamma ha controllato: sotto il tavolo ci sono solo briciole.' },
        { t: 'Dimenticati in camera', no: 'Alle 8.15 erano nella guida, al tavolo: Alvise l’ha annotato.' },
        { t: 'Rubati da un turista', no: 'Non serve un ladro: sul vassoio del cameriere c’è un foglio color crema, proprio come i biglietti.' },
      ],
      spiega: 'Alle 8.15 i biglietti erano nella guida (Alvise). La guida è stata spostata (Elisa) dal cameriere, che l’ha sollevata per appoggiare i piatti (Emma). Sotto il tavolo non ci sono (mamma), ma sul vassoio c’è un foglio color crema (papà). Nessun colpevole: solo una guida aperta al momento sbagliato.',
      chiude: ['emma', '«Allora il cameriere ha un biglietto per il museo. E noi andiamo a riprenderlo.»'] },
  ];
  let k, sentiti, risolti;
  const persona = (chi, azione) => {
    const b = crea('button', { class: 'persona', type: 'button' });
    b.append(crea('img', { src: persone[chi].img, alt: '', width: 110, height: 110 }), crea('span', {}, persone[chi].nome));
    b.addEventListener('click', () => azione(chi, b));
    return b;
  };
  const carica = () => {
    const c = CASI[k]; sentiti = new Set();
    $('#titolo-caso').textContent = 'Caso ' + (k + 1) + ' su ' + CASI.length + ': ' + c.titolo;
    $('#so').replaceChildren(); $('#penso').textContent = '…'; $('#provo').replaceChildren(crea('li', {}, 'Niente. Per adesso.'));
    $('#testimoni').replaceChildren(...Object.keys(c.indizi).map((chi) => persona(chi, ascolta)));
    $('#conta').textContent = '0 su ' + Object.keys(c.indizi).length;
    $('#soluzione').hidden = true; $('#esito-caso').hidden = true;
    $('#scelte').replaceChildren(...c.scelte.map((s) => {
      const b = crea('button', { class: 'scelta', type: 'button' }, s.t);
      b.addEventListener('click', () => scegli(s, b));
      return b;
    }));
    fumetto('alvise', c.apertura);
  };
  const ascolta = (chi, b) => {
    const c = CASI[k]; fumetto(chi, c.indizi[chi][0]); nota(520, 0.12);
    if (!sentiti.has(chi)) { sentiti.add(chi); $('#so').append(crea('li', {}, c.indizi[chi][1])); b.classList.add('sentito'); }
    const tot = Object.keys(c.indizi).length;
    $('#conta').textContent = sentiti.size + ' su ' + tot;
    if (sentiti.size === tot) { $('#soluzione').hidden = false; fumetto('alvise', '«Tutti sentiti. Nessuno ha visto tutto. Adesso mettiamo insieme i pezzi.»'); }
  };
  const scegli = (s, b) => {
    const c = CASI[k];
    if (!s.giusta) { b.classList.add('sbagliata'); b.disabled = true; nota(180, 0.3); $('#penso').textContent = s.t + '? No.'; fumetto('elisa', '«No. ' + s.no + '»'); return; }
    nota(880, 0.3); risolti++;
    $('#scelte').querySelectorAll('button').forEach((x) => { x.disabled = true; });
    b.classList.add('giusta'); $('#penso').textContent = s.t + '.';
    $('#provo').replaceChildren(crea('li', {}, c.spiega));
    fumetto(c.chiude[0], c.chiude[1]);
    $('#esito-caso').hidden = false;
    $('#prossimo').hidden = k + 1 >= CASI.length;
    if (k + 1 >= CASI.length) fine();
  };
  const fine = () => { $('#fine').hidden = false; $('#fine').scrollIntoView({ behavior: 'smooth', block: 'center' }); };
  $('#prossimo').addEventListener('click', () => { k++; carica(); $('#titolo-caso').scrollIntoView({ behavior: 'smooth' }); });
  $('#ancora').addEventListener('click', () => { k = 0; risolti = 0; $('#fine').hidden = true; carica(); });
  k = 0; risolti = 0; carica();
})();
