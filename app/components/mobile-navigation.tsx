"use client";

import type { ReactNode } from "react";
import s from "./interactive-world-prototype.module.css";

export default function MobileNavigation({ children }: { children: ReactNode }) {
  return (
    <details
      className={s.mobileNavigation}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && event.currentTarget.open) {
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }
      }}
      onClick={(event) => {
        if (event.target instanceof Element && event.target.closest("a")) event.currentTarget.open = false;
      }}
    >
      <summary aria-label="Main navigation">
        <span className={s.menuIcon} aria-hidden="true" />
      </summary>
      <nav aria-label="Main navigation">{children}</nav>
    </details>
  );
}
