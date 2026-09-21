import CodeBlock from "../components/CodeBlock";
import Endpoint from "../components/Endpoint";
import Hero from "../components/Hero";
import ParamTable from "../components/ParamTable";
import { apiBase } from "../lib/api";

export default function ApiDocsPage() {
  return (
    <>
      <Hero
        eyebrow="API reference"
        title={
          <>
            Public API.
            <br />
            <span className="text-zinc-500">Read-only, no auth.</span>
          </>
        }
        description="A small, read-only HTTP API for searching the catalog and fetching lyrics. Everything below is public, unauthenticated, and CORS-enabled for GET requests. There is no write/upload endpoint on this public surface."
      >
        <p className="text-sm text-zinc-500">
          Base URL:{" "}
          <code className="rounded-md bg-white/5 px-2 py-1 font-mono text-zinc-200">{apiBase()}</code>
        </p>
      </Hero>

      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <Endpoint
          method="GET"
          path="/v1/search"
          description="Fuzzy, typo-tolerant search over song title, artist, and album."
        >
          <ParamTable
            params={[
              {
                name: "q",
                type: "string, required*",
                description: "Free-text search term.",
              },
              {
                name: "track_name / artist_name / album_name",
                type: "string, optional*",
                description:
                  "Structured alternative to q - all three are joined into a single free-text query before searching, since the underlying index isn't matched per-field.",
              },
              { name: "limit", type: "integer, optional", description: "Max results, 1-100 (default 20)." },
            ]}
          />
          <p className="text-sm text-zinc-500">
            *One of <code className="text-zinc-300">q</code> or at least one of{" "}
            <code className="text-zinc-300">track_name</code>/<code className="text-zinc-300">artist_name</code>/
            <code className="text-zinc-300">album_name</code> is required.
          </p>
          <CodeBlock>{`curl "${apiBase()}/v1/search?q=earth+song&limit=3"`}</CodeBlock>
          <CodeBlock>{`{
  "results": [
    {
      "id": "1d3f4e50-7d60-4baf-820f-ce2f3fd3d6ab",
      "isrc": "USSM19500010",
      "title": "Earth Song",
      "artistName": "Michael Jackson",
      "albumTitle": "HIStory Continues",
      "genres": ["Musique", "Pop"],
      "durationMs": 406211,
      "hasLyrics": true,
      "explicit": false
    }
  ]
}`}</CodeBlock>
        </Endpoint>

        <Endpoint
          method="GET"
          path="/v1/tracks/{isrc}"
          description={
            <>
              Full metadata for a single track, identified by its{" "}
              <a
                href="https://en.wikipedia.org/wiki/International_Standard_Recording_Code"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent underline underline-offset-2"
              >
                ISRC
              </a>
              .
            </>
          }
        >
          <CodeBlock>{`curl "${apiBase()}/v1/tracks/USSM19500010"`}</CodeBlock>
          <CodeBlock>{`{
  "id": "1d3f4e50-7d60-4baf-820f-ce2f3fd3d6ab",
  "isrc": "USSM19500010",
  "title": "Earth Song",
  "artistName": "Michael Jackson",
  "albumTitle": "HIStory Continues",
  "trackNumber": 5,
  "discNumber": 1,
  "durationMs": 406211,
  "mediaType": "Song",
  "genres": ["Musique", "Pop"],
  "hasLyrics": true
}`}</CodeBlock>
        </Endpoint>

        <Endpoint
          method="GET"
          path="/v1/tracks/{isrc}/lyrics"
          description="Returns a short-lived, signed download URL for the track's lyrics file (currently always TTML), plus best-effort plain and LRC-style synced text flattened from that file so you don't have to parse TTML yourself."
        >
          <ParamTable
            params={[
              {
                name: "lang",
                type: "string, optional",
                description: "Preferred language tag (e.g. en-US). Falls back to any available language if omitted or not found.",
              },
            ]}
          />
          <CodeBlock>{`curl "${apiBase()}/v1/tracks/USSM19500010/lyrics"`}</CodeBlock>
          <CodeBlock>{`{
  "format": "ttml",
  "language": "en-US",
  "wordSynced": true,
  "lineSynced": true,
  "downloadUrl": "https://.../lyrics/<hash>.ttml?X-Amz-Signature=...",
  "expiresInSeconds": 900,
  "plainLyrics": "What about sunrise? What about rain?\\n...",
  "syncedLyrics": "[00:47.32]What about sunrise? What about rain?\\n..."
}`}</CodeBlock>
          <p className="text-sm text-zinc-500">
            Returns <code className="text-zinc-300">404</code> if the track exists but has no lyrics
            file yet, or if the ISRC is unknown.{" "}
            <code className="text-zinc-300">plainLyrics</code>/<code className="text-zinc-300">syncedLyrics</code>{" "}
            are omitted if the TTML file couldn't be parsed - the download URL remains the source of
            truth for exact, word-level timing either way.
          </p>
        </Endpoint>

        <Endpoint
          method="GET"
          path="/v1/lyrics/match"
          description="Looks up a track (and its lyrics) by a track name / artist name signature instead of an ISRC - for callers that only have loose metadata, not a canonical ID."
        >
          <ParamTable
            params={[
              { name: "track_name", type: "string, required", description: "Track title to match." },
              { name: "artist_name", type: "string, required", description: "Artist name to match." },
              { name: "album_name", type: "string, optional", description: "Narrows the match further." },
              {
                name: "duration",
                type: "integer, optional",
                description: "Track duration in seconds. Used as a +/-2s tolerance filter, not an exact requirement.",
              },
              { name: "lang", type: "string, optional", description: "Preferred lyrics language tag." },
            ]}
          />
          <CodeBlock>{`curl "${apiBase()}/v1/lyrics/match?track_name=Earth+Song&artist_name=Michael+Jackson&duration=406"`}</CodeBlock>
          <CodeBlock>{`{
  "track": { "id": "...", "isrc": "USSM19500010", "title": "Earth Song", "artistName": "Michael Jackson", "...": "..." },
  "lyrics": {
    "format": "ttml",
    "downloadUrl": "https://...",
    "expiresInSeconds": 900,
    "plainLyrics": "...",
    "syncedLyrics": "..."
  }
}`}</CodeBlock>
          <p className="text-sm text-zinc-500">
            Matching is fuzzy (trigram similarity on title/artist), not an exact-hash lookup - it
            returns the closest catalog match, or <code className="text-zinc-300">404</code> if
            nothing close enough has lyrics.
          </p>
        </Endpoint>

        <Endpoint
          method="GET"
          path="/v1/stats"
          description="Catalog-wide counters plus all-time API usage: total tracks, how many currently have a lyrics file, how many of those are word- vs line-synced, and how many searches/download links have been served."
        >
          <CodeBlock>{`curl "${apiBase()}/v1/stats"`}</CodeBlock>
          <CodeBlock>{`{
  "totalTracks": 3291204,
  "tracksWithLyrics": 894309,
  "wordSyncedTracks": 52656,
  "lineSyncedTracks": 893830,
  "totalSearches": 128340,
  "totalLyricsDownloads": 41207
}`}</CodeBlock>
        </Endpoint>

        <Endpoint
          method="GET"
          path="/v1/stats/history"
          description="Per-day count of lyrics newly ingested over a trailing window."
        >
          <ParamTable
            params={[
              { name: "days", type: "integer, optional", description: "Window size, 1-365 (default 30)." },
            ]}
          />
          <CodeBlock>{`curl "${apiBase()}/v1/stats/history?days=7"`}</CodeBlock>
          <CodeBlock>{`{
  "days": 7,
  "history": [{ "date": "2026-09-16", "count": 894309 }]
}`}</CodeBlock>
        </Endpoint>

        <Endpoint
          method="GET"
          path="/v1/stats/usage"
          description="Per-day breakdown of searches served and lyrics-download links issued over a trailing window - real, recorded usage, not ingestion history."
        >
          <ParamTable
            params={[
              { name: "days", type: "integer, optional", description: "Window size, 1-365 (default 30)." },
            ]}
          />
          <CodeBlock>{`curl "${apiBase()}/v1/stats/usage?days=7"`}</CodeBlock>
          <CodeBlock>{`{
  "days": 7,
  "searches": [{ "date": "2026-09-16", "count": 431 }],
  "downloads": [{ "date": "2026-09-16", "count": 118 }]
}`}</CodeBlock>
        </Endpoint>

        <section className="border-t border-white/8 py-10">
          <h2 className="mb-3 text-xl font-semibold text-white">Rate limits</h2>
          <p className="max-w-2xl text-zinc-400">
            Requests are rate-limited per client IP. If you're building something that needs
            higher volume, get in touch rather than hammering the endpoint - a{" "}
            <code className="text-zinc-300">429</code> response means you've been throttled.
          </p>
        </section>

        <section className="border-t border-white/8 py-10">
          <h2 className="mb-3 text-xl font-semibold text-white">Errors</h2>
          <p className="max-w-2xl text-zinc-400">
            Errors are always JSON:{" "}
            <code className="text-zinc-300">{'{"error": "human-readable message"}'}</code>, with a
            matching HTTP status code (<code className="text-zinc-300">400</code>,{" "}
            <code className="text-zinc-300">404</code>, <code className="text-zinc-300">429</code>,{" "}
            <code className="text-zinc-300">500</code>).
          </p>
        </section>

        <section className="border-t border-white/8 py-10">
          <h2 className="mb-3 text-xl font-semibold text-white">What's intentionally not here</h2>
          <p className="max-w-2xl text-zinc-400">
            This API is deliberately read-only and doesn't replicate every endpoint of similar
            projects like lrclib.net or lyrics.binimum.org:
          </p>
          <ul className="mt-4 max-w-2xl list-disc space-y-2 pl-5 text-zinc-400">
            <li>
              No anonymous publish/flag/challenge endpoints - lyrics are ingested through a
              separate, signed-device-auth upload pipeline, not accepted from arbitrary callers.
            </li>
            <li>
              No mandatory <code className="text-zinc-300">User-Agent</code> header - this API is
              built to be called directly from the browser (CORS-enabled), where you often can't
              set that header at all.
            </li>
            <li>
              No <code className="text-zinc-300">instrumental</code> flag - the catalog has no
              reliable signal to distinguish "instrumental" from "just missing lyrics," so it isn't
              exposed rather than guessing.
            </li>
          </ul>
        </section>
      </div>
    </>
  );
}
