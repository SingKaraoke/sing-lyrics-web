import { useEffect, useRef, useState } from "react";

export interface CatalogCounts {
  totalTracks: number;
  tracksWithLyrics: number;
  wordSyncedTracks: number;
  lineSyncedTracks: number;
}

export type CountUpPhase = "animating" | "done" | "error";

/** Rough, hardcoded ballpark used purely to animate while the real numbers are still loading. */
const FAKE_TARGETS: CatalogCounts = {
  totalTracks: 3_290_000,
  tracksWithLyrics: 894_300,
  wordSyncedTracks: 52_700,
  lineSyncedTracks: 893_800,
};

const PHASE1_MS = 5000; // fake ramp-up duration
const MIN_TOTAL_MS = 3000; // never reveal real numbers before this, even if the API is instant
const MAX_TOTAL_MS = 10000; // past this with no data, report "error" (but keep watching)
const FINISH_MS = 700; // smooth hand-off once real numbers are known, instead of snapping
const LATE_ARRIVAL_MS = 800; // quick catch-up if data shows up after the error cutoff

const KEYS = Object.keys(FAKE_TARGETS) as (keyof CatalogCounts)[];

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function zeroCounts(): CatalogCounts {
  return { totalTracks: 0, tracksWithLyrics: 0, wordSyncedTracks: 0, lineSyncedTracks: 0 };
}

function fakeAt(elapsed: number): CatalogCounts {
  const eased = easeOutCubic(Math.min(elapsed / PHASE1_MS, 1));
  const next = zeroCounts();
  for (const k of KEYS) next[k] = Math.round(FAKE_TARGETS[k] * eased);
  return next;
}

function lerp(from: CatalogCounts, to: CatalogCounts, frac: number): CatalogCounts {
  const next = zeroCounts();
  for (const k of KEYS) next[k] = Math.round(from[k] + (to[k] - from[k]) * frac);
  return next;
}

/**
 * Drives every counter off one shared timeline (so a 3.29M counter and a
 * 52.7K counter both land on their final value at the same instant): ramps
 * toward a hardcoded placeholder for up to 5s while `real` is still null,
 * then smoothly converges from wherever it is to the real values - never
 * revealing them before 3s total, and reporting "error" if they haven't
 * shown up by 10s (while still watching for a late arrival).
 */
export function useCountUpStats(real: CatalogCounts | null): { values: CatalogCounts; phase: CountUpPhase } {
  const [values, setValues] = useState<CatalogCounts>(zeroCounts());
  const [phase, setPhase] = useState<CountUpPhase>("animating");

  const realRef = useRef(real);
  useEffect(() => {
    realRef.current = real;
  }, [real]);

  useEffect(() => {
    const start = performance.now();
    let rafId: number;
    let local: "fake" | "converging" | "error" | "done" = "fake";
    let convergeFrom = zeroCounts();
    let convergeStartElapsed = 0;
    let convergeEndElapsed = 0;
    let frozen = zeroCounts();

    function startConverging(elapsed: number, from: CatalogCounts, endElapsed: number) {
      convergeFrom = from;
      convergeStartElapsed = elapsed;
      convergeEndElapsed = endElapsed;
      local = "converging";
    }

    function tick(now: number) {
      // Clamp: rAF's frame timestamp can occasionally precede the `start` capture (StrictMode
      // double-invoke, timer quantization), which would otherwise yield a negative eased value.
      const elapsed = Math.max(0, now - start);
      const currentReal = realRef.current;

      if (local === "fake") {
        if (currentReal) {
          startConverging(elapsed, fakeAt(elapsed), Math.min(Math.max(elapsed + FINISH_MS, MIN_TOTAL_MS), MAX_TOTAL_MS));
        } else if (elapsed >= MAX_TOTAL_MS) {
          frozen = fakeAt(elapsed);
          setValues(frozen);
          setPhase("error");
          local = "error";
        } else {
          setValues(fakeAt(elapsed));
        }
      } else if (local === "error") {
        if (currentReal) {
          startConverging(elapsed, frozen, elapsed + LATE_ARRIVAL_MS);
        }
      }

      if (local === "converging" && currentReal) {
        const span = Math.max(convergeEndElapsed - convergeStartElapsed, 1);
        const frac = Math.min((elapsed - convergeStartElapsed) / span, 1);
        if (frac >= 1) {
          setValues(currentReal);
          setPhase("done");
          local = "done";
        } else {
          setValues(lerp(convergeFrom, currentReal, easeOutCubic(frac)));
          setPhase("animating");
        }
      }

      if (local !== "done") rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return { values, phase };
}
