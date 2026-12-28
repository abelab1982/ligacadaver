-- Restricted import of aggregate Search Console metrics. No OAuth tokens in the app.
create table audience_private.search_console (
  as_of date primary key,
  report jsonb not null check (jsonb_typeof(report->'months')='array'
    and jsonb_typeof(report->'inspections')='array' and jsonb_typeof(report->'keywords')='array')
);
alter table audience_private.search_console enable row level security;
revoke all on table audience_private.search_console from public,anon,authenticated;

create or replace function audience_private.read_totals() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare today date := (now() at time zone 'America/Lima')::date;
begin
  if auth.uid() is null or public.has_role(auth.uid(),'admin'::public.app_role) is not true then
    raise exception 'Admin required' using errcode='42501';
  end if;
  return jsonb_build_object('today',today,'rows',coalesce((
    select jsonb_agg(jsonb_build_object('ago',today-day,'metric',metric,'segment',segment,'n',n))
    from audience_private.totals where day between today-55 and today),'[]'::jsonb),
    'google',(select report || jsonb_build_object('asOf',as_of)
      from audience_private.search_console order by as_of desc limit 1));
end $$;
revoke all on function audience_private.read_totals() from public,anon,authenticated;
grant execute on function audience_private.read_totals() to authenticated;
