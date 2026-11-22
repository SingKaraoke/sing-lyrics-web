import { useEffect, useState } from "react";
import Hero from "../components/Hero";
import Container from "../components/ui/Container";
import { FullLine } from "../components/ui/FullLine";
import SectionLabel from "../components/ui/SectionLabel";
import SpecTable, { type Spec } from "../components/ui/SpecTable";
import { fetchContributions, fetchStats, fetchUsageHistory, type Contributions, type StatsOverview, type UsageHistory, type UsageHistoryPoint } from "../lib/api";
import { formatCount } from "../lib/format";
import { useCountUpStats, type CatalogCounts } from "../lib/useCountUpStats";

/** Lightweight bar chart with no charting dependency: divs sized by percentage of the max value. */
function UsageChart({ label, points }: { label: string; points: UsageHistoryPoint[] }) {
  const max = Math.max(1, ...points.map((p) => p.count));
  return (
    <div>
      <p className="font-mono text-[11px] font-semibold tracking-widest text-zinc-500 uppercase">{label}</p>
      {points.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-500">No activity recorded yet.</p>
      ) : (
        <div className="mt-4 flex h-32 items-end gap-1">
          {points.map((p) => (
            <div key={p.date} className="group relative h-full flex-1">
              <div
                className="absolute bottom-0 left-0 w-full bg-accent/60 transition-colors group-hover:bg-accent"
                style={{ height: `${Math.max((p.count / max) * 100, p.count > 0 ? 3 : 0)}%` }}
              />
              <span className="pointer-events-none absolute -top-7 left-1/2 z-10 hidden -translate-x-1/2 rounded bg-black px-1.5 py-0.5 text-[11px] whitespace-nowrap text-zinc-300 group-hover:block">
                {p.date}: {p.count}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function StatsPage() {
  const [stats, setStats] = useState<StatsOverview | null>(null);
  const [usage, setUsage] = useState<UsageHistory | null>(null);
  const [error, setError] = useState("");
  const [contrib, setContrib] = useState<Contributions | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchContributions(30).then((c) => { if (!cancelled) setContrib(c); }).catch(() => {});
    Promise.all([fetchStats(), fetchUsageHistory(30)])
      .then(([s, u]) => {
        if (cancelled) return;
        setStats(s);
        setUsage(u);
      })
      .catch(() => {
        if (!cancelled) setError("Stats are unavailable right now — try again shortly.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const catalogReal: CatalogCounts | null = stats && {
    totalTracks: stats.totalTracks,
    tracksWithLyrics: stats.tracksWithLyrics,
    wordSyncedTracks: stats.wordSyncedTracks,
    lineSyncedTracks: stats.lineSyncedTracks,
  };
  const { values: catalogValues, phase: catalogPhase } = useCountUpStats(catalogReal);

  const catalogSpecs: Spec[] = [
    { label: "tracks", value: formatCount(catalogValues.totalTracks), sub: "In the catalog" },
    { label: "with_lyrics", value: formatCount(catalogValues.tracksWithLyrics), sub: "Have a lyrics file" },
    { label: "word_synced", value: formatCount(catalogValues.wordSyncedTracks), sub: "Karaoke-grade timing" },
    { label: "line_synced", value: formatCount(catalogValues.lineSyncedTracks), sub: "Line-level timing" },
  ];

  const usageSpecs: Spec[] | null = stats && [
    { label: "searches", value: formatCount(stats.totalSearches), sub: "Searches served" },
    { label: "downloads", value: formatCount(stats.totalLyricsDownloads), sub: "Lyrics downloads issued" },
  ];

  return (
    <>
      <Hero
        eyebrow="Sing! Lyrics · Stats"
        title="The catalog, in numbers."
        description="Real counters straight from the same database and search index behind the public API — nothing here is estimated."
      />

      <FullLine />
      <Container>
        <SectionLabel className="px-4 py-3">Catalog coverage</SectionLabel>
      </Container>
      <FullLine />
      <Container>
        <SpecTable
          specs={catalogSpecs}
          caption="Catalog coverage: total tracks, tracks with lyrics, word-synced and line-synced counts."
        />
        {catalogPhase === "error" && (
          <p className="px-4 py-2 text-xs text-red-400 sm:px-6">
            Live numbers are taking longer than expected - showing estimates until they arrive.
          </p>
        )}
      </Container>
      <FullLine />

      <div className="h-8 sm:h-10 lg:h-14" />

      {error ? (
        <>
          <FullLine />
          <Container>
            <p className="px-4 py-6 text-sm text-zinc-500">{error}</p>
          </Container>
          <FullLine />
        </>
      ) : !stats || !usageSpecs ? (
        <>
          <FullLine />
          <Container>
            <p className="px-4 py-6 text-sm text-zinc-500">Loading…</p>
          </Container>
          <FullLine />
        </>
      ) : (
        <>
          <FullLine />
          <Container>
            <SectionLabel className="px-4 py-3">API usage (all time)</SectionLabel>
          </Container>
          <FullLine />
          <Container>
            <SpecTable specs={usageSpecs} caption="API usage, all time: searches served and lyrics downloads issued." />
          </Container>
          <FullLine />

          {usage && (
            <>
              <div className="h-8 sm:h-10 lg:h-14" />
              <FullLine />
              <Container>
                <SectionLabel className="px-4 py-3">Usage over time</SectionLabel>
              </Container>
              <FullLine />
              <Container>
                <div className="grid gap-8 px-4 py-6 sm:grid-cols-2 sm:px-6">
                  <UsageChart label={`Searches / day (last ${usage.days} days)`} points={usage.searches} />
                  <UsageChart label={`Lyrics downloads / day (last ${usage.days} days)`} points={usage.downloads} />
                </div>
              </Container>
              <FullLine />
            </>
          )}
          {contrib && (
            <>
              <div className="h-8 sm:h-10 lg:h-14" />
              <FullLine />
              <Container>
                <SectionLabel className="px-4 py-3">Contributions</SectionLabel>
              </Container>
              <FullLine />
              <Container>
                <SpecTable
                  specs={[
                    { label: "ai_synced", value: formatCount(contrib.aiSynced), sub: "Songs timed by Sing! hosts' on-device AI" },
                    { label: "human_fixed", value: formatCount(contrib.humanFixed), sub: "Fixed by hand in the sync editor" },
                    { label: "contributors", value: formatCount(contrib.contributors), sub: "Sing! Macs that shared lyrics" },
                  ]}
                  caption="Contributions: AI-synced songs, hand-fixed songs and contributing devices."
                />
                <div className="grid gap-8 px-4 py-6 sm:grid-cols-2 sm:px-6">
                  <UsageChart label="Uploads / day (last 30 days)" points={contrib.perDay ?? []} />
                  <UsageChart label="AI-synced uploads / day (last 30 days)" points={contrib.perDayAi ?? []} />
                </div>
              </Container>
              <FullLine />
            </>
          )}
          <div className="h-8 sm:h-10 lg:h-14" />
        </>
      )}
    </>
  );
}

