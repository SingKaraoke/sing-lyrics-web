import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchStats, type StatsOverview } from "../lib/api";
import { formatCount } from "../lib/format";
import { useCountUpStats } from "../lib/useCountUpStats";
import Container from "./ui/Container";
import { FullLine } from "./ui/FullLine";
import SpecTable, { type Spec } from "./ui/SpecTable";

/**
 * Catalog-coverage numbers under the search console - rebuilt on
 * tablepro.app's `landing/spec-strip.tsx`. Renders through the same
 * SpecTable component as /stats so both pages stay visually identical.
 */
export default function StatsStrip() {
  const [stats, setStats] = useState<StatsOverview | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchStats()
      .then((s) => {
        if (!cancelled) setStats(s);
      })
      .catch(() => {
        // Left as null - the count-up hook surfaces its own error state after 10s.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const { values, phase } = useCountUpStats(stats);

  const specs: Spec[] = [
    { label: "tracks", value: formatCount(values.totalTracks), sub: "In the catalog" },
    { label: "with_lyrics", value: formatCount(values.tracksWithLyrics), sub: "Have a lyrics file" },
    { label: "word_synced", value: formatCount(values.wordSyncedTracks), sub: "Karaoke-grade timing" },
    { label: "line_synced", value: formatCount(values.lineSyncedTracks), sub: "Line-level timing" },
  ];

  return (
    <section aria-label="Sing! Lyrics in numbers">
      <FullLine />
      <Container>
        <SpecTable
          specs={specs}
          caption="Sing! Lyrics in numbers: total tracks, tracks with lyrics, word-synced and line-synced counts."
        />
        {phase === "error" && (
          <p className="px-4 py-2 text-xs text-red-400 sm:px-6">
            Live numbers are taking longer than expected - showing estimates until they arrive.
          </p>
        )}
      </Container>
      <FullLine />
      <Container>
        <div className="px-4 py-4 text-right">
          <Link to="/stats" className="text-sm text-accent transition-colors hover:text-white">
            View full stats &rarr;
          </Link>
        </div>
      </Container>
      <FullLine />
    </section>
  );
}


