# Piloto de fichajes 2027

El catálogo incluye 18 cuentas de clubes y 30 fuentes de prensa y comunidad. La quinta búsqueda cubre ocho periodistas con términos de fútbol peruano. Las dos primeras búsquedas se limitan a clubes e incluyen fórmulas de despedida y agradecimiento. Las siguientes separan la cobertura de prensa. Las consultas nuevas retoman la fecha de inicio más antigua de sus grupos anteriores sin reutilizar tokens de página. Los nombres incompletos en una despedida pasan a revisión prioritaria y solo se sugiere un nombre compuesto si hay un único candidato. El agradecimiento por sí solo no confirma una baja. Con la reserva completa se piden hasta 56 publicaciones y quedan al menos cuatro unidades para identificar autores. Las citas y referencias externas quedan fuera de la puntuación automática.

Aplicar radar_source_trails y radar_official_feed después de cargar el catálogo. En /admin/radar el editor puede registrar la fuente original y el hilo de Transfermarkt. Se detectan enlaces de hilos en X y se pueden pegar citas con enlaces para elegir la fuente original. No se consulta el sitio automáticamente. Los enlaces de X se comparan por ID, jugador y club. Los avisos privados no son anuncios oficiales.

El piloto arranca en pausa y consume como máximo 4 000 unidades de lectura estimadas durante toda su vida, sin reinicios mensuales. La tarifa de referencia es de USD 0.005 por publicación y USD 0.01 por consulta de autor. Se reservan hasta 60 unidades por tanda entre ambos conceptos. Revisar la [tarifa de X](https://docs.x.com/x-api/getting-started/pricing) antes de activar. El saldo de X prevalece sobre la estimación.

## Cuentas de clubes

El directorio público, el revisor y el recolector usan channels.mjs. Las cuentas permitidas en official pueden respaldar movimientos de su propio club. En observación quedan Los Chankas, Juan Pablo II y Deportivo Moquegua. Verificar identidad institucional antes de habilitarlas. Mantener el filtro de autor, los descartes por ambigüedad y la revisión de los casos ambiguos.

Referencias para las nuevas cuentas

- Comerciantes Unidos — [enlace de X del club](https://clubcomerciantesunidos.com/), @cu_cutervo.
- Sport Huancayo — [comunicado reproducido por Andina](https://andina.pe/agencia/noticia-no-se-mueve-casa-rojo-matador-ratifico-su-localia-el-estadio-ipd-huancayo-1098069.aspx), @clubshuancayo.
- Mannucci — [anuncio reproducido por Ovación](https://ovacion.pe/noticias/liga-2/mannucci-anuncio-llegada-atacante-argentino-federico-andrada), @camannucci.

## Despliegue

1. Comprobar el proyecto que usa Vercel mediante VITE_SUPABASE_URL. Hay una referencia histórica distinta en config.toml. Seleccionar explícitamente el proyecto correcto para cada despliegue.
2. Aplicar en orden las migraciones x_radar_pilot, x_radar_twice_daily, market_automation_private y market_review_pool. Habilitar pg_cron y pg_net. Revisar y aplicar con el propietario el SQL que genera `node scripts/marketSeed.mjs` para inicializar el catálogo privado una vez. Desplegar la función x-radar con index.ts, search.mjs, channels.mjs y review.mjs. La autenticación se realiza con un ticket de un solo uso validado en la base de datos.
3. Para una instalación nueva, el propietario de la base de datos define una sola vez el destino correcto mientras el piloto está detenido. Reemplazar PROJECT_REF por el identificador verificado.

```sql
update radar_private.pilot
set endpoint='https://PROJECT_REF.supabase.co/functions/v1/x-radar'
where not enabled and endpoint is null;
```

4. En la consola de X usar un proyecto dedicado con acceso a búsqueda reciente, limitar el gasto a USD 20 y desactivar la recarga automática. Guardar el Bearer Token únicamente en los secretos de Supabase Edge Functions con el nombre X_BEARER_TOKEN. Nunca colocarlo en variables VITE, migraciones, incidencias o registros.
5. Aplicar la migración x_radar_five_daily para actualizar el horario de la tarea existente. Con la cuenta administradora abrir /admin/radar y activar el piloto. Comprobar el contador y la hora después de la siguiente ejecución. Las búsquedas se ejecutan todos los días a las 08:00, 11:00, 14:00, 17:00 y 21:00 de Lima (13:00, 16:00, 19:00, 22:00 y 02:00 UTC del día siguiente para la última). Pausar desde el mismo panel. Una tanda en curso puede terminar al pausar.

## Operación

La primera búsqueda cubre las últimas 12 horas con un minuto de margen. Cada ejecución procesa una página por grupo y conserva la paginación. El filtro reduce el gasto y puede omitir anuncios. Revisar los resultados y las palabras clave antes de ampliar la cobertura. Al cambiar una búsqueda, versionar su identificador para evitar reutilizar cursores.

La cola privada guarda identificador, fecha, clasificación y motivos. Las sugerencias y el mapa de autores permanecen privados. El texto original se procesa en memoria. Solo el administrador accede al panel. Las decisiones manuales añaden equipo, jugador y estado. Descartar publicaciones eliminadas. La simulación cruza las propuestas con el archivo editorial del repositorio. Ni guardar para edición ni la simulación cambian la web pública. El primer lote puede releer hasta 20 pendientes antiguos en lugar de hacer búsquedas.

Los anuncios deben provenir de una cuenta habilitada del club correspondiente. Las bajas nunca prueban el destino. Los rumores abiertos no se penalizan. Solo los pronósticos explícitos anteriores a la evidencia se evalúan, una vez por periodista y movimiento. Un conflicto de destinos bloquea ambas propuestas. Revisar los avisos de cobertura y las identidades antes de incorporar nuevas cuentas. Para cambiar el catálogo de nombres después del alta inicial se necesita una actualización explícita de la lista privada.

La IA auxiliar usa OpenRouter y está apagada por defecto. Solo después de confirmar que X permite este tratamiento, usar los secretos RADAR_X_AI_APPROVED con valor yes y RADAR_OPENROUTER_API_KEY en Supabase. Quitar el primero para detener las sugerencias. Solo se envían mensajes ambiguos seleccionados, con store desactivado y rutas de retención cero. El panel refleja la configuración al terminar la siguiente tanda y avisa si falla el acceso o el saldo. La clave de OpenRouter se pega sin el prefijo Bearer y no se comparte con X. Las sugerencias no afectan al marcador. Máximo 6 consultas por tanda y 600 por mes de Lima. El límite por volumen usa GPT-5.4 nano, 4 500 bytes de petición y 260 tokens de salida. Revisar tarifas antes de activar o cambiar de modelo. No hay publicación automática en esta versión.

Un fallo ambiguo detiene el proceso y retiene la reserva de la tanda completa. Revisar el panel de consumo de X antes de reanudar. No restablecer el contador para saltarse el tope. Con menos de diez lecturas disponibles se detiene el piloto porque X exige un lote mínimo de diez. Reiniciar la ventana vencida abandona las horas sin procesar y conserva el consumo.

Ejecutar `node --test scripts/*.test.mjs` desde la raíz. Las pruebas locales no hacen llamadas a X.


## Publicación automática

El recolector marca publish únicamente para declaraciones completas de una cuenta habilitada, con un jugador del catálogo. La función liga_market_signals devuelve solo identificador, fecha, jugador, equipo, tipo y cuenta. No expone el texto, las sugerencias del modelo ni los mensajes retenidos. Cada carga del mercado aplica las señales al catálogo editorial. Ante un error se conserva la versión editorial. Los cambios posteriores al corte requieren JavaScript. Los HTML prerenderizados corresponden al último despliegue.

Descartar una señal desde el panel la retira del canal automático en la siguiente carga. Para corregir una entrada que ya forma parte del catálogo editorial hay que editar también el catálogo. Las altas solo resuelven pronósticos revisados del mismo jugador y destino. Las bajas no dan puntos.
