/**
 * A hairline rule that bleeds past its container on both sides, full
 * viewport width - tablepro.app's `ui/full-line.tsx`. Relies on
 * `overflow-x-hidden` somewhere up the tree (set on Layout's root).
 *
 * `rule-numbered` (see index.css) prints a running ordinal in the right
 * gutter at lg+; `relative` is load-bearing so that pseudo-element positions
 * against this line rather than the nearest positioned ancestor.
 */
export function FullLine({ className }: { className?: string }) {
  return (
    <div
      className={`rule-numbered relative -ml-[100vw] h-px w-[200vw] bg-rule ${className ?? ""}`}
      aria-hidden="true"
    />
  );
}

/**
 * A FullLine carrying a short accent tick, used once per section on the
 * label rule so the eyebrow reads as a mark on a ruler. The tick starts at
 * `100vw + 1rem` (the container's base padding) so it lines up with a
 * `px-4`-indented section label rather than the bleed edge.
 */
export function AccentLine() {
  return (
    <div className="rule-numbered relative -ml-[100vw] h-px w-[200vw] bg-rule" aria-hidden="true">
      <div className="absolute h-px w-8 bg-accent" style={{ left: "calc(100vw + 1rem)" }} />
    </div>
  );
}

export default FullLine;
