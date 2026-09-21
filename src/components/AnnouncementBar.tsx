import { useState } from "react";

export default function AnnouncementBar() {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;

  return (
    <div className="flex items-center justify-between gap-4 bg-accent px-4 py-2.5 text-sm font-medium text-black sm:px-6">
      <p className="truncate">Free, public, read-only lyrics API. No signup required.</p>
      <div className="flex shrink-0 items-center gap-4">
        <a href="/api-docs" className="underline decoration-black/40 underline-offset-2 hover:decoration-black">
          View the docs &rarr;
        </a>
        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label="Dismiss announcement"
          className="text-black/70 hover:text-black"
        >
          &times;
        </button>
      </div>
    </div>
  );
}
