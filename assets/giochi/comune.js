// Funzioni condivise dai giochi. Nessun dato esce dal dispositivo.
const G = (() => {
  const IMG = '../assets/img/';
  const persone = {
    alvise: { nome: 'Alvise', img: IMG + 'ritratto-alvise.webp' },
    elisa: { nome: 'Elisa', img: IMG + 'ritratto-elisa.webp' },
    emma: { nome: 'Emma', img: IMG + 'ritratto-emma.webp' },
    elena: { nome: 'Mamma Elena', img: IMG + 'ritratto-elena.webp' },
    gino: { nome: 'Papà Gino', img: IMG + 'ritratto-gino.webp' },
    vidoni: { nome: 'Il comandante Vidoni', img: IMG + 'ritratto-vidoni.webp' },
  };
  const $ = (s, r = document) => r.querySelector(s);
  const crea = (tag, attr = {}, testo) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attr)) k === 'class' ? (e.className = v) : e.setAttribute(k, v);
    if (testo !== undefined) e.textContent = testo;
    return e;
  };
  const mescola = (lista) => {
    const a = [...lista];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const aspetta = (ms) => new Promise((r) => setTimeout(r, ms));
  let inVoce = null;
  const parla = (testo) => {
    if (!('speechSynthesis' in window)) return;
    // Su iPhone un «cancel» a vuoto, subito prima di parlare, può azzittire anche la frase nuova.
    const eraOccupata = speechSynthesis.speaking || speechSynthesis.pending;
    if (eraOccupata) speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(testo.replace(/[«»]/g, ''));
    u.lang = 'it-IT';
    u.rate = 0.95;
    inVoce = u;
    const via = () => { try { speechSynthesis.resume(); } catch (e) { /* non serve ovunque */ } speechSynthesis.speak(u); };
    if (eraOccupata) setTimeout(via, 150); else via();
  };
  let ultimo = '';
  const fumetto = (chi, testo) => {
    const box = $('#fumetto');
    if (!box) return;
    const p = persone[chi];
    ultimo = testo;
    box.replaceChildren(
      crea('img', { src: p.img, alt: '', width: 72, height: 72 }),
      (() => {
        const d = crea('div');
        d.append(crea('p', { class: 'fumetto__nome' }, p.nome), crea('p', { class: 'fumetto__testo' }, testo));
        return d;
      })()
    );
  };
  let audio;
  const nota = (freq, durata = 0.25) => {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.type = 'triangle';
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.18, audio.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + durata);
      o.connect(g).connect(audio.destination);
      o.start();
      o.stop(audio.currentTime + durata);
    } catch (e) { /* senza suono si gioca lo stesso */ }
  };
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-ascolta]');
    if (!b) return;
    const sel = b.getAttribute('data-ascolta');
    parla(sel === 'fumetto' ? ultimo : ($(sel)?.innerText || ''));
  });
  // Musica: il tema dei Gialli di Alvise, a volume basso e in ciclo.
  // Parte solo al primo tocco sul gioco (i navigatori non permettono altrimenti),
  // si abbassa quando parla la voce che legge e si ferma quando la pagina non è in vista.
  const musica = (() => {
    const CHIAVE = 'alvise-musica';
    const VOLUME = 0.32;
    const VOLUME_SOTTO_VOCE = 0.06;
    const leggi = () => { try { return localStorage.getItem(CHIAVE) !== 'no'; } catch (e) { return true; } };
    const salva = (si) => { try { localStorage.setItem(CHIAVE, si ? 'si' : 'no'); } catch (e) { /* la scelta vale solo per questa visita */ } };
    let accesa = leggi();
    let avviata = false;
    let traccia = null;
    const pulsante = crea('button', { class: 'musica', type: 'button' });
    const aggiorna = () => {
      pulsante.setAttribute('aria-pressed', String(accesa));
      pulsante.textContent = accesa ? 'Musica: sì' : 'Musica: no';
      pulsante.title = accesa ? 'Spegni la musica' : 'Accendi la musica';
    };
    // Su iPhone il volume dell'elemento audio non si può cambiare dal sito:
    // lo si regola con un nodo di guadagno, che funziona ovunque. Se manca, si usa il volume normale.
    let regolatore = null;
    const volume = (v) => {
      if (regolatore) regolatore.gain.value = v;
      else if (traccia) traccia.volume = v;
    };
    const prepara = () => {
      if (traccia) return traccia;
      traccia = new Audio(IMG.replace('img/', 'audio/') + 'tema-giochi.mp3');
      traccia.loop = true;
      traccia.preload = 'none';
      try {
        const Contesto = window.AudioContext || window.webkitAudioContext;
        const ctx = new Contesto();
        regolatore = ctx.createGain();
        ctx.createMediaElementSource(traccia).connect(regolatore).connect(ctx.destination);
        traccia.__ctx = ctx;
      } catch (e) { regolatore = null; }
      volume(VOLUME);
      return traccia;
    };
    const suona = () => {
      if (!accesa || document.hidden) return;
      const t = prepara();
      if (t.__ctx && t.__ctx.state === 'suspended') t.__ctx.resume().catch(() => {});
      const p = t.play();
      if (p && p.catch) p.catch(() => { /* il navigatore ha rifiutato: si gioca senza musica */ });
    };
    const ferma = () => { if (traccia) traccia.pause(); };
    pulsante.addEventListener('click', () => {
      accesa = !accesa;
      salva(accesa);
      aggiorna();
      if (accesa) { avviata = true; suona(); } else ferma();
    });
    // Primo tocco su un elemento del gioco: è il momento in cui la musica può partire.
    const primoTocco = (ev) => {
      if (avviata || ev.target.closest('.musica, [data-ascolta], .lf-pannello, .lf-apri, .testata, a')) return;
      if (!ev.target.closest('.gioco, .giochi-corpo, main')) return;
      avviata = true;
      suona();
    };
    document.addEventListener('pointerdown', primoTocco, true);
    document.addEventListener('keydown', primoTocco, true);
    document.addEventListener('visibilitychange', () => { if (document.hidden) ferma(); else if (avviata) suona(); });
    // Musica più bassa mentre la voce sintetica legge, qui o nel pannello di lettura facilitata.
    if ('speechSynthesis' in window) {
      setInterval(() => {
        if (!traccia) return;
        volume(speechSynthesis.speaking ? VOLUME_SOTTO_VOCE : VOLUME);
      }, 300);
    }
    const monta = () => {
      const titolo = $('.giochi-testa h1');
      if (!titolo) return;
      aggiorna();
      const riga = crea('p', { class: 'musica__riga' });
      riga.append(pulsante);
      titolo.insertAdjacentElement('afterend', riga);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', monta); else monta();
    return { suona, ferma };
  })();

  return { $, crea, mescola, aspetta, parla, fumetto, nota, persone, IMG, musica };
})();
