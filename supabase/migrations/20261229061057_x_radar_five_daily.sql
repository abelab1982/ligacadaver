-- Lima (UTC-5) 08:00, 11:00, 14:00, 17:00, 21:00. The last run is on the next UTC day.
select cron.alter_job(jobid, schedule := '0 2,13,16,19,22 * * *')
from cron.job where jobname = 'liga1calc-x-pilot';
