import { Outlet } from "react-router-dom";
import AnnouncementBar from "./AnnouncementBar";
import Footer from "./Footer";
import Nav from "./Nav";

/**
 * tablepro.app's real frame (resources/js/layouts/landing-layout.tsx): fixed
 * 2.5rem gutter columns flanking a centered 80rem column, `justify-center`ed
 * so the whole track sits as an island on very wide viewports rather than
 * stretching a border to the edge of the screen. A second, inner rule pair
 * bounds the max-w-7xl content rail itself. Both pairs use `row-span-full`
 * (grid-row: 1 / -1, which needs the two explicit rows below to mean
 * anything) so the lines run past <main> and down the side of the footer.
 */
export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-black text-zinc-100 antialiased">
      <AnnouncementBar />
      <Nav />
      <div className="grid flex-1 grid-cols-1 grid-rows-[1fr_auto] justify-center overflow-x-hidden [--gutter-width:2.5rem] md:-mx-4 md:grid-cols-[var(--gutter-width)_minmax(0,80rem)_var(--gutter-width)] lg:mx-0">
        <div
          aria-hidden="true"
          className="col-start-1 row-span-full row-start-1 hidden border-x border-rule md:block"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none z-10 col-start-1 row-span-full row-start-1 mx-auto w-full max-w-7xl px-4 sm:px-6 md:col-start-2 lg:px-8"
        >
          <div className="h-full border-x border-rule" />
        </div>

        <main className="relative col-start-1 row-start-1 md:col-start-2">
          <Outlet />
        </main>

        <div className="col-start-1 row-start-2 md:col-start-2">
          <Footer />
        </div>

        <div
          aria-hidden="true"
          className="row-span-full row-start-1 hidden border-x border-rule md:col-start-3 md:block"
        />
      </div>
    </div>
  );
}

