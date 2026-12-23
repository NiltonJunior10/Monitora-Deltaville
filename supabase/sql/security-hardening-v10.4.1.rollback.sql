-- Rollback for security-hardening-v10.4.1.sql.
-- Restores the audited pre-migration table grants for anon/authenticated.
-- RLS policies remain enabled and unchanged. No rows are deleted or modified.
begin;
grant all on table public.app_runtime_config, public.auth_login_rate_limits, public.occurrence_photos to anon, authenticated;
commit;
