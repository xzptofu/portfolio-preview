"use client";

import { useEffect, type ReactNode } from "react";
import { sitePath } from "../site-path";

// Parts of the earlier projects page.
const PARTS: Record<string, string> = { "topic-learning": "research", "topic-robotics": "safe-manipulation", "topic-signals": "earnings-calls", "topic-software": "not-my-fault" };

// GitHub Pages cannot redirect, so an old address forwards itself to the same part of the full profile.
export default function Moved({ section, children }: { section: string; children: ReactNode }) {
  const page = sitePath("/profile/");
  useEffect(() => {
    const part = window.location.hash.slice(1);
    window.location.replace(`${page}#${PARTS[part] ?? (part || section)}`);
  }, [page, section]);
  return (
    <main className="notice">
      <meta httpEquiv="refresh" content={`3;url=${page}#${section}`} />
      <h1>This page has moved</h1>
      <p><a href={`${page}#${section}`}>{children}</a></p>
    </main>
  );
}
