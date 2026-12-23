create table if not exists public.dashboard_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  layout jsonb not null default '{"version":1,"order":["climate","river","status","weather","recent","map","community"],"hidden":[]}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint dashboard_preferences_layout_object check (jsonb_typeof(layout) = 'object')
);

alter table public.dashboard_preferences enable row level security;
revoke all on public.dashboard_preferences from public, anon;
grant select, insert, update, delete on public.dashboard_preferences to authenticated;

drop policy if exists dashboard_preferences_select_own on public.dashboard_preferences;
create policy dashboard_preferences_select_own on public.dashboard_preferences
for select to authenticated using (
  user_id = (select auth.uid())
  and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
);

drop policy if exists dashboard_preferences_insert_own on public.dashboard_preferences;
create policy dashboard_preferences_insert_own on public.dashboard_preferences
for insert to authenticated with check (
  user_id = (select auth.uid())
  and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
);

drop policy if exists dashboard_preferences_update_own on public.dashboard_preferences;
create policy dashboard_preferences_update_own on public.dashboard_preferences
for update to authenticated using (
  user_id = (select auth.uid())
  and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
) with check (
  user_id = (select auth.uid())
  and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
);
