-- Only bounded, daily counters. No event log, client identifier, free text or full URL.
create schema if not exists audience_private;
revoke all on schema audience_private from public, anon, authenticated;
grant usage on schema audience_private to anon, authenticated;
create table audience_private.totals(
  day date not null, metric text not null, segment text not null, n integer not null,
  primary key(day,metric,segment)
);
alter table audience_private.totals enable row level security;
revoke all on table audience_private.totals from public, anon, authenticated;

create function audience_private.count_event(metric_name text, bucket text)
returns void language plpgsql security definer set search_path='' as $$
declare
  headers jsonb := current_setting('request.headers', true)::jsonb;
  today date := (now() at time zone 'America/Lima')::date;
begin
  if headers->>'origin' is distinct from 'https://www.liga1calc.pe'
    or coalesce(headers->>'user-agent','') ~* '(bot|spider|crawler|preview|headless|lighthouse)'
    or headers->>'sec-gpc' = '1' then return; end if;
  if metric_name is null or bucket is null or length(bucket)>20 or length(metric_name)>24 then return; end if;
  if metric_name in ('entry','engaged') then
    if bucket not in ('google','search','whatsapp','x','facebook','instagram','tiktok','shared','direct','other','paid','internal') then return; end if;
  elsif metric_name='view' then
    if bucket not in ('market','club','radar','sources','ranking','archive','board','scorers','blog') then return; end if;
  elsif metric_name='tab' then
    if bucket not in ('altas','bajas','voceados') then return; end if;
  elsif metric_name in ('club_view','save_club','share_whatsapp','share_copy','share_native','share_entry') then
    if bucket not in ('ali','uni','mel','gar','cri','shu','cus','cie','aas','cha','sba','jpi','com','gra','moq','adt','man','usm','market','radar','ranking','sources') then return; end if;
  elsif metric_name in ('search_match','search_empty','source_open','post_open','announced') then
    if bucket <> 'all' then return; end if;
  else return;
  end if;
  insert into audience_private.totals as t(day,metric,segment,n)
    values(today,metric_name,bucket,1)
    on conflict(day,metric,segment) do update set n=t.n+1 where t.n<1000000;
end $$;
revoke all on function audience_private.count_event(text,text) from public,anon,authenticated;
grant execute on function audience_private.count_event(text,text) to anon;
create function public.liga_count_event(metric_name text, bucket text)
returns void language sql volatile security invoker set search_path='' as $$
  select audience_private.count_event(metric_name,bucket);
$$;
revoke all on function public.liga_count_event(text,text) from public,anon,authenticated;
grant execute on function public.liga_count_event(text,text) to anon;

create function audience_private.read_totals() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare today date := (now() at time zone 'America/Lima')::date;
begin
  if auth.uid() is null or public.has_role(auth.uid(),'admin'::public.app_role) is not true then
    raise exception 'Admin required' using errcode='42501';
  end if;
  return jsonb_build_object('today',today,'rows',coalesce((
    select jsonb_agg(jsonb_build_object('ago',today-day,'metric',metric,'segment',segment,'n',n))
    from audience_private.totals where day between today-55 and today),'[]'::jsonb));
end $$;
revoke all on function audience_private.read_totals() from public,anon,authenticated;
grant execute on function audience_private.read_totals() to authenticated;
create function public.liga_audience() returns jsonb
language sql stable security invoker set search_path='' as $$
  select audience_private.read_totals();
$$;
revoke all on function public.liga_audience() from public,anon,authenticated;
grant execute on function public.liga_audience() to authenticated;
