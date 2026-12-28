-- Private pilot only. There is no publishing path or anonymous access here.
create table radar_private.market_2027(
 season int primary key check(season=2027),
 snapshot jsonb not null check(jsonb_array_length(snapshot->'clubs')=18)
);
alter table radar_private.market_2027 enable row level security;
revoke all on radar_private.market_2027 from public,anon,authenticated,service_role;
grant select on radar_private.market_2027 to service_role;

alter table radar_private.queue add column analysis jsonb;
grant update(analysis) on radar_private.queue to service_role;
create table radar_private.automation (
 singleton boolean primary key default true check(singleton),
 authors jsonb not null default '{}',
 user_reads int not null default 0 check(user_reads>=0),
 started timestamptz not null default now(),
 ai_ready boolean not null default false,
 month_key text, slots int not null default 0 check(slots between 0 and 600),
 batch int not null default 0, runs int not null default 0,
 warnings jsonb not null default '[]'
);
insert into radar_private.automation(singleton) values(true);
alter table radar_private.automation enable row level security;
revoke all on radar_private.automation from public,anon,authenticated;
grant select,update on radar_private.automation to service_role;

create or replace function public.x_radar_claim(ticket uuid,configured boolean) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare s radar_private.pilot; amount int; a radar_private.automation; snapshot_data jsonb;
  m text:=to_char(now() at time zone 'America/Lima','YYYY-MM'); backfill jsonb; slots_left int;
begin
  select * into s from radar_private.pilot where singleton for update;
  if $1 is null or s.ticket is distinct from $1 or s.claimed or not s.enabled
    or s.sent_at < now()-interval '2 minutes' or s.spent>3990 then return null; end if;
  if $2 is not true then
    update radar_private.pilot set enabled=false,ticket=null,problem='missing_token' where singleton;
    return null;
  end if;
  select snapshot into snapshot_data from radar_private.market_2027 where season=2027;
  select * into a from radar_private.automation where singleton for update;
  slots_left:=least(6,600-case when a.month_key=m then a.slots else 0 end);
  update radar_private.automation set month_key=m,slots=(case when month_key=m then slots else 0 end)+slots_left,
    batch=slots_left where singleton;
  amount:=least(60,4000-s.spent);
  update radar_private.pilot set spent=spent+amount,reserved=amount,claimed=true where singleton;
  if a.runs=0 then
    select jsonb_agg(id) into backfill from (select id from radar_private.queue where state='pending'
      and analysis is null order by posted_at desc limit 20) q;
  end if;
  return jsonb_build_object('reserved',amount,'cursors',s.cursors,'now',now(),'authors',a.authors,
    'roster',snapshot_data->'roster','reporters',snapshot_data->'reporters','aiSlots',slots_left,
    'recheck',backfill);
end $$;

