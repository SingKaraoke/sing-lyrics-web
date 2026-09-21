import type { Track } from "../lib/api";
import { formatDuration } from "../lib/format";
import { buttonClasses } from "./ui/Button";

export interface DownloadInfo {
  url: string;
  label: string;
  meta: string;
}

interface ResultCardProps {
  track: Track;
  onBack: () => void;
  status: string;
  download: DownloadInfo | null;
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="font-mono text-[11px] tracking-widest text-zinc-600 uppercase">{label}</dt>
      <dd className="mt-1 text-sm text-white">{value}</dd>
    </div>
  );
}

/**
 * Selected-track detail shown in the left pane of SearchConsole: title/artist
 * plus a metadata grid (duration, lyrics coverage, genres, ISRC). The
 * download action sits in its own compact row at the bottom so the metadata
 * above it has room to breathe (no lyrics preview here - that lives in the
 * right-hand LyricsPreview panel instead).
 */
export default function ResultCard({ track, onBack, status, download }: ResultCardProps) {
  const lyricsCoverage = track.wordSynced
    ? "Word-synced"
    : track.lineSynced || track.hasLyrics
      ? "Line-synced"
      : "Not available";

  return (
    <div className="animate-panel-in p-4 sm:p-6">
      <button
        type="button"
        onClick={onBack}
        className="mb-5 inline-flex items-center gap-1.5 text-sm text-zinc-400 transition-colors hover:text-white"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
          <path d="M19 12H5M5 12l6-6M5 12l6 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Back to results
      </button>

      <h2 className="truncate text-lg font-semibold text-white">{track.title || "(untitled)"}</h2>
      <p className="mt-1 truncate text-sm text-zinc-400">
        {[track.artistName, track.albumTitle].filter(Boolean).join(" — ")}
      </p>

      <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-rule pt-5 sm:grid-cols-3">
        {track.durationMs != null && <Field label="Duration" value={formatDuration(track.durationMs)} />}
        <Field label="Lyrics" value={lyricsCoverage} />
        {track.explicit && <Field label="Content" value="Explicit" />}
        <Field label="ISRC" value={track.isrc} />
      </dl>

      {track.genres && track.genres.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {track.genres.map((genre) => (
            <span key={genre} className="rounded-full bg-white/5 px-2.5 py-1 text-xs text-zinc-400">
              {genre}
            </span>
          ))}
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3 border-t border-rule pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-zinc-500">{download ? download.meta : status}</p>
        {download && (
          <a
            href={download.url}
            download={`${track.isrc}.ttml`}
            className={buttonClasses("primary", "sm", "shrink-0 self-start sm:self-auto")}
          >
            {download.label}
          </a>
        )}
      </div>
    </div>
  );
}
