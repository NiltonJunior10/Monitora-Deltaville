-- Rollback v10.8.0: disable new confirmations but preserve submitted records.
begin;
drop policy if exists occurrence_confirmations_insert_own on public.occurrence_confirmations;
drop policy if exists occurrence_confirmations_read_own on public.occurrence_confirmations;
revoke all on public.occurrence_confirmations from public,anon,authenticated;
-- Keep the RLS-enabled table, unique constraint, index and rows for audit/re-activation.
-- Do not DROP TABLE: existing confirmations are retained.
commit;
