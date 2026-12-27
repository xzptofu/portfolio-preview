import type { Metadata } from "next";
import { profile } from "../portfolio";

export const metadata: Metadata = { title: "Résumé — Zhipan Xu" };

export default function Resume() {
  return (
    <main className="notice">
      <meta httpEquiv="refresh" content={`0;url=${profile.cv}`} />
      <h1>Résumé</h1>
      <p><a href={profile.cv}>Open the résumé (PDF)</a></p>
    </main>
  );
}
