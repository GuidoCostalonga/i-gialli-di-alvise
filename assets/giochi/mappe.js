// Mappe da completare: prima l'Europa dei tre casi, poi le piante di Berlino, Parigi e Vienna.
// Le posizioni sono reali: latitudine e longitudine proiettate sulla pianta.
(() => {
  const { $, crea, mescola, fumetto, nota, IMG } = G;
  const NS = 'http://www.w3.org/2000/svg';
  const MAPPE = [
    { nome: 'L’Europa dei tre casi', europa: true, box: [-6, 24, 40.5, 56.5], luoghi: [
      { n: 'Venezia', c: [45.4408, 12.3155], f: 'Da qui parte l’aereo del primo libro, alle sette e cinquanta del mattino.' },
      { n: 'Berlino', c: [52.52, 13.405], f: 'Primo caso: «L’orologio di Alexanderplatz».' },
      { n: 'Parigi', c: [48.8566, 2.3522], f: 'Secondo caso: «Le transenne del Louvre».' },
      { n: 'Vienna', c: [48.2082, 16.3738], f: 'Terzo caso: «Cinque orologi da otto euro».' } ] },
    { nome: 'Berlino', chi: 'alvise', luoghi: [
      { n: 'Alexanderplatz', c: [52.5215, 13.4132], f: 'Qui c’è l’orologio mondiale che dà il titolo al primo libro.' },
      { n: 'Porta di Brandeburgo', c: [52.5163, 13.3777], f: 'Il monumento più famoso di Berlino.' },
      { n: 'Reichstag', c: [52.5186, 13.3761], f: 'Il palazzo del Parlamento tedesco, con la cupola di vetro.' },
      { n: 'Isola dei Musei', c: [52.5169, 13.4019], f: 'Un’isola sul fiume Sprea con cinque grandi musei.' },
      { n: 'Checkpoint Charlie', c: [52.5075, 13.3904], f: 'Il vecchio posto di passaggio tra Berlino Est e Berlino Ovest, quando la città era divisa dal Muro.' } ] },
    { nome: 'Parigi', chi: 'gino', luoghi: [
      { n: 'Louvre', c: [48.8611, 2.3358], f: 'Il grande museo: nel secondo libro i Bertolin hanno il biglietto per le nove e mezza.' },
      { n: 'Torre Eiffel', c: [48.8584, 2.2945], f: 'Costruita per l’Esposizione universale del 1889.' },
      { n: 'Notre-Dame', c: [48.853, 2.3499], f: 'La cattedrale sull’isola della Cité, in mezzo alla Senna.' },
      { n: 'Arco di Trionfo', c: [48.8738, 2.295], f: 'In cima agli Champs-Élysées, al centro di una piazza a stella.' },
      { n: 'Sacro Cuore', c: [48.8867, 2.3431], f: 'La basilica bianca in cima alla collina di Montmartre.' } ] },
    { nome: 'Vienna', chi: 'elena', luoghi: [
      { n: 'Duomo di Santo Stefano', c: [48.2085, 16.3731], f: 'La cattedrale nel cuore della città, con il tetto a mosaico.' },
      { n: 'Ruota del Prater', c: [48.2166, 16.3958], f: 'La ruota panoramica del grande parco del Prater, costruita nel 1897.' },
      { n: 'Nazioni Unite', c: [48.2346, 16.417], f: 'Una delle sedi dell’ONU (Organizzazione delle Nazioni Unite): nel terzo libro la famiglia la visita.' },
      { n: 'Castello di Schönbrunn', c: [48.1849, 16.3122], f: 'La residenza estiva degli imperatori d’Asburgo.' },
      { n: 'Belvedere', c: [48.1915, 16.3809], f: 'Palazzo barocco dove si trova «Il bacio» di Klimt.' } ] },
  ];
  let livello, scelto, messi, errori;
  const svg = (tag, attr) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attr)) e.setAttribute(k, v); return e; };
  // Proiezione equirettangolare corretta per la latitudine media.
  const proiezione = (m, W) => {
    let lon0, lon1, lat0, lat1;
    if (m.europa) [lon0, lon1, lat0, lat1] = m.box;
    else {
      const lats = m.luoghi.map((l) => l.c[0]), lons = m.luoghi.map((l) => l.c[1]);
      const mlat = (Math.max(...lats) - Math.min(...lats)) * 0.22 + 0.002, mlon = (Math.max(...lons) - Math.min(...lons)) * 0.16 + 0.003;
      [lon0, lon1, lat0, lat1] = [Math.min(...lons) - mlon, Math.max(...lons) + mlon, Math.min(...lats) - mlat, Math.max(...lats) + mlat];
    }
    const k = Math.cos(((lat0 + lat1) / 2) * Math.PI / 180);
    const H = m.europa ? 724 : Math.round(W * (lat1 - lat0) / ((lon1 - lon0) * k));
    return { W, H, k, lon0, lat1, metriPerPx: ((lon1 - lon0) * k * 111320) / W,
      p: ([lat, lon]) => [((lon - lon0) / (lon1 - lon0)) * W, ((lat1 - lat) / (lat1 - lat0)) * H] };
  };
  const disegna = () => {
    const m = MAPPE[livello];
    const P = proiezione(m, 900);
    const tela = svg('svg', { viewBox: `0 0 ${P.W} ${P.H}`, class: 'mappa__tela', role: 'img', 'aria-label': 'Pianta di ' + m.nome });
    if (m.europa) tela.append(svg('image', { href: IMG + 'giochi/mappa-europa.svg', x: 0, y: 0, width: P.W, height: P.H }));
    else {
      tela.append(svg('rect', { width: P.W, height: P.H, fill: '#fbfaf6' }));
      for (let x = 0; x <= P.W; x += 45) tela.append(svg('line', { x1: x, y1: 0, x2: x, y2: P.H, stroke: '#e2ddd2', 'stroke-width': 1 }));
      for (let y = 0; y <= P.H; y += 45) tela.append(svg('line', { x1: 0, y1: y, x2: P.W, y2: y, stroke: '#e2ddd2', 'stroke-width': 1 }));
      // scala grafica: un chilometro
      const km = 1000 / P.metriPerPx;
      const sc = svg('g', { transform: `translate(${P.W - km - 30} ${P.H - 30})` });
      sc.append(svg('rect', { x: 0, y: 0, width: km, height: 7, fill: '#1b1a18' }));
      const t = svg('text', { x: km / 2, y: -8, 'text-anchor': 'middle', 'font-size': 20, fill: '#1b1a18' }); t.textContent = '1 km';
      sc.append(t); tela.append(sc);
    }
    const nord = svg('g', { transform: 'translate(40 50)' });
    nord.append(svg('path', { d: 'M0 -26 L10 8 L0 2 L-10 8 Z', fill: '#c43a2f' }));
    const tn = svg('text', { x: 0, y: 30, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: '#1b1a18' }); tn.textContent = 'N';
    nord.append(tn); tela.append(nord);
    m.luoghi.forEach((l, i) => {
      const [x, y] = P.p(l.c);
      const g = svg('g', { class: 'mappa__punto', tabindex: 0, role: 'button', 'aria-label': 'Punto ' + (i + 1), 'data-i': i, transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` });
      g.append(svg('circle', { r: 22, fill: 'transparent' }), svg('circle', { r: 11, class: 'mappa__pallino' }));
      const num = svg('text', { y: 6, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: '#fff' }); num.textContent = i + 1;
      const et = svg('text', { class: 'mappa__etichetta', x: 0, y: -18, 'text-anchor': x > P.W - 140 ? 'end' : x < 140 ? 'start' : 'middle' });
      g.append(num, et);
      g.addEventListener('click', () => metti(i));
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); metti(i); } });
      tela.append(g);
    });
    $('#mappa').replaceChildren(tela);
    $('#nomi').replaceChildren(...mescola(m.luoghi.map((l, i) => ({ l, i }))).map(({ l, i }) => {
      const b = crea('button', { class: 'scelta scelta--nome', type: 'button', 'data-i': i }, l.n);
      b.addEventListener('click', () => scegli(i, b));
      return b;
    }));
    $('#titolo-mappa').textContent = (livello + 1) + ' su ' + MAPPE.length + ': ' + m.nome;
    $('#curiosita').replaceChildren();
    $('#avanti').hidden = true;
    fumetto(m.chi || 'alvise', m.europa ? '«Prima di tutto: dove sono le tre città dei casi? E da dove parte l’aereo?»' : '«Tocca un nome, poi il punto giusto sulla pianta. Le distanze sono vere.»');
  };
  const scegli = (i, b) => {
    scelto = i;
    $('#nomi').querySelectorAll('.scelta').forEach((x) => x.classList.toggle('scelto', x === b));
  };
  const metti = (i) => {
    if (scelto === null || messi.has(i)) return;
    const m = MAPPE[livello];
    if (scelto !== i) {
      errori++; nota(180, 0.25);
      fumetto('elisa', '«No, lì no. ' + m.luoghi[scelto].n + ' è da un’altra parte.»');
      return;
    }
    messi.add(i); nota(880, 0.18);
    const g = $('#mappa').querySelector(`.mappa__punto[data-i="${i}"]`);
    g.classList.add('mappa__punto--fatto'); g.querySelector('.mappa__etichetta').textContent = m.luoghi[i].n;
    $('#nomi').querySelector(`.scelta[data-i="${i}"]`).remove();
    $('#curiosita').prepend(crea('li', {}, m.luoghi[i].n + ': ' + m.luoghi[i].f));
    scelto = null;
    if (messi.size === m.luoghi.length) {
      fumetto('alvise', '«Pianta completa. Annotato.»');
      if (livello + 1 < MAPPE.length) { $('#avanti').hidden = false; $('#avanti').focus(); } else fine();
    }
  };
  const fine = () => {
    $('#fine').hidden = false;
    $('#fine-testo').textContent = errori === 0 ? 'Quattro piante senza un errore. Puoi fare da guida a tutta la famiglia.' : 'Quattro piante completate, con ' + errori + (errori === 1 ? ' errore' : ' errori') + ' per strada. Anche papà a Parigi ha sbagliato qualche via.';
    $('#fine').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  const livelloNuovo = (k) => { livello = k; scelto = null; messi = new Set(); disegna(); };
  $('#avanti').addEventListener('click', () => livelloNuovo(livello + 1));
  $('#ancora').addEventListener('click', () => { errori = 0; $('#fine').hidden = true; livelloNuovo(0); });
  errori = 0; livelloNuovo(0);
})();
