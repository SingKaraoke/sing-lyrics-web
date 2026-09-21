import type { Track } from "../lib/api";

interface LyricsPreviewProps {
  track: Track | null;
  status: string;
  preview: string;
}

/**
 * Right-hand panel of the search console: shows the selected track's lyrics
 * preview on its own, so the results list on the left stays lightweight.
 */
export default function LyricsPreview({ track, status, preview }: LyricsPreviewProps) {
  if (!track) {
    return (
      <div className="flex min-h-56 items-center justify-center p-6 text-center text-sm text-zinc-500 lg:min-h-[28rem]">
        Select a track to preview its lyrics here.
      </div>
    );
  }

  return (
    <div className="animate-panel-in flex flex-col p-4 sm:p-6">
      <p className="font-mono text-[11px] tracking-widest text-zinc-600 uppercase">Preview</p>
      <h3 className="mt-1 truncate text-sm font-medium text-white">{track.title || "(untitled)"}</h3>

      <div className="mt-4 max-h-72 overflow-y-auto border border-rule bg-black/40 p-4 sm:max-h-96">
        {preview ? (
          <p className="text-sm leading-relaxed whitespace-pre-line text-zinc-400">{preview}</p>
        ) : (
          <p className="text-sm text-zinc-500">{status || "No lyrics preview available for this track."}</p>
        )}
      </div>
    </div>
  );
}
