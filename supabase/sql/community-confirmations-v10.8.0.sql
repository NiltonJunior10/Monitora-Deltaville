-- Community confirmation for active occurrences (v10.8.0). Review before applying.
-- Client-facing access is controlled only by table grants and RLS.
begin;
create table if not exists public.occurrence_confirmations (
 id uuid primary key default gen_random_uuid(),
 occurrence_id uuid not null references public.occurrences(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 constraint occurrence_confirmations_once_per_resident unique (occurrence_id,user_id)
);
create index if not exists occurrence_confirmations_occurrence_idx
 on public.occurrence_confirmations(occurrence_id,created_at desc);
alter table public.occurrence_confirmations enable row level security;
drop policy if exists occurrence_confirmations_read_own on public.occurrence_confirmations;
drop policy if exists occurrence_confirmations_insert_own on public.occurrence_confirmations;
create policy occurrence_confirmations_read_own
 on public.occurrence_confirmations for select to authenticated
 using (user_id=(select auth.uid()));
create policy occurrence_confirmations_insert_own
 on public.occurrence_confirmations for insert to authenticated
 with check (
  user_id=(select auth.uid())
  and coalesce(((select auth.jwt())->>'is_anonymous')::boolean,false)=false
  and exists (
   select 1 from public.occurrences o
   where o.id=occurrence_id
    and o.status='active'
    and (o.expires_at is null or o.expires_at>now())
    and o.reporter_id<>(select auth.uid())
  )
 );
revoke all on public.occurrence_confirmations from public,anon,authenticated;
grant select,insert on public.occurrence_confirmations to authenticated;
commit;