create or replace function public.x_radar_finish(ticket uuid,result jsonb,failure text) returns boolean
language plpgsql security invoker set search_path='' as $$
declare s radar_private.pilot; actual int; units int; profiles int; used int;
begin
  select * into s from radar_private.pilot where singleton for update;
  if $1 is null or s.ticket is distinct from $1 or not s.claimed then return false; end if;
  if failure is not null then
    update radar_private.pilot set enabled=false,problem=left(failure,50),ticket=null,claimed=false,reserved=0 where singleton;
    return true;
  end if;
  actual:=(result->>'reads')::int; profiles:=coalesce((result->>'userReads')::int,0);
  used:=coalesce((result->>'calls')::int,0); units:=actual+2*profiles;
  if actual is null or actual<0 or profiles<0 or units>s.reserved or used not between 0 and (select batch from radar_private.automation)
    or jsonb_array_length(result->'candidates') is distinct from actual
    or jsonb_typeof(result->'cursors') is distinct from 'object' then raise exception 'Invalid batch'; end if;
  insert into radar_private.queue as q(id,posted_at,analysis)
    select distinct on(x.id) x.id,x.posted_at,x.analysis
    from jsonb_to_recordset(result->'candidates') as x(id text,posted_at timestamptz,analysis jsonb)
    on conflict(id) do update set analysis=excluded.analysis where q.state='pending' and q.analysis is null;
  update radar_private.queue set analysis='{"kind":"hold","reason":"no_disponible"}'
    where id in (select jsonb_array_elements_text(result->'checked')) and analysis is null and state='pending';
  update radar_private.automation set authors=authors||coalesce(result->'authors','{}'::jsonb),
    user_reads=user_reads+profiles,slots=slots-batch+used,batch=0,
    ai_ready=coalesce((result->>'aiReady')::boolean,false),runs=runs+1,
    warnings=coalesce(result->'warn','[]'::jsonb) where singleton;
  update radar_private.pilot set spent=s.spent-s.reserved+units,reads=s.reads+actual,
    enabled=s.enabled and s.spent-s.reserved+units<=3990,reserved=0,cursors=result->'cursors',
    ticket=null,claimed=false,last_ok=now(),problem=null where singleton;

  return true;
end $$;
revoke all on function public.x_radar_claim(uuid,boolean), public.x_radar_finish(uuid,jsonb,text) from public,anon,authenticated;
grant execute on function public.x_radar_claim(uuid,boolean), public.x_radar_finish(uuid,jsonb,text) to service_role;

create or replace function radar_private.manage(action text, post_id text, team text, label text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare s radar_private.pilot;
begin
  if auth.uid() is null or public.has_role(auth.uid(),'admin'::public.app_role) is not true then
    raise exception 'Admin required' using errcode='42501';
  end if;
  if action='start' then
    update radar_private.pilot set enabled=true,problem=null
      where endpoint is not null and spent<=3990 and ticket is null;
    if not found then raise exception 'Cannot start pilot'; end if;
  elsif action='pause' then
    update radar_private.pilot set enabled=false, ticket=case when claimed then ticket else null end where singleton;
  elsif action='reset_window' then
    update radar_private.pilot set cursors='{}',problem=null where not enabled and ticket is null;
  elsif action in ('accept','discard') then
    if action='accept' and (team is null or not exists(select from radar_private.market_2027 m, jsonb_array_elements(m.snapshot->'clubs') c where c->>'id'=team)
         or length(trim(coalesce(label,''))) not between 2 and 80) then raise exception 'Invalid selection'; end if;
    update radar_private.queue set state=case when action='accept' then 'accepted' else 'discarded' end,
      club=case when action='accept' then team end, player=case when action='accept' then trim(label) end,
      reviewed_at=now() where id=post_id and (state='pending' or (state='accepted' and action='discard'));
    if not found then raise exception 'Entry already reviewed'; end if;
  
  elsif action is distinct from 'status' then raise exception 'Invalid action';
  end if;
  select * into s from radar_private.pilot;
  return jsonb_build_object('enabled',s.enabled,'spent',s.spent,'reads',s.reads,'reserved',s.reserved,
    'last_ok',s.last_ok,'problem',s.problem,'configured',s.endpoint is not null,
    'automation',(select jsonb_build_object('runs',runs,'ai_ready',ai_ready,
        'slots',slots,'user_reads',user_reads,'warnings',warnings,'started',started,
        'analyzed',(select count(*) from radar_private.queue where analysis is not null),
        'held',(select count(*) from radar_private.queue where analysis->>'kind'='hold'))
      from radar_private.automation where singleton),
    'pending',(select count(*) from radar_private.queue where state='pending'),
    'items',coalesce((select jsonb_agg(x) from (select id,posted_at,state,club,player,analysis
        from radar_private.queue where state in ('pending','accepted')
        order by (state='pending') desc, (analysis->>'kind' is distinct from 'hold') desc,posted_at desc limit 100) x),'[]'::jsonb));
end $$;

