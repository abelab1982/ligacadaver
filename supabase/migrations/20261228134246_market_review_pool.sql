-- Keep simulation independent of the 100-row admin inbox. Same admin role check.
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
    'pool',coalesce((select jsonb_agg(jsonb_build_object('id',id,'posted_at',posted_at,'state',state,'club',club,'player',player,
      'analysis',analysis-'hint'-'suggested') order by posted_at)
      from radar_private.queue where state in ('pending','accepted') and analysis->>'kind' in
        ('arrival','departure','denial','forecast','negotiation')),'[]'::jsonb),
    'pending',(select count(*) from radar_private.queue where state='pending'),
    'items',coalesce((select jsonb_agg(x) from (select id,posted_at,state,club,player,analysis
        from radar_private.queue where state in ('pending','accepted')
        order by (state='pending') desc, posted_at desc limit 100) x),'[]'::jsonb));
end $$;

