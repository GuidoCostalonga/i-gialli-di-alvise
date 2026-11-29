"""Carica su Supabase la banca dati libera DB-IP «IP to City Lite» (CC BY 4.0, https://db-ip.com).

Uso, da ripetere ogni tanto per tenere aggiornata la localizzazione:
  1. scaricare https://download.db-ip.com/free/dbip-city-lite-AAAA-MM.csv.gz
  2. creare nel progetto una chiave usa e getta e il caricatore temporaneo `alvise_geo_carica`
     (vedi la storia del repository, novembre 2026), dopo aver svuotato le due tabelle alvise_geo_*
  3. ALVISE_GEO_CHIAVE=<chiave> python3 scripts/carica-geo.py dbip-city-lite-AAAA-MM.csv.gz
  4. cancellare caricatore e chiave.
Per l'Italia tiene paese, regione e città; per gli altri paesi solo il codice del paese.
Salva solo l'inizio di ogni intervallo: la fine è l'inizio del successivo.
"""
import csv, gzip, json, os, sys, time, urllib.request

URL = 'https://xaccwdyyqqnoqpnbomtc.supabase.co/rest/v1/rpc/alvise_geo_carica'
CHIAVE_PUBBLICA = 'sb_publishable_k04vy5yQ27qVkEBzlcH3_Q_98LL8zPP'
REGIONI = {"Lombardy": "Lombardia", "Piedmont": "Piemonte", "Tuscany": "Toscana", "Sicily": "Sicilia",
           "Apulia": "Puglia", "The Marches": "Marche", "Sardinia": "Sardegna", "Basilicate": "Basilicata",
           "Aosta Valley": "Valle d’Aosta", "Trentino-Alto Adige": "Trentino Alto Adige"}
BLOCCO = 20000


def leggi(percorso):
    luoghi, indice, righe, ultimo = [], {}, [], None
    for r in csv.reader(gzip.open(percorso, 'rt', encoding='utf-8')):
        inizio, _, _, paese, regione, citta = r[:6]
        chiave = ('IT', REGIONI.get(regione, regione), citta) if paese == 'IT' else (paese, '', '')
        if chiave not in indice:
            indice[chiave] = len(luoghi)
            luoghi.append(chiave)
        i = indice[chiave]
        if i != ultimo:
            righe.append((inizio, i))
            ultimo = i
    return luoghi, righe


def manda(chiave, tipo, dati):
    corpo = json.dumps({'chiave': chiave, 'tipo': tipo, 'dati': dati}).encode()
    for prova in range(4):
        try:
            richiesta = urllib.request.Request(URL, corpo, {'apikey': CHIAVE_PUBBLICA, 'Content-Type': 'application/json'})
            return json.load(urllib.request.urlopen(richiesta, timeout=120))
        except Exception as errore:  # rete instabile: riprova con attesa crescente
            print('tentativo non riuscito:', errore, file=sys.stderr)
            time.sleep(3 * (prova + 1))
    raise SystemExit('caricamento interrotto')


def main():
    chiave = os.environ.get('ALVISE_GEO_CHIAVE')
    if not chiave or len(sys.argv) != 2:
        raise SystemExit('uso: ALVISE_GEO_CHIAVE=... python3 scripts/carica-geo.py file.csv.gz')
    luoghi, righe = leggi(sys.argv[1])
    elenco = [[i, *l] for i, l in enumerate(luoghi)]
    caricati = sum(manda(chiave, 'luoghi', elenco[k:k + 5000]) for k in range(0, len(elenco), 5000))
    print('luoghi', caricati)
    caricati = sum(manda(chiave, 'intervalli', righe[k:k + BLOCCO]) for k in range(0, len(righe), BLOCCO))
    print('intervalli', caricati)


if __name__ == '__main__':
    main()
