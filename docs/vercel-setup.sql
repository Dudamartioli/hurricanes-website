-- Additive setup. Does not modify the production row ('site') or its media.
begin;
insert into public.hurricanes_site_state(id,state,updated_at)
select 'site-vercel-test',state,now() from public.hurricanes_site_state where id='site'
on conflict(id) do nothing;
create table if not exists public.hurricanes_vercel_sessions (
 scope text not null, token text not null, expires_at timestamptz not null,
 primary key(scope,token)
);
create table if not exists public.hurricanes_vercel_attempts (
 scope text not null, address text not null, window_start timestamptz not null, count integer not null,
 primary key(scope,address)
);
alter table public.hurricanes_vercel_sessions enable row level security;
alter table public.hurricanes_vercel_attempts enable row level security;
revoke all on public.hurricanes_vercel_sessions,public.hurricanes_vercel_attempts from public,anon,authenticated;
grant select,insert,update,delete on public.hurricanes_vercel_sessions,public.hurricanes_vercel_attempts to service_role;
create or replace function public.hurricanes_take_login_attempt(p_scope text,p_address text)
returns boolean language plpgsql security invoker set search_path='' as $$
declare n integer; g integer; t timestamptz := clock_timestamp();
begin
 -- Global limit is shared across all instances, plus a per-address limit.
 delete from public.hurricanes_vercel_attempts where window_start < t - interval '1 day';
 insert into public.hurricanes_vercel_attempts as a(scope,address,window_start,count) values(p_scope,'global',t,1)
 on conflict(scope,address) do update set count=case when a.window_start<t-interval '15 minutes' then 1 else least(a.count+1,41) end,
 window_start=case when a.window_start<t-interval '15 minutes' then t else a.window_start end returning count into g;
 if g>40 then return false; end if;
 insert into public.hurricanes_vercel_attempts as a(scope,address,window_start,count) values(p_scope,p_address,t,1)
 on conflict(scope,address) do update set count=case when a.window_start<t-interval '15 minutes' then 1 else least(a.count+1,9) end,
 window_start=case when a.window_start<t-interval '15 minutes' then t else a.window_start end returning count into n;
 return n<=8;
end; $$;
create or replace function public.hurricanes_create_session(p_scope text,p_token text,p_old text,p_seconds integer)
returns boolean language plpgsql security invoker set search_path='' as $$
begin
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_scope,0));
 delete from public.hurricanes_vercel_sessions where scope=p_scope and (expires_at<=now() or token=p_old);
 delete from public.hurricanes_vercel_sessions where scope=p_scope and token in
 (select token from public.hurricanes_vercel_sessions where scope=p_scope order by expires_at desc,token offset 31);
 insert into public.hurricanes_vercel_sessions(scope,token,expires_at) values(p_scope,p_token,now()+pg_catalog.make_interval(secs=>least(greatest(p_seconds,1),28800)));
 return true;
end; $$;
create or replace function public.hurricanes_check_session(p_scope text,p_token text)
returns boolean language sql stable security invoker set search_path='' as $$
 select exists(select 1 from public.hurricanes_vercel_sessions where scope=p_scope and token=p_token and expires_at>now());
$$;
create or replace function public.hurricanes_revoke_session(p_scope text,p_token text)
returns boolean language plpgsql security invoker set search_path='' as $$
begin delete from public.hurricanes_vercel_sessions where scope=p_scope and token=p_token;return true;end; $$;
revoke all on function public.hurricanes_take_login_attempt(text,text),public.hurricanes_create_session(text,text,text,integer),public.hurricanes_check_session(text,text),public.hurricanes_revoke_session(text,text) from public,anon,authenticated;
grant execute on function public.hurricanes_take_login_attempt(text,text),public.hurricanes_create_session(text,text,text,integer),public.hurricanes_check_session(text,text),public.hurricanes_revoke_session(text,text) to service_role;
commit;
