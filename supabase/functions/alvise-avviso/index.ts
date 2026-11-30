// Iscrive un indirizzo di posta all'avviso dell'uscita del quarto volume dei Gialli di Alvise.
// Salva solo l'indirizzo, il momento e il testo del consenso. Non salva l'indirizzo IP.
// Risponde sempre allo stesso modo, anche se l'indirizzo era già iscritto, per non rivelarlo.
import { createClient } from "jsr:@supabase/supabase-js@2";

const ORIGINE = "https://igiallidialvise.it";
const CONSENSO =
  "Ho almeno 14 anni e chiedo di ricevere un solo messaggio quando esce il quarto volume; dopo l'invio l'indirizzo viene cancellato.";
const EMAIL_VALIDA = /^[^\s@<>()[\]\\,;:"]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;
const TEMPO_MINIMO_MS = 1200;
const MASSIMO_ISCRIZIONI_AL_MINUTO = 20;
const CORS = {
  "Access-Control-Allow-Origin": ORIGINE,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type",
  "Vary": "Origin",
};

const json = (stato: number, corpo: unknown) =>
  new Response(JSON.stringify(corpo), { status: stato, headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store" } });
const fatto = () => json(200, { esito: "ok" });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST") return json(405, { errore: "metodo non ammesso" });
  if (req.headers.get("origin") !== ORIGINE) return json(403, { errore: "origine non ammessa" });

  let dati: { email?: unknown; consenso?: unknown; sito?: unknown; tempo?: unknown };
  try {
    const testo = await req.text();
    if (testo.length > 1000) return json(413, { errore: "richiesta troppo lunga" });
    dati = JSON.parse(testo);
  } catch {
    return json(400, { errore: "richiesta non valida" });
  }

  // Trappole per gli automi: campo nascosto compilato oppure modulo inviato in un lampo.
  if (typeof dati.sito === "string" && dati.sito !== "") return fatto();
  if (typeof dati.tempo !== "number" || dati.tempo < TEMPO_MINIMO_MS) return fatto();

  const email = typeof dati.email === "string" ? dati.email.trim().toLowerCase() : "";
  if (email.length < 6 || email.length > 254 || !EMAIL_VALIDA.test(email)) {
    return json(400, { errore: "indirizzo non valido" });
  }
  if (dati.consenso !== true) return json(400, { errore: "consenso mancante" });

  const banca = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });
  const unMinutoFa = new Date(Date.now() - 60_000).toISOString();
  const recenti = await banca.from("alvise_avvisi").select("id", { count: "exact", head: true }).gte("quando", unMinutoFa);
  if (recenti.error) {
    console.error("alvise-avviso: controllo non riuscito:", recenti.error.message);
    return json(500, { errore: "servizio non disponibile" });
  }
  if ((recenti.count ?? 0) >= MASSIMO_ISCRIZIONI_AL_MINUTO) return json(429, { errore: "troppe richieste" });

  const { error } = await banca.from("alvise_avvisi").upsert({ email, consenso: CONSENSO }, { onConflict: "email", ignoreDuplicates: true });
  if (error) {
    console.error("alvise-avviso: iscrizione non riuscita:", error.message);
    return json(500, { errore: "servizio non disponibile" });
  }
  return fatto();
});
