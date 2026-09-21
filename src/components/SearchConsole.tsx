import { useEffect, useRef, useState } from "react";
import { fetchLyrics, searchTracks, type Track } from "../lib/api";
import LyricsPreview from "./LyricsPreview";
import ResultCard, { type DownloadInfo } from "./ResultCard";

function SearchIcon() {
  return (
    <svg
      className="h-5 w-5 shrink-0 text-zinc-500"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" strokeLinecap="round" />
    </svg>
  );
}

function ClearIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
      <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="h-4 w-4 shrink-0 text-zinc-600"
    >
      <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Spinner() {
  return (
    <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-zinc-700 border-t-accent" />
  );
}

function EmptyState({ children }: { children: React.ReactNode }) {
  return <div className="px-5 py-10 text-center text-sm text-zinc-500">{children}</div>;
}

/** Sync-type badge shown per result: distinguishes word-synced from line-synced lyrics. */
function LyricsBadge({ track }: { track: Track }) {
  if (track.wordSynced) {
    return (
      <span className="rounded-full bg-accent/15 px-2 py-0.5 text-xs font-medium text-accent">
        Word lyrics
      </span>
    );
  }
  if (track.hasLyrics) {
    return (
      <span className="rounded-full bg-accent/10 px-2 py-0.5 text-xs font-medium text-accent/80">
        Line lyrics
      </span>
    );
  }
  return (
    <span className="rounded-full bg-white/5 px-2 py-0.5 text-xs text-zinc-500">No lyrics</span>
  );
}

/** Results with lyrics (word-synced first) sort ahead of results without. */
function bySyncQuality(a: Track, b: Track): number {
  const rank = (t: Track) => (t.wordSynced ? 2 : t.hasLyrics ? 1 : 0);
  return rank(b) - rank(a);
}

/**
 * The search experience: a two-pane console - the left holds the input and
 * results (or the selected track's compact detail), the right holds a
 * lyrics preview that only fills in once a lyrics-bearing track is picked.
 * Keeping the preview out of the results column keeps the list itself light.
 */
export default function SearchConsole() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const [selected, setSelected] = useState<Track | null>(null);
  const [detailStatus, setDetailStatus] = useState("");
  const [download, setDownload] = useState<DownloadInfo | null>(null);
  const [preview, setPreview] = useState("");

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!selected) {
      setDetailStatus("");
      setDownload(null);
      setPreview("");
      return;
    }

    let cancelled = false;
    setDownload(null);
    setPreview("");
    setDetailStatus(
      selected.hasLyrics ? "Fetching download link…" : "No lyrics file available for this track yet.",
    );

    if (!selected.hasLyrics) return;

    fetchLyrics(selected.isrc)
      .then((lyrics) => {
        if (cancelled) return;
        if (!lyrics) {
          setDetailStatus("No lyrics file available for this track yet.");
          return;
        }
        setDetailStatus("");
        setDownload({
          url: lyrics.downloadUrl,
          label: `Download ${lyrics.format.toUpperCase()} lyrics`,
          meta: [
            lyrics.language && `Language: ${lyrics.language}`,
            lyrics.wordSynced ? "Word-synced" : "Line-synced",
          ]
            .filter(Boolean)
            .join(" · "),
        });
        if (lyrics.plainLyrics) setPreview(lyrics.plainLyrics);
      })
      .catch(() => {
        if (!cancelled) setDetailStatus("Could not fetch the download link - try again shortly.");
      });

    return () => {
      cancelled = true;
    };
  }, [selected]);

  function runSearch(value: string) {
    abortRef.current?.abort();

    if (!value.trim()) {
      setResults([]);
      setLoading(false);
      setError("");
      setSearched(false);
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);

    searchTracks(value, controller.signal)
      .then((tracks) => {
        setResults([...tracks].sort(bySyncQuality));
        setActiveIndex(-1);
        setError("");
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setResults([]);
        setError("Search is unavailable right now — try again shortly.");
      })
      .finally(() => {
        if (abortRef.current === controller) {
          setLoading(false);
          setSearched(true);
        }
      });
  }

  function handleChange(value: string) {
    setQuery(value);
    setSelected(null);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => runSearch(value), 220);
  }

  function handleClear() {
    setQuery("");
    setResults([]);
    setSearched(false);
    setError("");
    inputRef.current?.focus();
  }

  function handleBack() {
    setSelected(null);
    inputRef.current?.focus();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (selected || results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex >= 0 && results[activeIndex]) setSelected(results[activeIndex]);
    } else if (e.key === "Escape") {
      handleClear();
    }
  }

  return (
    <div className="grid w-full grid-cols-1 border border-rule bg-surface lg:grid-cols-[minmax(0,26rem)_1fr]">
      <div className="flex flex-col border-rule lg:border-r">
        <div className="flex items-center gap-3 border-b border-rule px-4 py-3.5 sm:px-6">
          <SearchIcon />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => handleChange(e.target.value)}
            onKeyDown={handleKeyDown}
            type="text"
            role="combobox"
            aria-expanded={results.length > 0 && !selected}
            autoComplete="off"
            placeholder="Search by song or artist…"
            className="w-full bg-transparent text-base text-white placeholder-zinc-500 outline-none"
          />
          {loading && <Spinner />}
          {!loading && query && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear search"
              className="text-zinc-500 transition-colors hover:text-white"
            >
              <ClearIcon />
            </button>
          )}
        </div>

        <div className="max-h-[28rem] overflow-y-auto">
          {selected ? (
            <ResultCard
              key={selected.id}
              track={selected}
              onBack={handleBack}
              status={detailStatus}
              download={download}
            />
          ) : !query.trim() ? (
            <EmptyState>Start typing to search the catalog by song or artist.</EmptyState>
          ) : error ? (
            <EmptyState>{error}</EmptyState>
          ) : searched && !loading && results.length === 0 ? (
            <EmptyState>No matches for &ldquo;{query}&rdquo;.</EmptyState>
          ) : (
            <ul role="listbox" className="divide-y divide-rule">
              {results.map((track, index) => (
                <li key={track.id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={index === activeIndex}
                    onClick={() => setSelected(track)}
                    onMouseEnter={() => setActiveIndex(index)}
                    className={`flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left transition-colors sm:px-6 ${
                      index === activeIndex ? "bg-white/5" : ""
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-white">
                        {track.title || "(untitled)"}
                      </span>
                      <span className="block truncate text-sm text-zinc-400">
                        {[track.artistName, track.albumTitle].filter(Boolean).join(" — ")}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-3">
                      <LyricsBadge track={track} />
                      <ChevronIcon />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="border-t border-rule lg:border-t-0">
        <LyricsPreview key={selected?.id ?? "empty"} track={selected} status={detailStatus} preview={preview} />
      </div>
    </div>
  );
}

