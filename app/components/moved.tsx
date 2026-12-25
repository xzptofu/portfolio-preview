"use client";

import { useEffect, type ReactNode } from "react";

// GitHub Pages cannot redirect, so an old address forwards itself, keeping the part after #.
export default function Moved({ to, children }: { to: string; children: ReactNode }) {
  useEffect(() => { window.location.replace(to.includes("#") ? to : to + window.location.hash); }, [to]);
  return (
    <main className="notice">
      <meta httpEquiv="refresh" content={`3;url=${to}`} />
      <h1>This page has moved</h1>
      <p><a href={to}>{children}</a></p>
    </main>
  );
}
