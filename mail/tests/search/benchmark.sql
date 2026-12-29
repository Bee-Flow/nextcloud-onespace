-- SPDX-License-Identifier: AGPL-3.0-or-later
-- Run only in a disposable PostgreSQL database with pg_trgm installed.
\set ON_ERROR_STOP on
SET max_parallel_workers_per_gather=0;
SET jit=off;
CREATE TEMP TABLE corpus (id int primary key, account_id int, mailbox_id int, content text);
CREATE TEMP TABLE timings(size int, strategy text, elapsed double precision, hits int);
CREATE FUNCTION pg_temp.measure(n int, strategy text, predicate text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE started timestamptz; total int;
BEGIN
 FOR i IN 0..20 LOOP
  started = clock_timestamp();
  EXECUTE 'SELECT count(*) FROM corpus WHERE account_id IN (1,2,3) AND '||predicate INTO total;
  IF i > 0 THEN INSERT INTO timings VALUES (n,strategy,extract(epoch from clock_timestamp()-started)*1000,total); END IF;
 END LOOP;
END $$;
CREATE PROCEDURE pg_temp.bench(n int) LANGUAGE plpgsql AS $$
BEGIN
 TRUNCATE corpus;
 INSERT INTO corpus SELECT i,1+i%6,1+i%126,concat('sender',i%271,'@example.test offer ',md5(i::text),' ',repeat('example project planning and attachments. ',10),case when i%109=0 then 'invoice hetzner' else 'contract' end) FROM generate_series(1,n) i;
 ANALYZE corpus;
 PERFORM pg_temp.measure(n,'scan', $q$content like '%hetzner%'$q$);
 CREATE INDEX words ON corpus USING gin (to_tsvector('simple',content));
 PERFORM pg_temp.measure(n,'fts', $q$to_tsvector('simple',content) @@ to_tsquery('simple','hetzner:*')$q$);
 DROP INDEX words;
 CREATE INDEX parts ON corpus USING gin (content gin_trgm_ops);
 PERFORM pg_temp.measure(n,'trgm', $q$content like '%hetzner%'$q$);
 DROP INDEX parts;
END $$;
CALL pg_temp.bench(20000);
CALL pg_temp.bench(100000);
CALL pg_temp.bench(500000);
SELECT size,strategy,min(hits),round(percentile_cont(0.5) WITHIN GROUP (ORDER BY elapsed)::numeric,2) AS median_ms,round(percentile_cont(0.95) WITHIN GROUP (ORDER BY elapsed)::numeric,2) AS p95_ms FROM timings GROUP BY size,strategy ORDER BY 1,2;
