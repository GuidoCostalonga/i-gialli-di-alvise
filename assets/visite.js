// Conta la pagina vista, i clic su «Acquista su Amazon» e quelli verso i social, in forma anonima:
// niente cookie, niente identificativi. Rispetta la richiesta di non essere tracciati
// e la scelta «Non contare le mie visite» fatta nella pagina statistiche.
(() => {
  const INDIRIZZO = 'https://xaccwdyyqqnoqpnbomtc.supabase.co/functions/v1/alvise-visita';
  const LIBRI = { B0HSG5WNST: 1, B0HSJ7C1J9: 2, B0HSRVP82C: 3 };
  const RETI = [['facebook.com/igiallidialvise', 'facebook'], ['instagram.com/igiallidialvise', 'instagram'], ['tiktok.com/@igiallidialvise', 'tiktok']];

  const escluso = () => {
    try { return localStorage.getItem('alvise-non-contare') === '1'; } catch (e) { return false; }
  };
  const spedisci = (dati) => {
    const corpo = JSON.stringify(dati);
    const spedito = navigator.sendBeacon && navigator.sendBeacon(INDIRIZZO, corpo);
    if (!spedito) fetch(INDIRIZZO, { method: 'POST', body: corpo, keepalive: true }).catch(() => {});
  };

  try {
    if (location.hostname !== 'igiallidialvise.it') return;
    if (navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl) return;
    if (escluso()) return;

    spedisci({ p: location.pathname, r: document.referrer || '' });

    document.addEventListener('click', (evento) => {
      const social = evento.target.closest && evento.target.closest('a[href*="igiallidialvise"]');
      const rete = social && RETI.find(([parte]) => social.href.includes(parte));
      if (rete && !escluso()) spedisci({ p: location.pathname, s: rete[1] });
    }, { capture: true });

    document.addEventListener('click', (evento) => {
      const collegamento = evento.target.closest && evento.target.closest('a[href*="amazon."]');
      if (!collegamento || escluso()) return;
      const codice = (collegamento.href.match(/\/dp\/([A-Z0-9]{10})/) || [])[1];
      if (LIBRI[codice]) spedisci({ p: location.pathname, c: LIBRI[codice] });
    }, { capture: true });
  } catch (e) { /* il conteggio non deve mai disturbare la pagina */ }
})();
