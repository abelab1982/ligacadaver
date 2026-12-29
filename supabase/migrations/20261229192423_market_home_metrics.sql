CREATE OR REPLACE FUNCTION audience_private.count_event(metric_name text, bucket text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
  elsif metric_name in ('search_match','search_empty','source_open','post_open','announced',
    'news_open','squad_open','board_share','board_download','daily_browser','daily_favorite','return1','return7') then
    if bucket <> 'all' then return; end if;
  else return;
  end if;
  insert into audience_private.totals as t(day,metric,segment,n)
    values(today,metric_name,bucket,1)
    on conflict(day,metric,segment) do update set n=t.n+1 where t.n<1000000;
end $function$;
