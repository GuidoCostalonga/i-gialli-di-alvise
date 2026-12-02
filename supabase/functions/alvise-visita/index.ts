// Registra una pagina vista di igiallidialvise.it, in forma anonima.
// Non salva indirizzo IP né stringa del navigatore: solo pagina, provenienza, tipo di dispositivo
// e luogo approssimativo (paese; regione e città solo per l'Italia), ricavato dalla banca dati libera DB-IP.
// L'indirizzo IP serve solo per la ricerca del luogo e poi viene dimenticato.
// Con il campo «c» (1, 2 o 3) registra invece un clic su «Acquista su Amazon» per quel volume:
// solo libro, pagina e tipo di dispositivo.
// Con il campo «s» (facebook, instagram o tiktok) registra un clic verso la pagina social della serie,
// con gli stessi tre dati.
import { createClient } from "jsr:@supabase/supabase-js@2";

const ORIGINE = "https://igiallidialvise.it";
const SITO = "igiallidialvise.it";
const CORS = {
  "Access-Control-Allow-Origin": ORIGINE,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type",
  "Vary": "Origin",
};
const AUTOMI = /bot|crawl|spider|slurp|preview|headless|lighthouse|pingdom|monitor|facebookexternalhit|whatsapp|curl|wget|python|node-fetch|axios/i;
const PAGINA_VALIDA = /^\/[a-z0-9\-._/]{0,199}$/i;

const RETI = ["facebook", "instagram", "tiktok"];
const IP_VALIDO = /^[0-9a-f:.]{3,45}$/i;

const risposta = (stato: number) => new Response(null, { status: stato, headers: CORS });

function leggiProvenienza(valore: unknown): string {
  if (typeof valore !== "string" || !valore) return "diretta";
  try {
    const host = new URL(valore).hostname.toLowerCase().replace(/^www\./, "");
    if (!host) return "diretta";
    return host === SITO ? "interna" : host.slice(0, 100);
  } catch {
    return "diretta";
  }
}

function leggiDispositivo(navigatore: string): string {
  if (/ipad|tablet/i.test(navigatore)) return "tablet";
  if (/mobi|iphone|android/i.test(navigatore)) return "telefono";
  return "computer";
}

function leggiIp(req: Request): string | null {
  const inoltrato = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
  const ip = inoltrato || (req.headers.get("cf-connecting-ip") ?? "").trim();
  return IP_VALIDO.test(ip) ? ip : null;
}

type Luogo = { paese: string | null; regione: string | null; citta: string | null };

// deno-lint-ignore no-explicit-any
async function cercaLuogo(banca: any, ip: string | null): Promise<Luogo> {
  const vuoto = { paese: null, regione: null, citta: null };
  if (!ip) return vuoto;
  const { data, error } = await banca.rpc("alvise_geo_luogo", { ip });
  if (error) {
    console.error("alvise-visita: ricerca del luogo non riuscita:", error.message);
    return vuoto;
  }
  const riga = Array.isArray(data) ? data[0] : null;
  if (!riga || !riga.paese || riga.paese === "ZZ") return vuoto;
  return { paese: riga.paese, regione: riga.regione ?? null, citta: riga.citta ?? null };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return risposta(204);
  if (req.method !== "POST") return risposta(405);
  if (req.headers.get("origin") !== ORIGINE) return risposta(403);

  const navigatore = req.headers.get("user-agent") ?? "";
  if (!navigatore || AUTOMI.test(navigatore)) return risposta(204);

  let dati: { p?: unknown; r?: unknown; c?: unknown; s?: unknown };
  try {
    const testo = await req.text();
    if (testo.length > 2000) return risposta(413);
    dati = JSON.parse(testo);
  } catch {
    return risposta(400);
  }
  const pagina = typeof dati.p === "string" ? dati.p : "";
  if (!PAGINA_VALIDA.test(pagina)) return risposta(400);

  const banca = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });
  if (dati.s !== undefined) {
    const rete = typeof dati.s === "string" ? dati.s : "";
    if (!RETI.includes(rete)) return risposta(400);
    const clic = await banca.from("alvise_social").insert({ pagina, rete, dispositivo: leggiDispositivo(navigatore) });
    if (clic.error) {
      console.error("alvise-visita: clic social non registrato:", clic.error.message);
      return risposta(500);
    }
    return risposta(204);
  }
  if (dati.c !== undefined) {
    const libro = Number(dati.c);
    if (![1, 2, 3].includes(libro)) return risposta(400);
    const clic = await banca.from("alvise_clic").insert({ pagina, libro, dispositivo: leggiDispositivo(navigatore) });
    if (clic.error) {
      console.error("alvise-visita: clic non registrato:", clic.error.message);
      return risposta(500);
    }
    return risposta(204);
  }

  const luogo = await cercaLuogo(banca, leggiIp(req));
  const { error } = await banca.from("alvise_visite").insert({
    pagina,
    ...luogo,
    provenienza: leggiProvenienza(dati.r),
    dispositivo: leggiDispositivo(navigatore),
  });
  if (error) {
    console.error("alvise-visita: scrittura non riuscita:", error.message);
    return risposta(500);
  }
  return risposta(204);
});
