-- Keep the active pilot, its tickets, pagination, spending and prior catalog intact.
update radar_private.market_2027 m
set snapshot=jsonb_set(snapshot,'{reporters}',(
  select jsonb_agg(distinct h order by h) from jsonb_array_elements_text(
    m.snapshot->'reporters' || '["CristhianFanrr2","PSierraR","luissfabiani","gianfzelaya","urieliugt","lucas_rossafa"]'::jsonb
  ) as r(h)))
where season=2027 and jsonb_typeof(snapshot->'reporters')='array';

-- A private trail for editor-submitted references. There is no automated fetch.
create table radar_private.source_trail(
  id uuid primary key default gen_random_uuid(),
  club text not null,
  player text not null check(char_length(player) between 2 and 80),
  stage text not null check(stage in ('offered','interest','talks','agreement','change','denial','announcement')),
  occurred_on date not null,
  source_url text not null check(char_length(source_url) between 12 and 1000),
  post_id text check(post_id ~ '^[0-9]{1,19}$'),
  thread_url text check(char_length(thread_url)<=1000),
  created_at timestamptz not null default now(),
  archived boolean not null default false
);
create unique index source_trail_dedup on radar_private.source_trail
  (club,lower(player),coalesce(post_id,source_url)) where not archived;
alter table radar_private.source_trail enable row level security;
revoke all on radar_private.source_trail from public,anon,authenticated,service_role;

create function radar_private.trail(payload jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  doc jsonb; result text:='list'; link text; thread text; xid text; athlete text;
begin
  if auth.uid() is null or public.has_role(auth.uid(),'admin'::public.app_role) is not true then
    raise exception 'Admin required' using errcode='42501';
  end if;
  if payload->>'action'='save' then
    link:=btrim(payload->>'url');
    thread:=nullif(btrim(payload->>'thread'),'');
    athlete:=regexp_replace(btrim(payload->>'player'),'[[:space:]]+',' ','g');
    if not exists(select 1 from radar_private.market_2027 m,jsonb_array_elements(m.snapshot->'clubs') c
      where season=2027 and c->>'id'=payload->>'club')
      or link !~ '^https://[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/[^[:space:]\\]+$'
      or link ~* '^https://([a-z0-9-]+\.)*transfermarkt\.'
      or (thread is not null and thread !~ '^https://(www\.)?transfermarkt\.(pe|es|com|de)/[^[:space:]\\]*thread/[^[:space:]\\]+$')
      or (payload->>'day')::date > (now() at time zone 'America/Lima')::date
      then raise exception 'Invalid reference'; end if;
    if link ~* '^https://([a-z0-9-]+\.)*(twitter|x)\.com/' then
      xid:=(regexp_match(link,'^https://(?:(?:www|mobile)\.)?(?:x|twitter)\.com/(?:[a-z0-9_]{1,15}|i/web)/status/([0-9]{1,19})(?:[?#/]|$)','i'))[1];
      if xid is null then raise exception 'Invalid X reference'; end if;
      link:='https://x.com/i/status/'||xid;
    end if;
    insert into radar_private.source_trail(club,player,stage,occurred_on,source_url,post_id,thread_url)
      values(payload->>'club',athlete,payload->>'stage',(payload->>'day')::date,link,xid,thread)
      on conflict do nothing;
    result:=case when found then 'saved' else 'duplicate' end;
  elsif payload->>'action'='archive' then
    update radar_private.source_trail set archived=true where id=(payload->>'id')::uuid and not archived;
    result:='archived';
  elsif payload is not null then raise exception 'Invalid action'; end if;
  select coalesce(jsonb_agg(t order by t.occurred_on desc,t.created_at desc),'[]'::jsonb)
    into doc from (select s.*,q.id is not null as captured,q.analysis->>'handle' as handle
      from radar_private.source_trail s left join radar_private.queue q on q.id=s.post_id
      where not s.archived order by s.occurred_on desc,s.created_at desc limit 250) t;
  return jsonb_build_object('status',result,'entries',doc);
end $$;
revoke all on function radar_private.trail(jsonb) from public,anon,authenticated;
grant execute on function radar_private.trail(jsonb) to authenticated;
create function public.x_radar_trail(payload jsonb default null) returns jsonb
language sql security invoker set search_path='' as $$
  select radar_private.trail($1);
$$;
revoke all on function public.x_radar_trail(jsonb) from public,anon,authenticated;
grant execute on function public.x_radar_trail(jsonb) to authenticated;
