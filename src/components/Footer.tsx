import { Link } from "react-router-dom";
import LogoMark from "./LogoMark";
import Container from "./ui/Container";
import { FullLine } from "./ui/FullLine";

const columns = [
  {
    title: "Product",
    links: [
      { label: "Search", href: "/" },
      { label: "Stats", href: "/stats" },
      { label: "API docs", href: "/api-docs" },
    ],
  },
  {
    title: "About",
    links: [{ label: "Sing! karaoke apps", href: "/" }],
  },
];

/** Rebuilt on tablepro.app's `landing/footer.tsx`: FullLine-separated rows, a bordered link-column grid, a copyright row, and a giant wordmark - no newsletter/pricing rows, which don't apply to a free read-only API. */
export default function Footer() {
  return (
    <footer className="text-sm/loose" role="contentinfo">
      <div className="h-12 sm:h-16 lg:h-24" />

      <FullLine />
      <Container>
        <div className="px-4 py-6 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <LogoMark className="h-7 w-7" />
            <span className="text-base font-semibold text-white">Sing! Lyrics</span>
          </Link>
          <p className="mt-3 max-w-sm text-zinc-500">
            A companion project for the Sing! karaoke apps: a free, read-only API for searching
            tracks and downloading synced lyrics.
          </p>
        </div>
      </Container>

      <FullLine />
      <Container>
        <div className="grid grid-cols-2 sm:grid-cols-2">
          {columns.map((col, colIndex) => (
            <div
              key={col.title}
              className={`border-rule p-6 sm:p-8 ${colIndex === 0 ? "border-r" : ""}`}
            >
              <h3 className="font-semibold text-white">{col.title}</h3>
              <ul className="mt-4 grid gap-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.href} className="text-zinc-500 hover:text-white hover:underline">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Container>
      <FullLine />

      <Container>
        <p className="px-4 py-6 text-zinc-500">
          &copy; {new Date().getFullYear()} Sing! Lyrics. Free and read-only. No account or API key required.
        </p>
      </Container>
      <FullLine />

      <div className="mx-auto max-w-7xl overflow-hidden leading-[0]" aria-hidden="true">
        <svg
          className="block aspect-[787/144] w-full text-accent"
          width="787"
          height="144"
          viewBox="0 0 787 144"
          preserveAspectRatio="none"
          fill="currentColor"
        >
          <text
            x="50%"
            y="141"
            textAnchor="middle"
            fontSize="140"
            fontWeight="900"
            letterSpacing="-6"
            fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
          >
            Sing! Lyrics
          </text>
        </svg>
      </div>
    </footer>
  );
}

