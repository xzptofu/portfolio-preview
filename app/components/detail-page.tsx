import type { ReactNode } from "react";
import { items, type Item } from "../interactive-projects";
import { profile, sections } from "../portfolio";
import { sitePath } from "../site-path";
import Results from "./results";
import "./detail-page.css";

// Research and projects have pages of their own; the other sections live on the homepage.
const address = (id: string) => sitePath(id === "research" || id === "projects" ? `/${id}/` : `/#${id}`);

export default function DetailPage({ section, lead, figures }: { section: Item["section"]; lead: ReactNode; figures: Record<string, ReactNode> }) {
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
        <div className="hero">
          <img src={sitePath(`/night-light/${section}.webp`)} width="2000" height="800" alt="" fetchPriority="high" />
          <div>
            <h1>{sections[at].title}</h1>
            <p>{lead}</p>
          </div>
        </div>
        {items.filter((item) => item.section === section).map((item) => (
          <article key={item.id} id={item.id} aria-labelledby={`${item.id}-title`}>
            <div className="about">
              <h2 id={`${item.id}-title`}>{item.fullTitle ?? item.title}</h2>
              <p className="meta">{item.meta}</p>
              {item.links.length > 0 && <p className="links">{item.links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}</p>}
            </div>
            <div className="body">
              <p className="summary">{item.summary}</p>
              {item.details}
              {item.results && <Results results={item.results} />}
              {figures[item.id]}
            </div>
          </article>
        ))}
      </main>
      <footer>
        <a href={sitePath("/")}>Back to the islands</a>
        <a href={address(next.id)}>Next: {next.title}</a>
      </footer>
    </div>
  );
}
