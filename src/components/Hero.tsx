import type { ReactNode } from "react";
import Container from "./ui/Container";
import { AccentLine, FullLine } from "./ui/FullLine";
import SectionLabel from "./ui/SectionLabel";

interface HeroProps {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
}

/**
 * Page-header block, rebuilt on tablepro.app's own hero rhythm
 * (`landing/hero.tsx`): one FullLine per boundary between an eyebrow, a
 * heading, a description and an optional extra row, instead of one bare
 * spacer stack.
 */
export default function Hero({ eyebrow, title, description, children }: HeroProps) {
  return (
    <section>
      <div className="h-16 sm:h-24 lg:h-20" />
      <Container>
        <AccentLine />
        <SectionLabel className="px-4 py-3">{eyebrow}</SectionLabel>
        <FullLine />
        <h1 className="px-4 py-5 text-4xl font-bold text-pretty text-white sm:py-7 sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        {description && (
          <>
            <FullLine />
            <p className="max-w-[58ch] px-4 py-5 text-lg text-zinc-400 text-pretty sm:py-6">{description}</p>
          </>
        )}
        {children && (
          <>
            <FullLine />
            <div className="px-4 py-5">{children}</div>
          </>
        )}
        <FullLine />
      </Container>
      <div className="h-8 sm:h-10 lg:h-14" />
    </section>
  );
}

