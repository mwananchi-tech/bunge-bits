import data from "~/data/stems.json";
import rows from "~/data/streams.json";

/** One summarised sitting stream. Bunge Bits stopped ingesting when Bunge Hub
 *  succeeded it, so the published rows are a fixed snapshot made by
 *  `scripts/export-streams.sh` instead of database queries. */
export type Stream = {
  video_id: string;
  title: string;
  view_count: string;
  /** ISO 8601, UTC. */
  stream_timestamp: string;
  duration: string;
  summary_md: string | null;
  timestamp_md: string | null;
  house: string | null;
};

type Row = Stream & { lexemes: string[] };

/** Newest first, as exported; each with the set of words search matches on. */
const STREAMS = (rows as Row[]).map(({ lexemes, ...stream }) => ({
  stream: stream as Stream,
  lexemes: new Set(lexemes),
}));

/** Every word in the corpus, mapped to the lexeme Postgres' English text
 *  search reduces it to ("" for a stop word). */
const STEMS = data as Record<string, string>;

/** The lexemes a query must all match, as plainto_tsquery('english', q) would
 *  give them. A word that appears nowhere in the corpus keeps its own form,
 *  which then matches nothing, as in Postgres. */
function queryLexemes(query: string): string[] {
  return query
    .toLowerCase()
    .split(/[^0-9a-z]+/)
    .filter(Boolean)
    .map((word) => STEMS[word] ?? word)
    .filter(Boolean);
}

/** A page of published streams, newest first. With a query, only those whose
 *  title or summary contains every word of it, matched like Postgres
 *  full-text search: "taxes" finds "tax", "counties" finds "county". */
export function listStreams({
  query,
  page,
  pageSize,
}: {
  query: string;
  page: number;
  pageSize: number;
}): { streams: Stream[]; total: number } {
  const wanted = queryLexemes(query);
  const matches = wanted.length
    ? STREAMS.filter(({ lexemes }) => wanted.every((l) => lexemes.has(l)))
    : STREAMS;
  const start = (page - 1) * pageSize;
  return {
    streams: matches.slice(start, start + pageSize).map(({ stream }) => stream),
    total: matches.length,
  };
}

export function getStream(videoId: string): Stream | undefined {
  return STREAMS.find(({ stream }) => stream.video_id === videoId)?.stream;
}

export function latestStreams(count: number): Stream[] {
  return STREAMS.slice(0, count).map(({ stream }) => stream);
}
