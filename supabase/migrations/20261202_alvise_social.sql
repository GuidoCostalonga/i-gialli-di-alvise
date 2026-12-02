-- Clic verso le pagine social della serie: Facebook, Instagram e TikTok.
-- Come per Amazon: solo rete, pagina di partenza e tipo di dispositivo, niente identificativi.
create table if not exists public.alvise_social (
  id bigint generated always as identity primary key,
  quando timestamptz not null default now(),
  pagina text not null check (char_length(pagina) between 1 and 200),
  rete text not null check (rete in ('facebook', 'instagram', 'tiktok')),
  dispositivo text not null check (dispositivo in ('telefono', 'tablet', 'computer'))
);
create index if not exists alvise_social_quando_idx on public.alvise_social (quando);
alter table public.alvise_social enable row level security;
revoke all on public.alvise_social from anon, authenticated;

-- Il riepilogo riservato aggiunge i clic verso i social.
create or replace function public.alvise_statistiche()
returns jsonb
language sql
stable
set search_path = ''
as $$
  with v as (
    select (quando at time zone 'Europe/Rome')::date as giorno, pagina, provenienza, dispositivo, paese, regione, citta
    from public.alvise_visite
  ),
  k as (
    select (quando at time zone 'Europe/Rome')::date as giorno, pagina, libro
    from public.alvise_clic
  ),
  s as (
    select (quando at time zone 'Europe/Rome')::date as giorno, rete
    from public.alvise_social
  ),
  oggi as (select (now() at time zone 'Europe/Rome')::date as d),
  trenta as (select v.* from v, oggi where v.giorno > oggi.d - 30)
  select jsonb_build_object(
    'aggiornato', to_char(now() at time zone 'Europe/Rome', 'YYYY-MM-DD"T"HH24:MI'),
    'dal', (select min(giorno) from v),
    'pagine_viste', jsonb_build_object(
      'oggi', (select count(*) from v, oggi where v.giorno = oggi.d),
      'ieri', (select count(*) from v, oggi where v.giorno = oggi.d - 1),
      'sette_giorni', (select count(*) from v, oggi where v.giorno > oggi.d - 7),
      'trenta_giorni', (select count(*) from trenta),
      'totale', (select count(*) from v)),
    'ingressi', jsonb_build_object(
      'oggi', (select count(*) from v, oggi where v.giorno = oggi.d and v.provenienza <> 'interna'),
      'ieri', (select count(*) from v, oggi where v.giorno = oggi.d - 1 and v.provenienza <> 'interna'),
      'sette_giorni', (select count(*) from v, oggi where v.giorno > oggi.d - 7 and v.provenienza <> 'interna'),
      'trenta_giorni', (select count(*) from trenta where provenienza <> 'interna'),
      'totale', (select count(*) from v where provenienza <> 'interna')),
    'giorni', (select coalesce(jsonb_agg(jsonb_build_object('giorno', g.d, 'pagine', coalesce(c.n, 0), 'ingressi', coalesce(c.i, 0)) order by g.d), '[]'::jsonb)
               from (select generate_series(oggi.d - 29, oggi.d, interval '1 day')::date as d from oggi) g
               left join (select giorno, count(*) as n, count(*) filter (where provenienza <> 'interna') as i from trenta group by giorno) c on c.giorno = g.d),
    'pagine', (select coalesce(jsonb_agg(jsonb_build_object('voce', pagina, 'n', n) order by n desc, pagina), '[]'::jsonb)
               from (select pagina, count(*) as n from trenta group by pagina order by n desc, pagina limit 20) p),
    'provenienze', (select coalesce(jsonb_agg(jsonb_build_object('voce', provenienza, 'n', n) order by n desc, provenienza), '[]'::jsonb)
               from (select provenienza, count(*) as n from trenta where provenienza <> 'interna' group by provenienza order by n desc, provenienza limit 15) p),
    'paesi', (select coalesce(jsonb_agg(jsonb_build_object('voce', paese, 'n', n) order by n desc, paese), '[]'::jsonb)
               from (select paese, count(*) as n from trenta where paese is not null group by paese order by n desc, paese limit 15) p),
    'regioni', (select coalesce(jsonb_agg(jsonb_build_object('voce', regione, 'n', n) order by n desc, regione), '[]'::jsonb)
               from (select regione, count(*) as n from trenta where paese = 'IT' and regione is not null group by regione order by n desc, regione limit 20) p),
    'citta', (select coalesce(jsonb_agg(jsonb_build_object('voce', citta || ' (' || regione || ')', 'n', n) order by n desc, citta), '[]'::jsonb)
               from (select citta, regione, count(*) as n from trenta where paese = 'IT' and citta is not null and regione is not null group by citta, regione order by n desc, citta limit 15) p),
    'clic', jsonb_build_object(
      'oggi', (select count(*) from k, oggi where k.giorno = oggi.d),
      'ieri', (select count(*) from k, oggi where k.giorno = oggi.d - 1),
      'sette_giorni', (select count(*) from k, oggi where k.giorno > oggi.d - 7),
      'trenta_giorni', (select count(*) from k, oggi where k.giorno > oggi.d - 30),
      'totale', (select count(*) from k)),
    'clic_libri', (select coalesce(jsonb_agg(jsonb_build_object('voce', libro, 'n', n) order by n desc, libro), '[]'::jsonb)
               from (select libro, count(*) as n from k, oggi where k.giorno > oggi.d - 30 group by libro) p),
    'clic_pagine', (select coalesce(jsonb_agg(jsonb_build_object('voce', pagina, 'n', n) order by n desc, pagina), '[]'::jsonb)
               from (select pagina, count(*) as n from k, oggi where k.giorno > oggi.d - 30 group by pagina order by n desc, pagina limit 10) p),
    'social', jsonb_build_object(
      'oggi', (select count(*) from s, oggi where s.giorno = oggi.d),
      'ieri', (select count(*) from s, oggi where s.giorno = oggi.d - 1),
      'sette_giorni', (select count(*) from s, oggi where s.giorno > oggi.d - 7),
      'trenta_giorni', (select count(*) from s, oggi where s.giorno > oggi.d - 30),
      'totale', (select count(*) from s)),
    'social_reti', (select coalesce(jsonb_agg(jsonb_build_object('voce', rete, 'n', n) order by n desc, rete), '[]'::jsonb)
               from (select rete, count(*) as n from s, oggi where s.giorno > oggi.d - 30 group by rete) p),
    'iscritti_avviso', (select count(*) from public.alvise_avvisi),
    'dispositivi', (select coalesce(jsonb_agg(jsonb_build_object('voce', dispositivo, 'n', n) order by n desc), '[]'::jsonb)
               from (select dispositivo, count(*) as n from trenta group by dispositivo) p)
  );
$$;
revoke execute on function public.alvise_statistiche() from public, anon, authenticated;
grant execute on function public.alvise_statistiche() to service_role;
