create table public.tpv_workspace (
 owner_id uuid primary key default auth.uid() references auth.users(id) on delete cascade deferrable initially immediate,
 revision bigint not null default 1 check(revision > 0),
 payload jsonb not null check (jsonb_typeof(payload)='object' and payload ? 'tasks' and jsonb_typeof(payload->'tasks')='array' and octet_length(payload::text)<=2097152),
 updated_at timestamptz not null default now()
);
alter table public.tpv_workspace enable row level security;
revoke all on public.tpv_workspace from public, anon, authenticated;
grant select, insert(payload), update(payload) on public.tpv_workspace to authenticated;
create policy read_own on public.tpv_workspace for select to authenticated using ((select auth.uid())=owner_id);
create policy insert_own on public.tpv_workspace for insert to authenticated with check ((select auth.uid())=owner_id);
create policy update_own on public.tpv_workspace for update to authenticated using ((select auth.uid())=owner_id) with check ((select auth.uid())=owner_id);
create function public.tpv_bump_revision() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 new.revision := old.revision + 1;
 new.updated_at := clock_timestamp();
 return new;
end;
$$;
revoke execute on function public.tpv_bump_revision() from public, anon, authenticated;
create trigger tpv_revision before update on public.tpv_workspace for each row execute function public.tpv_bump_revision();
