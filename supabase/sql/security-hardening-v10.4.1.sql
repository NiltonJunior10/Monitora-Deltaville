-- Security hardening P0.1
-- Prepared for review only. Do not apply to production without explicit approval.
-- RLS remains enabled. service_role privileges are intentionally preserved.

begin;

-- These tables are accessed only by trusted Edge Functions using service_role.
revoke all privileges on table public.app_runtime_config
  from public, anon, authenticated;

-- Legacy rate-limit storage is not accessed directly by browser clients.
revoke all privileges on table public.auth_login_rate_limits
  from public, anon, authenticated;

-- Photo metadata is available to authenticated residents under its RLS policies,
-- but anonymous clients do not need direct SQL privileges.
revoke all privileges on table public.occurrence_photos
  from anon;

commit;
