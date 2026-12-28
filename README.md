# I gialli di Alvise

Sito della serie di romanzi gialli per ragazzi «I gialli di Alvise» di Guido Costalonga, pubblicato su https://igiallidialvise.it/.

## Com'è fatto

Sito statico su GitHub Pages, senza passaggi di compilazione: HTML, CSS e JavaScript scritti a mano.

| Percorso | Contenuto |
|---|---|
| `index.html` | Pagina iniziale: libri, famiglia Bertolin, primo capitolo, genitori e insegnanti, autore, avviso del quarto volume |
| `libri/` | Una pagina per volume, con scheda (formati, prezzi, ISBN), dati strutturati e, per i volumi 2 e 3, il primo capitolo completo |
| `giochi/` | Undici giochi (anche mini misteri, indovinelli, quiz, mappe, differenze); in fondo a ciascuno, l'invito al libro collegato |
| `in-viaggio/` | Berlino, Parigi e Vienna: mappe dei luoghi del caso (dati OpenStreetMap, ODbL), tavole accanto a foto con licenza libera, curiosità con fonte |
| `leggio/` | Leggio, il carattere ad alta leggibilità dei libri: presentazione, pacchetto da scaricare (`Leggio-1.000.zip`, licenza SIL Open Font License 1.1) e guida con campionario in PDF (`Leggio-Guida-e-Campionario.pdf`). Leggio è anche il carattere predefinito della lettura facilitata, accanto a OpenDyslexic |
| `per-la-classe/` | Materiali gratuiti in PDF: quaderno, versione ad alta leggibilità, guida per l'insegnante |
| `genitori-e-insegnanti/`, `glossario/`, `grazie-aid/`, `riservatezza/` | Pagine di approfondimento |
| `statistiche/` | Pagina riservata, protetta da password, con visite, clic verso Amazon e verso i social, iscritti all'avviso |
| `assets/` | Stile, caratteri serviti dal sito stesso, immagini (`img/condivisione/` per le anteprime dei social), script |
| `supabase/` | Migrazioni e funzioni di servizio del contatore, dei clic e dell'avviso |
| `scripts/carica-geo.py` | Aggiornamento della banca dati di localizzazione DB-IP |
| Piè di pagina | Collegamenti a Facebook, Instagram e TikTok della serie, con icone disegnate nel sito (nessuno script esterno) |
| `CNAME` | Dominio personalizzato per GitHub Pages |

Il sito non usa cookie né servizi di statistica di terzi. Conta le visite in forma anonima
(pagina, giorno, sito di provenienza, tipo di dispositivo, luogo approssimativo ricavato
con la banca dati libera DB-IP caricata su Supabase, senza salvare l'indirizzo IP) con le funzioni di servizio su Supabase (`alvise-visita` per visite e clic verso Amazon e verso i social, `alvise-avviso` per l'avviso del quarto volume, `alvise-statistiche` per la pagina riservata):
il codice sta in `supabase/`, la spiegazione per i lettori in `riservatezza/`.
La pagina `statistiche/` mostra i numeri ed è protetta da una password custodita nel segreto
`STATISTICHE_PASSWORD` del progetto Supabase, mai nel codice.

## Regole

- Il testo del primo capitolo è quello del libro e non si modifica.
- Le trame riprendono le quarte di copertina: nessuna anticipazione sul colpevole.
- Niente trattini come segno di pausa, niente inglesismi, sigle esplicitate alla prima occorrenza.

© 2026 Guido Costalonga. Tutti i diritti riservati.
