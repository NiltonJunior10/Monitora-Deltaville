-- Monitora Deltaville v7.1.0 — Agenda comunitária
create table if not exists public.community_events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 3 and 120),
  description text not null check (char_length(btrim(description)) between 10 and 1600),
  category text not null check (category in ('market','music','culture','sports','community','other')),
  venue text not null check (char_length(btrim(venue)) between 2 and 160),
  starts_at timestamptz not null,
  ends_at timestamptz,
  organizer text check (organizer is null or char_length(btrim(organizer)) <= 120),
  contact_url text check (contact_url is null or contact_url ~ '^https://'),
  cover_url text check (cover_url is null or cover_url ~ '^https://'),
  status text not null default 'draft' check (status in ('draft','published','cancelled','completed')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint community_events_end_after_start check (ends_at is null or ends_at > starts_at)
);

create index if not exists community_events_published_start_idx
  on public.community_events (starts_at asc) where status = 'published';
create index if not exists community_events_category_start_idx
  on public.community_events (category, starts_at asc) where status = 'published';
create index if not exists community_events_created_by_idx
  on public.community_events (created_by);

alter table public.community_events enable row level security;
revoke all on public.community_events from public, anon;
grant select, insert, update, delete on public.community_events to authenticated;

drop policy if exists community_events_admin_all on public.community_events;
drop policy if exists community_events_read_published on public.community_events;
drop policy if exists community_events_read_published_or_admin on public.community_events;
drop policy if exists community_events_admin_insert on public.community_events;
drop policy if exists community_events_admin_update on public.community_events;
drop policy if exists community_events_admin_delete on public.community_events;

create policy community_events_read_published_or_admin
  on public.community_events for select to authenticated
  using (
    coalesce(((select auth.jwt())->>'is_anonymous')::boolean, false) = false
    and (
      (
        status = 'published'
        and exists (select 1 from public.profiles p where p.user_id = (select auth.uid()))
      )
      or (select public.is_app_admin())
    )
  );

create policy community_events_admin_insert
  on public.community_events for insert to authenticated
  with check (
    coalesce(((select auth.jwt())->>'is_anonymous')::boolean, false) = false
    and (select public.is_app_admin())
  );

create policy community_events_admin_update
  on public.community_events for update to authenticated
  using (
    coalesce(((select auth.jwt())->>'is_anonymous')::boolean, false) = false
    and (select public.is_app_admin())
  )
  with check (
    coalesce(((select auth.jwt())->>'is_anonymous')::boolean, false) = false
    and (select public.is_app_admin())
  );

create policy community_events_admin_delete
  on public.community_events for delete to authenticated
  using (
    coalesce(((select auth.jwt())->>'is_anonymous')::boolean, false) = false
    and (select public.is_app_admin())
  );

create or replace function public.set_community_event_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists community_events_updated_at on public.community_events;
create trigger community_events_updated_at
before update on public.community_events
for each row execute function public.set_community_event_updated_at();

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'community_events'
  ) then
    execute 'alter publication supabase_realtime add table public.community_events';
  end if;
end;
$$;

comment on table public.community_events is 'Agenda comunitária do Deltaville. Publicação e moderação exclusivas de administradores.';
comment on column public.community_events.status is 'draft: rascunho; published: visível aos moradores; cancelled: cancelado; completed: encerrado.';
