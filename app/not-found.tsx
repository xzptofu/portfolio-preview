import type { Metadata } from "next";
import { sitePath } from "./site-path";

export const metadata: Metadata = { title: "Page not found — Zhipan Xu" };

export default function NotFound() {
  return (
    <main className="notice">
      <h1>Nothing out here but sky</h1>
      <p>There is no page at this address. <a href={sitePath("/")}>Back to the islands</a></p>
    </main>
  );
}
