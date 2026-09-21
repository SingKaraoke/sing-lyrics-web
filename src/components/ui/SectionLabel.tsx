import type { ReactNode } from "react";

/** The mono uppercase eyebrow that opens a section - tablepro.app's `ui/section-label.tsx`. */
export default function SectionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={`font-mono text-xs font-semibold tracking-widest text-accent uppercase ${className ?? ""}`}>
      {children}
    </p>
  );
}
