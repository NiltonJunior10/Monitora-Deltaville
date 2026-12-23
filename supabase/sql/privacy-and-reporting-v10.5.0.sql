-- Monitora Deltaville v10.5: resident privacy and moderation workflows.
-- Review before applying. This file is NOT executed by the application.
-- No account or occurrence rows are deleted by this migration.

begin;

create table if not exists public.account_deletion_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  status text not null default 'pending' check (status in ('pending','in_review','approved','rejected','completed')),
  reason text not null default 'Solicitação do morador.',
  requested_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null,
  admin_notes text
);
create index if not exists account_deletion_requests_user_status_idx on public.account_deletion_requests(user_id,status,requested_at desc);
create unique index if not exists account_deletion_requests_one_open_per_user on public.account_deletion_requests(user_id) where user_id is not null and status in ('pending','in_review');

create table if not exists public.occurrence_reports (
  id uuid primary key default gen_random_uuid(),
  occurrence_id uuid references public.occurrences(id) on delete set null,
  reporter_id uuid references auth.users(id) on delete set null,
  reason text not null check (reason in ('incorrect','privacy','abuse','duplicate','other')),
  description text,
  status text not null default 'pending' check (status in ('pending','in_review','resolved','dismissed')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null,
  admin_notes text
);
create index if not exists occurrence_reports_status_created_idx on public.occurrence_reports(status,created_at desc);
create index if not exists occurrence_reports_reporter_created_idx on public.occurrence_reports(reporter_id,created_at desc);
create unique index if not exists occurrence_reports_one_open_per_user on public.occurrence_reports(occurrence_id,reporter_id) where occurrence_id is not null and reporter_id is not null and status in ('pending','in_review');

alter table public.account_deletion_requests enable row level security;
alter table public.occurrence_reports enable row level security;

create policy account_deletion_requests_read_own_or_admin on public.account_deletion_requests for select to authenticated using (user_id=(select auth.uid()) or (select public.is_app_admin()));
create policy account_deletion_requests_insert_own on public.account_deletion_requests for insert to authenticated with check (user_id=(select auth.uid()) and coalesce(((select auth.jwt())->>'is_anonymous')::boolean,false)=false);
create policy account_deletion_requests_update_admin on public.account_deletion_requests for update to authenticated using ((select public.is_app_admin())) with check ((select public.is_app_admin()));

create policy occurrence_reports_read_own_or_admin on public.occurrence_reports for select to authenticated using (reporter_id=(select auth.uid()) or (select public.is_app_admin()));
create policy occurrence_reports_insert_own on public.occurrence_reports for insert to authenticated with check (reporter_id=(select auth.uid()) and coalesce(((select auth.jwt())->>'is_anonymous')::boolean,false)=false);
create policy occurrence_reports_update_admin on public.occurrence_reports for update to authenticated using ((select public.is_app_admin())) with check ((select public.is_app_admin()));

revoke all on public.account_deletion_requests, public.occurrence_reports from public, anon;
grant select,insert,update on public.account_deletion_requests, public.occurrence_reports to authenticated;
commit;

-- Rollback instructions are in privacy-and-reporting-v10.5.0.rollback.sql.
