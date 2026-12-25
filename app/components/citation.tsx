"use client";

import { useEffect, useRef, useState } from "react";

const messages = { idle: "", copied: "Copied", failed: "Copying is unavailable here. You can select the text above." };

export default function Citation({ text }: { text: string }) {
  const [status, setStatus] = useState<keyof typeof messages>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  async function copy() {
    if (timer.current) clearTimeout(timer.current);
    try { await navigator.clipboard.writeText(text); setStatus("copied"); }
    catch { setStatus("failed"); }
    timer.current = setTimeout(() => setStatus("idle"), 4000);
  }
  return (
    <details className="citation">
      <summary>Cite this paper</summary>
      <pre tabIndex={0} aria-label="BibTeX citation"><code>{text}</code></pre>
      <button type="button" onClick={copy}>Copy BibTeX</button>
      <span role="status">{messages[status]}</span>
    </details>
  );
}
