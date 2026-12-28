-- Single prepaid pilot. No monthly reset or automatic purchase.
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;
create schema radar_private;
revoke all on schema radar_private from public, anon, authenticated;
grant usage on schema radar_private to service_role, authenticated;

create table radar_private.pilot (
  singleton boolean primary key default true check (singleton),
  enabled boolean not null default false,
  endpoint text,
  ticket uuid, sent_at timestamptz, claimed boolean not null default false,
  reserved integer not null default 0 check (reserved between 0 and 60),
  spent integer not null default 0 check (spent between 0 and 4000),
  reads integer not null default 0 check (reads between 0 and spent),
  cursors jsonb not null default '{}', last_ok timestamptz, problem text
);
insert into radar_private.pilot(singleton) values(true);
create table radar_private.queue (
  id text primary key check(id ~ '^[0-9]{1,19}$'),
  posted_at timestamptz not null,
  state text not null default 'pending' check(state in ('pending','accepted','discarded')),
  club text, player text, reviewed_at timestamptz
);
create index x_radar_review on radar_private.queue(state,posted_at desc);
alter table radar_private.pilot enable row level security;
alter table radar_private.queue enable row level security;
revoke all on all tables in schema radar_private from public, anon, authenticated;
grant select,update on radar_private.pilot to service_role;
grant select,insert on radar_private.queue to service_role;

-- The cron job runs as its owner. Only a short-lived, single-use ticket goes
-- through pg_net. Neither the service key nor the X token enters the database.
create function radar_private.tick() returns void
language plpgsql set search_path='' as $$
declare s radar_private.pilot; nonce uuid := gen_random_uuid();
begin
  select * into s from radar_private.pilot for update;
  if s.ticket is not null then
    if s.sent_at < now() - interval '3 minutes' then
      update radar_private.pilot set enabled=false, problem='timeout', ticket=null, reserved=0, claimed=false;
    end if;
    return;
  end if;
  if not s.enabled or s.endpoint is null or s.spent > 3990 or s.sent_at > now()-interval '14 minutes' then return; end if;
  update radar_private.pilot set ticket=nonce, sent_at=now(), claimed=false;
  perform net.http_post(url:=s.endpoint,
    headers:=jsonb_build_object('Content-Type','application/json','x-radar-ticket',nonce::text),
    body:='{}'::jsonb, timeout_milliseconds:=55000);
end $$;
revoke all on function radar_private.tick() from public,anon,authenticated;

-- Row lock and reservation commit before the worker contacts X.
create function public.x_radar_claim(ticket uuid, configured boolean) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare s radar_private.pilot; amount integer;
begin
  select * into s from radar_private.pilot for update;
  if $1 is null or s.ticket is distinct from $1 or s.claimed or not s.enabled
     or s.sent_at < now()-interval '2 minutes' or s.spent > 3990 then return null; end if;
  if $2 is not true then
    update radar_private.pilot set enabled=false, ticket=null, problem='missing_token';
    return null;
  end if;
  amount:=least(60,4000-s.spent);
  update radar_private.pilot set spent=spent+amount,reserved=amount,claimed=true;
  return jsonb_build_object('reserved',amount,'cursors',s.cursors,'now',now());
end $$;
revoke all on function public.x_radar_claim(uuid,boolean) from public,anon,authenticated;
grant execute on function public.x_radar_claim(uuid,boolean) to service_role;

create function public.x_radar_finish(ticket uuid, result jsonb, failure text) returns boolean
language plpgsql security invoker set search_path='' as $$
declare s radar_private.pilot; actual integer;
begin
  select * into s from radar_private.pilot for update;
  if $1 is null or s.ticket is distinct from $1 or not s.claimed then return false; end if;
  if failure is not null then
    -- Keep the entire charge on ambiguous failures, even when X timed out.
    update radar_private.pilot set enabled=false,problem=left(failure,50),ticket=null,claimed=false,reserved=0;
    return true;
  end if;
  actual:=(result->>'reads')::int;
  if actual is null or actual not between 0 and s.reserved
    or jsonb_array_length(result->'candidates') is distinct from actual
    or jsonb_typeof(result->'cursors') is distinct from 'object' then
    raise exception 'Invalid worker batch';
  end if;
  insert into radar_private.queue(id,posted_at)
    select x.id,x.posted_at from jsonb_to_recordset(result->'candidates') as x(id text,posted_at timestamptz)
    on conflict(id) do nothing;
  update radar_private.pilot set spent=s.spent-s.reserved+actual,reads=s.reads+actual,
    enabled=s.enabled and s.spent-s.reserved+actual<=3990, reserved=0,
    cursors=result->'cursors', ticket=null,claimed=false,last_ok=now(),problem=null;
  return true;
end $$;
revoke all on function public.x_radar_finish(uuid,jsonb,text) from public,anon,authenticated;
grant execute on function public.x_radar_finish(uuid,jsonb,text) to service_role;

-- Keep access to operational data behind the site's existing admin role.
create function radar_private.manage(action text, post_id text, team text, label text) returns jsonb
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
    update radar_private.pilot set enabled=false, ticket=case when claimed then ticket else null end;
  elsif action='reset_window' then
    update radar_private.pilot set cursors='{}',problem=null where not enabled and ticket is null;
  elsif action in ('accept','discard') then
    if action='accept' and (team is null or team not in ('ali','uni','mel','cri','cie','sba')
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
    'pending',(select count(*) from radar_private.queue where state='pending'),
    'items',coalesce((select jsonb_agg(x) from (select id,posted_at,state,club,player
        from radar_private.queue where state in ('pending','accepted')
        order by (state='pending') desc,posted_at desc limit 100) x),'[]'::jsonb));
end $$;
revoke all on function radar_private.manage(text,text,text,text) from public,anon,authenticated;
grant execute on function radar_private.manage(text,text,text,text) to authenticated;
create function public.x_radar_admin(action text, post_id text default null, team text default null, label text default null)
returns jsonb language sql security invoker set search_path='' as $$
  select radar_private.manage($1,$2,$3,$4);
$$;
revoke all on function public.x_radar_admin(text,text,text,text) from public,anon,authenticated;
grant execute on function public.x_radar_admin(text,text,text,text) to authenticated;
select cron.schedule('liga1calc-x-pilot','*/15 * * * *','select radar_private.tick()');
