import Hero from "../components/Hero";
import SearchConsole from "../components/SearchConsole";
import StatsStrip from "../components/StatsStrip";
import Container from "../components/ui/Container";
import { FullLine } from "../components/ui/FullLine";

const STEPS = [
  {
    title: "Type to search",
    description: "Fuzzy, typo-tolerant matching over song title, artist, and album.",
  },
  {
    title: "Pick a track",
    description: "Results show which tracks already have synced lyrics available.",
  },
  {
    title: "Download synced lyrics",
    description: "A signed link straight to the TTML file, valid for a few minutes.",
  },
];

export default function SearchPage() {
  return (
    <>
      <Hero
        eyebrow="Sing! Lyrics · Public API"
        title={
          <>
            Find the words.
            <br />
            <span className="text-zinc-500">To any song.</span>
          </>
        }
        description="Search the catalog and download synced lyrics in seconds. Free and read-only, backed by the same public API documented below."
      >
        <SearchConsole />
      </Hero>

      <StatsStrip />

      <div className="h-8 sm:h-10 lg:h-14" />
      <FullLine />
      <Container>
        <div className="grid sm:grid-cols-3">
          {STEPS.map((step, i) => (
            <div
              key={step.title}
              className={`border-rule p-6 sm:p-8 ${i > 0 ? "border-t sm:border-t-0 sm:border-l" : ""}`}
            >
              <span className="font-mono text-sm text-accent">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-3 font-semibold text-white">{step.title}</h3>
              <p className="mt-2 text-sm text-zinc-400">{step.description}</p>
            </div>
          ))}
        </div>
      </Container>
      <FullLine />
      <div className="h-8 sm:h-10 lg:h-14" />
    </>
  );
}

