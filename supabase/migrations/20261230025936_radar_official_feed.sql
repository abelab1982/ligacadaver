-- The private inbox, AI suggestions and author cache remain inaccessible.
update radar_private.market_2027 m
set snapshot=jsonb_set(jsonb_set(snapshot,'{reporters}',(
  select jsonb_agg(distinct h order by h) from jsonb_array_elements_text(
    m.snapshot->'reporters' || '["Aaron_virhuez","JulianCaperaB","ferchohurtado22","FrancoLostaunau"]'::jsonb
  ) h)), '{roster}', (
    select jsonb_agg(distinct player order by player) from jsonb_array_elements_text(
      m.snapshot->'roster' || '["Jairo Concha"]'::jsonb
    ) player))
where season=2027 and jsonb_typeof(snapshot->'roster')='array' and jsonb_typeof(snapshot->'reporters')='array';

-- Independently checked against the club announcements. Do not reclassify
-- other held posts or override decisions made in the admin panel.
update radar_private.queue q set state='accepted', reviewed_at=now(),
  club=v.team, player=v.athlete,
  analysis=q.analysis || jsonb_build_object('player',v.athlete,'kind',v.movement,'publish',true,'reason','anuncio_revisado')
from (values
  ('2137921202526081465','mel','Jean Pierre Archimbaud','arrival','MelgarOficial'),
  ('2138033387189195118','ali','Josué Estrada','departure','ClubALoficial')
) v(post,team,athlete,movement,author)
where q.id=v.post and q.state='pending' and q.analysis->>'handle'=v.author and q.analysis->>'club'=v.team;

create schema liga_feed;
revoke all on schema liga_feed from public;
grant usage on schema liga_feed to anon, authenticated;
create function liga_feed.signals_2027() returns jsonb
language sql stable security definer set search_path='' as $$
  with valid as (
    select q.id, q.posted_at, q.analysis->>'handle' as handle, q.analysis->>'club' as club,
      q.analysis->>'player' as player, q.analysis->>'kind' as kind
    from radar_private.queue q
      join radar_private.market_2027 m on m.season=2027 and (m.snapshot->'roster') ? (q.analysis->>'player')
    where q.state in ('pending','accepted') and q.analysis->'publish'='true'::jsonb
      and (q.state='pending' or (q.player=q.analysis->>'player' and q.club=q.analysis->>'club'))
      and q.posted_at between '2026-12-01 00:00-05' and least(now(), '2027-12-31 23:59:59-05'::timestamptz)
      and q.id ~ '^[0-9]{1,19}$' and q.analysis->>'player' like '% %'
      and not (q.analysis ?| array['hint','origins','thread'])
      and ('{"uni":"Universitario","ali":"ClubALoficial","mel":"MelgarOficial","cri":"ClubSCristal","cie":"Club_Cienciano","sba":"sportboys","gar":"CD_Garcilaso","cus":"CuscoFC_2009","adt":"ADTarma1929","gra":"Grau_Oficial","aas":"alianzasullana_","usm":"Club_USMP","man":"camannucci","shu":"clubshuancayo","com":"cu_cutervo"}'::jsonb ->> (q.analysis->>'club')) = q.analysis->>'handle'
      and ((q.analysis->>'kind'='arrival' and q.analysis->>'reason' in ('alta_explicita','anuncio_revisado'))
        or (q.analysis->>'kind'='departure' and q.analysis->>'reason' in ('salida_explicita','despedida_oficial','anuncio_revisado')))
  ), eligible as (
    select distinct on (v.player,v.club,v.kind) v.* from valid v
    where not exists (select from valid x where x.player=v.player and
      ((x.club<>v.club and x.kind='arrival' and v.kind='arrival') or (x.club=v.club and x.kind<>v.kind)))
    order by v.player,v.club,v.kind,v.posted_at,v.id
  )
  select coalesce(jsonb_agg(jsonb_build_object('id',id,'date',posted_at,'handle',handle,
    'club',club,'player',player,'kind',kind) order by posted_at,id),'[]'::jsonb) from eligible;
$$;
revoke all on function liga_feed.signals_2027() from public;
grant execute on function liga_feed.signals_2027() to anon, authenticated;

create function public.liga_market_signals() returns jsonb
language sql stable security invoker set search_path='' as $$
  select liga_feed.signals_2027();
$$;
revoke all on function public.liga_market_signals() from public;
grant execute on function public.liga_market_signals() to anon, authenticated;
