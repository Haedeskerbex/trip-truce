create table public.trips (
 id text primary key check (id ~ '^[a-f0-9]{32}$'),
 title text not null check (length(title) between 1 and 80),
 currency text not null check (currency in ('INR','USD','EUR','GBP')),
 options jsonb not null check (jsonb_typeof(options)='array'),
 expires_at timestamptz not null,
 created_at timestamptz not null default now()
);
create table public.ballots (
 trip_id text not null references public.trips(id) on delete cascade,
 token_hash text not null check (token_hash ~ '^[a-f0-9]{64}$'),
 budget integer not null check (budget between 0 and 10000000),
 choices jsonb not null check (jsonb_typeof(choices)='object'),
 created_at timestamptz not null default now(),
 primary key (trip_id,token_hash)
);
alter table public.trips enable row level security;
alter table public.ballots enable row level security;
revoke all on public.trips,public.ballots from anon,authenticated;
create policy deny_direct_trips on public.trips for all to anon, authenticated using(false) with check(false);
create policy deny_direct_ballots on public.ballots for all to anon, authenticated using(false) with check(false);
grant select,insert,update,delete on public.trips,public.ballots to service_role;
