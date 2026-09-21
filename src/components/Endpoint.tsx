import type { ReactNode } from "react";

interface EndpointProps {
  method: "GET";
  path: string;
  description: ReactNode;
  children?: ReactNode;
}

export default function Endpoint({ method, path, description, children }: EndpointProps) {
  return (
    <section className="border-t border-white/8 py-10 first:border-t-0 first:pt-0">
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <span className="rounded-md bg-accent/15 px-2.5 py-1 font-mono text-xs font-bold tracking-wide text-accent">
          {method}
        </span>
        <code className="text-base text-white">{path}</code>
      </div>
      <p className="mb-5 max-w-2xl text-zinc-400">{description}</p>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  );
}
