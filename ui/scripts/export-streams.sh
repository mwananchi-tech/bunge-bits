#!/usr/bin/env bash
# Writes the published summaries to app/data/, which the site serves from
# instead of a database. Bunge Bits no longer ingests new sittings (Bunge Hub
# succeeded it), so this only needs re-running if a row in the streams table
# is ever edited.
#
#   DIRECT_URL=postgres://... ./scripts/export-streams.sh
#
# Search used Postgres full-text search (plainto_tsquery('english', q) against
# to_tsvector('english', title || ' ' || summary_md)). To keep its results,
# the export carries Postgres' own analysis: each stream's lexemes, and, for
# every word in the corpus, the lexeme Postgres reduces it to ("" for a stop
# word). app/lib/streams.server.ts matches queries against those.
set -euo pipefail
cd "$(dirname "$0")/.."
: "${DIRECT_URL:?set DIRECT_URL to the Bunge Bits Postgres connection string}"

q() { psql "$DIRECT_URL" --no-psqlrc -Atq -v ON_ERROR_STOP=1 -c "$1"; }

q "
  select coalesce(json_agg(s order by s.stream_timestamp desc), '[]'::json)
  from (
    select video_id, title, view_count,
           to_char(stream_timestamp at time zone 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS.MS\"Z\"') as stream_timestamp,
           duration, summary_md, timestamp_md, house,
           tsvector_to_array(to_tsvector('english', coalesce(title, '') || ' ' || coalesce(summary_md, ''))) as lexemes
    from streams
    where is_published
  ) s" > app/data/streams.json.tmp

q "
  with words as (
    select distinct w
    from streams, regexp_split_to_table(lower(coalesce(title, '') || ' ' || coalesce(summary_md, '')), '[^[:alnum:]]+') as w
    where is_published and length(w) > 0
  )
  select coalesce(json_object_agg(w, coalesce((tsvector_to_array(to_tsvector('english', w)))[1], '') order by w), '{}'::json)
  from words" > app/data/stems.json.tmp

python3 - <<'PY'
import json
for name in ("streams", "stems"):
    data = json.load(open(f"app/data/{name}.json.tmp"))
    json.dump(data, open(f"app/data/{name}.json", "w"), ensure_ascii=False, separators=(",", ":"), sort_keys=name == "stems")
    print(f"wrote app/data/{name}.json ({len(data)} entries)")
PY
rm app/data/streams.json.tmp app/data/stems.json.tmp
