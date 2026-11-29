-- Localizzazione approssimativa delle visite con la banca dati libera DB-IP «IP to City Lite»
-- (licenza CC BY 4.0, https://db-ip.com). L'indirizzo IP serve solo per la ricerca e non viene salvato.
-- I dati si caricano con scripts/carica-geo.py; il caricatore temporaneo va cancellato a fine lavoro.
create table if not exists public.alvise_geo_luoghi (
  id integer primary key,
  paese text not null,
  regione text not null default '',
  citta text not null default ''
);
create table if not exists public.alvise_geo_intervalli (
  inizio inet primary key,
  luogo integer not null references public.alvise_geo_luoghi (id)
);
alter table public.alvise_geo_luoghi enable row level security;
alter table public.alvise_geo_intervalli enable row level security;
revoke all on public.alvise_geo_luoghi, public.alvise_geo_intervalli from anon, authenticated;

alter table public.alvise_visite
  add column if not exists paese text check (paese is null or char_length(paese) = 2),
  add column if not exists regione text check (regione is null or char_length(regione) <= 60),
  add column if not exists citta text check (citta is null or char_length(citta) <= 80);

create or replace function public.alvise_geo_luogo(ip inet)
returns table (paese text, regione text, citta text)
language sql
stable
set search_path = ''
as $$
  select l.paese, nullif(l.regione, ''), nullif(l.citta, '')
  from public.alvise_geo_intervalli i
  join public.alvise_geo_luoghi l on l.id = i.luogo
  where i.inizio <= ip and family(i.inizio) = family(ip)
  order by i.inizio desc
  limit 1;
$$;
revoke execute on function public.alvise_geo_luogo(inet) from public, anon, authenticated;
grant execute on function public.alvise_geo_luogo(inet) to service_role;
