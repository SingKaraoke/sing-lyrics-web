import { useCallback, useEffect, useRef } from "react";
import LogoMark from "./LogoMark";
import Button from "./ui/Button";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  navLinks: { href: string; label: string }[];
}

/** Full-screen mobile nav overlay - tablepro.app's `landing/mobile-nav.tsx`, trimmed to what this site needs. */
export default function MobileNav({ isOpen, onClose, navLinks }: Props) {
  const navRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab" || !navRef.current) return;
      const focusable = navRef.current.querySelectorAll<HTMLElement>('a[href], button, [tabindex]:not([tabindex="-1"])');
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    },
    [onClose],
  );

  useEffect(() => {
    if (!isOpen) return;
    const scrollY = window.scrollY;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.addEventListener("keydown", handleKeyDown);
    closeButtonRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.left = "";
      document.body.style.right = "";
      window.scrollTo(0, scrollY);
      opener?.focus();
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  return (
    <div
      ref={navRef}
      role="dialog"
      aria-modal="true"
      aria-label="Navigation menu"
      className="fixed inset-0 z-[60] flex flex-col bg-black/95 backdrop-blur-xl md:hidden"
    >
      <div className="flex h-16 shrink-0 items-center justify-between px-4">
        <a href="/" onClick={onClose} className="flex items-center gap-2.5">
          <LogoMark className="h-7 w-7" />
          <span className="text-lg font-semibold text-white">Sing! Lyrics</span>
        </a>
        <button
          ref={closeButtonRef}
          onClick={onClose}
          className="rounded-lg p-2 text-zinc-400 transition-colors hover:text-white"
          aria-label="Close menu"
        >
          <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <nav className="flex flex-1 flex-col items-center justify-center gap-5 pb-16">
        {navLinks.map((link) => (
          <a
            key={link.href}
            href={link.href}
            onClick={onClose}
            className="text-lg font-medium text-white transition-colors hover:text-accent"
          >
            {link.label}
          </a>
        ))}
        <div className="my-1 h-px w-12 bg-white/10" />
        <Button href="/api-docs" size="lg" onClick={onClose}>
          API docs
        </Button>
      </nav>
    </div>
  );
}
