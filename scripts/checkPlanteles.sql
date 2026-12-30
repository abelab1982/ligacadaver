-- Run as the database owner after the private load. A clean check returns no rows.
with issues as (
 select 'club_sin_historial' as problema, c.id as referencia
 from planteles.clubes c
 where c.mercado_2027 and not exists (
   select from planteles.historial h where h.club_id=c.id and h.temporada=2026
 )
 union all
 select 'posible_duplicado', min(nombre) from planteles.jugadores
 group by lower(nombre),nacimiento having count(*)>1
 union all
 select 'doble_confirmacion', jugador_id::text from planteles.plantel_2027
 where estado in ('alta_anunciada','renovacion') group by jugador_id having count(*)>1
 union all
 select 'jugador_sin_referencia', j.id::text from planteles.jugadores j
 where not exists(select from planteles.historial h where h.jugador_id=j.id)
 and not exists(select from planteles.movimientos m where m.jugador_id=j.id)
 union all
 select 'alias_del_radar_sin_coincidencia_unica', r.nombre
 from radar_private.market_2027 m
 cross join lateral jsonb_array_elements_text(m.snapshot->'roster') r(nombre)
 left join planteles.jugadores j on j.nombre_deportivo=r.nombre
 where m.season=2027 group by r.nombre having count(j.id)<>1
 union all
 select 'acceso_no_previsto', rol from (values ('anon'),('authenticated')) as roles(rol)
 where has_schema_privilege(rol,'planteles','usage')
 union all
 select 'tabla_sin_rls',relname from pg_class
 where relnamespace='planteles'::regnamespace and relkind='r' and not relrowsecurity
)
select * from issues;
