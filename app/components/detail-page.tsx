import type { Viewport } from "next";
import type { ReactNode } from "react";
import { items } from "../interactive-projects";
import { profile, sections } from "../portfolio";
import { sitePath } from "../site-path";
import "./detail-page.css";

// Research and projects have pages of their own; the other sections live on the homepage.
const address = (id: string) => sitePath(id === "research" || id === "projects" ? `/${id}/` : `/#${id}`);

export const viewport: Viewport = { themeColor: "#ffffff" };

// One entry in a list: heading, who and where, links, description, and a small figure beside it.
export function Entry({ id, byline, more, figure }: { id: string; byline?: ReactNode; more?: ReactNode; figure?: ReactNode }) {
  const item = items.find((candidate) => candidate.id === id)!;
  return (
    <article id={id} aria-labelledby={`${id}-title`} className={figure ? "with-figure" : undefined}>
      <div>
        <h3 id={`${id}-title`}>{item.fullTitle ?? item.title}</h3>
        {byline ?? <p className="byline">{item.meta}</p>}
        <p>{item.description}</p>
        {(item.links.length > 0 || more) && <div className="links">{item.links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}{more}</div>}
      </div>
      {figure}
    </article>
  );
}

export default function DetailPage({ section, intro, children }: { section: "research" | "projects"; intro: ReactNode; children: ReactNode }) {
  const at = sections.findIndex(({ id }) => id === section), next = sections[at + 1];
  return (
    <div className="detail-page">
      <header>
        <a className="brand" href={sitePath("/")}>{profile.name}</a>
        <nav aria-label="Main">
          {sections.map(({ id, title }) => <a key={id} href={address(id)} aria-current={id === section ? "page" : undefined}>{title}</a>)}
          <a href={profile.cv}>Résumé</a>
        </nav>
      </header>
      <main>
        <h1>{sections[at].title}</h1>
        <p className="intro">{intro}</p>
        {children}
      </main>
      <footer>
        <a href={sitePath("/")}>Home</a>
        <a href={address(next.id)}>Next: {next.title}</a>
      </footer>
    </div>
  );
}
