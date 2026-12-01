// Cerca le differenze: cinque differenze per ogni tavola a china. Si tocca la tavola di destra.
(() => {
  const { $, crea, fumetto, nota, IMG } = G;
  const TAVOLE = [
    { nome: 'berlino', titolo: 'Alexanderplatz, Berlino', chi: 'elisa', zone: [
      { x: 28.0, y: 83.16, r: 6.5, cosa: 'La borsetta di Elisa è rossa.' },
      { x: 84.35, y: 38.65, r: 6.4, cosa: 'Il fazzoletto in testa alla signora è rosso.' },
      { x: 69.06, y: 46.99, r: 6.7, cosa: 'La bicicletta va dall’altra parte.' },
      { x: 39.65, y: 17.2, r: 5.5, cosa: 'Al lampione manca una lampada.' },
      { x: 61.06, y: 48.76, r: 10, cosa: 'La donna con la borsa cammina nell’altro verso.' } ] },
    { nome: 'parigi', titolo: 'Il cantiere, Parigi', chi: 'gino', zone: [
      { x: 14.12, y: 31.56, r: 6.3, cosa: 'La sciarpa della mamma è rossa.' },
      { x: 89.41, y: 76.24, r: 11.5, cosa: 'Le strisce della transenna sono rosse.' },
      { x: 64.12, y: 26.77, r: 8.3, cosa: 'L’operaio con il casco guarda dall’altra parte.' },
      { x: 44.94, y: 28.72, r: 9.4, cosa: 'L’operaio sotto il tendone è girato.' },
      { x: 20.59, y: 59.4, r: 6.2, cosa: 'La borsetta di Elisa è rossa.' } ] },
    { nome: 'vienna', titolo: 'In fila alle Nazioni Unite, Vienna', chi: 'alvise', zone: [
      { x: 81.18, y: 43.62, r: 5.5, cosa: 'L’orologio dell’uomo con le braccia incrociate non è più rosso.' },
      { x: 72.41, y: 52.39, r: 5.5, cosa: 'Un altro orologio ha perso il suo rosso.' },
      { x: 19.41, y: 48.94, r: 5.5, cosa: 'Il bicchiere di papà è rosso.' },
      { x: 91.88, y: 11.88, r: 6.9, cosa: 'Manca la cima di un’asta delle bandiere.' },
      { x: 89.41, y: 55.32, r: 6.2, cosa: 'La borsa della ragazza bionda è rossa.' } ] },
  ];
  let k, trovate, sbagli, totaleSbagli;
  const immagine = (n, lato) => `<picture><source type="image/avif" srcset="${IMG}giochi/differenze-${n}-${lato}.avif"><img src="${IMG}giochi/differenze-${n}-${lato}.webp" alt="" width="850" height="564" draggable="false"></picture>`;
  const segna = (z, i) => {
    for (const sel of ['#tavola-a', '#tavola-b']) {
      const c = crea('span', { class: 'cerchio', 'aria-hidden': 'true' });
      c.style.left = z.x + '%'; c.style.top = z.y + '%'; c.style.width = c.style.height = (z.r * 2) + '%';
      c.style.aspectRatio = '1'; c.style.height = 'auto';
      $(sel).append(c);
    }
    $('#trovate-lista').append(crea('li', {}, z.cosa));
  };
  const tocca = (ev, sel) => {
    const t = TAVOLE[k]; const box = $(sel).getBoundingClientRect();
    const px = ((ev.clientX - box.left) / box.width) * 100, py = ((ev.clientY - box.top) / box.height) * 100;
    const rapporto = box.height / box.width;
    const i = t.zone.findIndex((z, j) => !trovate.has(j) && Math.hypot(px - z.x, (py - z.y) * rapporto) <= z.r);
    if (i < 0) {
      sbagli++; totaleSbagli++; nota(180, 0.2);
      if (sbagli === 4) fumetto(t.chi, '«Guarda il rosso. In questa tavola il rosso è sempre un indizio.»');
      return;
    }
    trovate.add(i); nota(880, 0.18); segna(t.zone[i], i);
    $('#conta').textContent = trovate.size + ' su 5';
    fumetto(t.chi, '«' + t.zone[i].cosa + '»');
    if (trovate.size === 5) {
      $('#arrendo').hidden = true;
      if (k + 1 < TAVOLE.length) { $('#avanti').hidden = false; } else fine();
    }
  };
  const carica = () => {
    const t = TAVOLE[k];
    trovate = new Set(); sbagli = 0;
    $('#tavola-a').innerHTML = immagine(t.nome, 'a'); $('#tavola-b').innerHTML = immagine(t.nome, 'b');
    $('#titolo-tavola').textContent = 'Tavola ' + (k + 1) + ' su ' + TAVOLE.length + ': ' + t.titolo;
    $('#conta').textContent = '0 su 5'; $('#trovate-lista').replaceChildren();
    $('#avanti').hidden = true; $('#arrendo').hidden = false;
    fumetto(t.chi, '«Cinque cose sono cambiate. Tocca la tavola dove le vedi.»');
  };
  const fine = () => {
    $('#fine').hidden = false;
    $('#fine-testo').textContent = totaleSbagli === 0 ? 'Quindici differenze senza un tocco a vuoto. Occhio da mamma Elena.' : 'Quindici differenze trovate, con ' + totaleSbagli + ' tocchi a vuoto. La mamma ci mette due secondi, ma lei fa il medico.';
    $('#fine').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  $('#tavola-a').addEventListener('click', (e) => tocca(e, '#tavola-a'));
  $('#tavola-b').addEventListener('click', (e) => tocca(e, '#tavola-b'));
  $('#arrendo').addEventListener('click', () => {
    TAVOLE[k].zone.forEach((z, i) => { if (!trovate.has(i)) { trovate.add(i); segna(z, i); } });
    $('#conta').textContent = '5 su 5'; $('#arrendo').hidden = true;
    fumetto('emma', '«Eccole tutte. La prossima la trovi da solo.»');
    if (k + 1 < TAVOLE.length) $('#avanti').hidden = false; else fine();
  });
  $('#avanti').addEventListener('click', () => { k++; carica(); $('#titolo-tavola').scrollIntoView({ behavior: 'smooth' }); });
  $('#ancora').addEventListener('click', () => { k = 0; totaleSbagli = 0; $('#fine').hidden = true; carica(); });
  k = 0; totaleSbagli = 0; carica();
})();
