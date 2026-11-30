// Modulo «Avvisami quando esce il quarto volume».
// Spedisce indirizzo e consenso alla funzione di servizio; non salva nulla sul dispositivo.
(() => {
  const INDIRIZZO = 'https://xaccwdyyqqnoqpnbomtc.supabase.co/functions/v1/alvise-avviso';
  const EMAIL_VALIDA = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const avvio = Date.now();

  document.querySelectorAll('form[data-avviso]').forEach((modulo) => {
    const esito = modulo.querySelector('.avviso__esito');
    const pulsante = modulo.querySelector('button[type="submit"]');
    const scrivi = (testo, errore) => { esito.textContent = testo; esito.classList.toggle('avviso__esito--errore', Boolean(errore)); };

    modulo.addEventListener('submit', async (evento) => {
      evento.preventDefault();
      const email = modulo.email.value.trim();
      if (!EMAIL_VALIDA.test(email)) { scrivi('Controlla l’indirizzo: sembra incompleto.', true); modulo.email.focus(); return; }
      if (!modulo.consenso.checked) { scrivi('Per iscriverti devi spuntare la casella del consenso.', true); modulo.consenso.focus(); return; }

      pulsante.disabled = true;
      scrivi('Un momento…');
      try {
        const risposta = await fetch(INDIRIZZO, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, consenso: true, sito: modulo.sito.value, tempo: Date.now() - avvio }),
        });
        if (risposta.ok) {
          modulo.reset();
          scrivi('Fatto. Ti scriveremo una volta sola, il giorno dell’uscita del quarto volume.');
        } else if (risposta.status === 400) {
          scrivi('Controlla l’indirizzo e la casella del consenso.', true);
        } else if (risposta.status === 429) {
          scrivi('In questo momento ci sono troppe iscrizioni. Riprova tra un minuto.', true);
        } else {
          scrivi('Non è andata. Riprova più tardi oppure scrivi a info@igiallidialvise.it.', true);
        }
      } catch (e) {
        scrivi('Non riesco a raggiungere il servizio. Controlla la connessione e riprova.', true);
      } finally {
        pulsante.disabled = false;
      }
    });
  });
})();
