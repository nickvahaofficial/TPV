begin;
set constraints all deferred;
select set_config('request.jwt.claim.sub', gen_random_uuid()::text, true);
set local role authenticated;
insert into public.tpv_workspace(payload) values ('{"tasks":[]}');
update public.tpv_workspace set payload='{"tasks":[1]}' where revision=1;
do $$begin
 if (select count(*) from public.tpv_workspace where revision=2 and payload='{"tasks":[1]}')<>1 then raise exception 'own write failed'; end if;
 update public.tpv_workspace set payload='{"tasks":[]}' where revision=1;
 if found then raise exception 'stale update'; end if;
end$$;
select set_config('request.jwt.claim.sub', gen_random_uuid()::text, true);
do $$begin
 if exists(select from public.tpv_workspace) then raise exception 'cross-account read'; end if;
 update public.tpv_workspace set payload='{"tasks":[]}';
 if found then raise exception 'cross-account write'; end if;
end$$;
select not has_table_privilege('anon','public.tpv_workspace','SELECT') as anonymous_read_denied,
not has_column_privilege('authenticated','public.tpv_workspace','owner_id','UPDATE') as owner_change_denied,
not has_table_privilege('authenticated','public.tpv_workspace','DELETE') as delete_denied;
rollback;
