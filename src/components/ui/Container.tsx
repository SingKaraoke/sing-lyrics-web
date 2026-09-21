import type { ReactNode } from "react";

type Width = "full" | "lg" | "md" | "sm";

const widthMap: Record<Width, string> = {
  full: "max-w-7xl",
  lg: "max-w-5xl",
  md: "max-w-3xl",
  sm: "max-w-xl",
};

interface ContainerProps {
  width?: Width;
  className?: string;
  children: ReactNode;
}

/**
 * `rule-inset-host` publishes this padding as `--rule-inset` so any
 * `FullLine`/`AccentLine` nested inside can position its ruler ordinal
 * flush with this same edge - tablepro.app's `ui/container.tsx`.
 */
export default function Container({ width = "full", className, children }: ContainerProps) {
  return (
    <div className={`rule-inset-host mx-auto px-4 sm:px-6 lg:px-8 ${widthMap[width]} ${className ?? ""}`}>
      {children}
    </div>
  );
}
