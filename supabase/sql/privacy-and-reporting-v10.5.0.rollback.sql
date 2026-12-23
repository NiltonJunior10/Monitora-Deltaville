-- Rollback for privacy-and-reporting-v10.5.0.sql.
-- Preserves all request/report rows. Re-enabling requires reapplying the migration.
begin;
revoke all on public.account_deletion_requests, public.occurrence_reports from public, anon, authenticated;
drop policy if exists account_deletion_requests_read_own_or_admin on public.account_deletion_requests;
drop policy if exists account_deletion_requests_insert_own on public.account_deletion_requests;
drop policy if exists account_deletion_requests_update_admin on public.account_deletion_requests;
drop policy if exists occurrence_reports_read_own_or_admin on public.occurrence_reports;
drop policy if exists occurrence_reports_insert_own on public.occurrence_reports;
drop policy if exists occurrence_reports_update_admin on public.occurrence_reports;
drop index if exists public.occurrence_reports_one_open_per_user;
-- Tables and their remaining indexes intentionally stay to avoid deleting submitted records.
commit;
