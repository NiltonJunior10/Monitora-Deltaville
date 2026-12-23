-- Community confirmation for active occurrences (v10.8.0). Review before applying.
begin;
create table if not exists public.occurrence_confirmations (
 id uuid primary key default gen_random_uuid(),
 occurrence_id uuid not null references public.occurrences(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 constraint occurrence_confirmations_once_per_resident unique (occurrence_id,user_id)
);
create index if not exists occurrence_confirmations_occurrence_idx on public.occurrence_confirmations(occurrence_id,created_at desc);
alter table public.occurrence_confirmations enable row level security;
drop policy if exists occurrence_confirmations_read_own on public.occurrence_confirmations;
create policy occurrence_confirmations_read_own on public.occurrence_confirmations for select to authenticated using (user_id=(select auth.uid()));
revoke all on public.occurrence_confirmations from public,anon,authenticated;
grant select on public.occurrence_confirmations to authenticated;
create or replace function public.confirm_occurrence_active(p_occurrence_id uuid)
returns boolean language plpgsql security definer set search_path=''
as $$
declare v_user_id uuid:=auth.uid(); v_inserted boolean:=false;
begin
 if v_user_id is null then raise exception 'AUTHENTICATION_REQUIRED' using errcode='28000'; end if;
 insert into public.occurrence_confirmations(occurrence_id,user_id)
 select o.id,v_user_id from public.occurrences o
 where o.id=p_occurrence_id and o.status='active'
 and (o.expires_at is null or o.expires_at>now()) and o.reporter_id<>v_user_id
 on conflict (occurrence_id,user_id) do nothing returning true into v_inserted;
 return coalesce(v_inserted,false);
end; $$;
create or replace function public.occurrence_confirmation_counts(p_occurrence_ids uuid[])
returns table(occurrence_id uuid,confirmation_count bigint)
language plpgsql security definer set search_path=''
as $$
begin
 if auth.uid() is null then raise exception 'AUTHENTICATION_REQUIRED' using errcode='28000'; end if;
 if coalesce(array_length(p_occurrence_ids,1),0)>200 then raise exception 'TOO_MANY_OCCURRENCES' using errcode='22023'; end if;
 return query select c.occurrence_id,count(*)::bigint from public.occurrence_confirmations c
 where c.occurrence_id=any(coalesce(p_occurrence_ids,'{}'::uuid[])) group by c.occurrence_id;
end; $$;
revoke all on function public.confirm_occurrence_active(uuid) from public,anon;
revoke all on function public.occurrence_confirmation_counts(uuid[]) from public,anon;
grant execute on function public.confirm_occurrence_active(uuid) to authenticated;
grant execute on function public.occurrence_confirmation_counts(uuid[]) to authenticated;
commit;
