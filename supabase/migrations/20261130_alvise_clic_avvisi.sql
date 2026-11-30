-- Clic anonimi verso Amazon e iscrizioni all'avviso del quarto volume.

-- 1. Clic su «Acquista su Amazon»: quale libro, da quale pagina, con che dispositivo. Nient'altro.
create table if not exists public.alvise_clic (
  id bigint generated always as identity primary key,
  quando timestamptz not null default now(),
  pagina text not null check (char_length(pagina) between 1 and 200),
  libro smallint not null check (libro between 1 and 3),
  dispositivo text not null check (dispositivo in ('telefono', 'tablet', 'computer'))
);
create index if not exists alvise_clic_quando_idx on public.alvise_clic (quando);
alter table public.alvise_clic enable row level security;
revoke all on public.alvise_clic from anon, authenticated;

-- 2. Avviso del quarto volume: solo l'indirizzo di posta e il momento del consenso.
--    Gli indirizzi si usano una sola volta, per l'annuncio, e poi si cancellano.
create table if not exists public.alvise_avvisi (
  id bigint generated always as identity primary key,
  quando timestamptz not null default now(),
  email text not null unique check (char_length(email) between 6 and 254 and email = lower(email)),
  consenso text not null
);
alter table public.alvise_avvisi enable row level security;
revoke all on public.alvise_avvisi from anon, authenticated;
