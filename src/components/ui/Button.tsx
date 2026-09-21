import type { ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-accent text-black hover:opacity-90",
  secondary: "border border-rule text-white",
  ghost: "text-zinc-400 hover:text-white",
};

const sizes: Record<Size, string> = {
  sm: "px-5 py-2.5 text-sm",
  md: "px-6 py-3 text-sm",
  lg: "px-6 py-3 text-base",
};

/** Exported so call sites that can't render <Button> (e.g. a plain <a>) can still get the exact class list. */
export function buttonClasses(variant: Variant = "primary", size: Size = "md", className?: string): string {
  return `inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-opacity duration-150 ease-out ${variants[variant]} ${sizes[size]} ${className ?? ""}`;
}

interface ButtonProps {
  variant?: Variant;
  size?: Size;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  className?: string;
  children: ReactNode;
}

/** Pill button primitive - tablepro.app's `ui/button.tsx`. One shape, three variants, three sizes, used everywhere. */
export default function Button({
  variant = "primary",
  size = "md",
  href,
  target,
  rel,
  onClick,
  type = "button",
  className,
  children,
}: ButtonProps) {
  const classes = buttonClasses(variant, size, className);

  if (href) {
    return (
      <a href={href} target={target} rel={rel} onClick={onClick} className={classes}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} onClick={onClick} className={classes}>
      {children}
    </button>
  );
}
