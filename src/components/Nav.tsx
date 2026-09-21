import { useState } from "react";
import { NavLink } from "react-router-dom";
import LogoMark from "./LogoMark";
import MobileNav from "./MobileNav";
import { buttonClasses } from "./ui/Button";

const navLinkClasses = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-2 text-sm transition-colors ${isActive ? "text-white" : "text-zinc-400 hover:text-white"}`;

const navLinks = [
  { href: "/", label: "Search" },
  { href: "/stats", label: "Stats" },
  { href: "/api-docs", label: "API docs" },
];

/**
 * Sticky (not fixed) header matching tablepro.app's `landing/header.tsx`
 * structure: logo left, nav links + primary pill button right, hamburger +
 * MobileNav below md. Sticky rather than fixed avoids needing a
 * `--banner-h`-style padding hack on <main> since the announcement bar
 * above it is already in normal flow.
 */
export default function Nav() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-rule bg-black/50 backdrop-blur-2xl">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <NavLink to="/" className="flex items-center gap-2.5">
            <LogoMark className="h-7 w-7" />
            <span className="text-lg font-semibold text-white">Sing! Lyrics</span>
          </NavLink>

          <div className="hidden items-center gap-1 md:flex">
            <NavLink to="/" end className={navLinkClasses}>
              Search
            </NavLink>
            <NavLink to="/stats" className={navLinkClasses}>
              Stats
            </NavLink>
            <NavLink
              to="/api-docs"
              className={({ isActive }) =>
                `ml-2 ${buttonClasses("primary", "sm", isActive ? "opacity-90" : "")}`
              }
            >
              API docs
            </NavLink>
          </div>

          <div className="flex items-center gap-1 md:hidden">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="rounded-lg p-2 text-zinc-400 transition-colors hover:text-white"
              aria-label="Open menu"
            >
              <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </nav>
      </header>

      <MobileNav isOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} navLinks={navLinks} />
    </>
  );
}

