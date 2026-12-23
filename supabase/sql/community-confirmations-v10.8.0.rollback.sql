-- Rollback v10.8.0: disable confirmations but preserve table and submitted rows.
begin;
revoke all on function public.confirm_occurrence_active(uuid) from public,anon,authenticated;
revoke all on function public.occurrence_confirmation_counts(uuid[]) from public,anon,authenticated;
drop function if exists public.confirm_occurrence_active(uuid);
drop function if exists public.occurrence_confirmation_counts(uuid[]);
drop policy if exists occurrence_confirmations_read_own on public.occurrence_confirmations;
revoke all on public.occurrence_confirmations from public,anon,authenticated;
-- Keep the RLS-enabled table and rows for audit/re-activation; do not DROP TABLE.
commit;
