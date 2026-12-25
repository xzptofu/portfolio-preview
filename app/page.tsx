import type { ReactNode } from "react";
import { items, type Item } from "./interactive-projects";
import Scene from "./night-light/start";
import Biography from "./components/biography";
import { experiences, profile, sections } from "./portfolio";
import { sitePath } from "./site-path";
import "./night-light/home.css";

type SectionId = (typeof sections)[number]["id"];

// A short look at one section, beside its island. The last line leads to the same
// section of the full profile, or on to the next island.
function Panel({ id, children }: { id: SectionId; children: ReactNode }) {
  const at = sections.findIndex((section) => section.id === id), { title, note, side } = sections[at], next = sections[at + 1];
  return (
    <section className={`panel ${side}`} id={id} data-note={note} aria-labelledby={`${id}-title`}>
      <a className="close" href="#" aria-label="Close">×</a>
      <h2 id={`${id}-title`} tabIndex={-1}>{title}</h2>
      {children}
      <p className="next">
        <a href={sitePath(`/profile/#${id}`)}>Full profile</a>
        {next && <a href={`#${next.id}`}>Next: {next.title}</a>}
      </p>
    </section>
  );
}

// The scene shows each research item as a star and each project as a lantern.
function ItemList({ section }: { section: Item["section"] }) {
  const beacon = section === "research" ? "data-star" : "data-lantern";
  return items.filter((item) => item.section === section).map((item) => (
    <article key={item.id} id={item.id} {...{ [beacon]: item.mark }}>
      <h3><a href={sitePath(`/profile/#${item.id}`)}>{item.title}</a></h3>
      <p className="meta">{item.meta}</p>
      <p>{item.brief}</p>
    </article>
  ));
}

export default function Home() {
  const painted = `<style>body{background-image:url(${sitePath("/night-light/front.webp")}),url(${sitePath("/night-light/back.webp")})!important}</style>`;
  return (
    <>
      <noscript dangerouslySetInnerHTML={{ __html: painted }} />
      <canvas id="world" aria-hidden="true" />
      <header>
        <a className="brand" href="#">{profile.name}</a>
        <nav aria-label="Main">
          {sections.map(({ id, title }) => <a key={id} href={`#${id}`}>{title}</a>)}
          <a className="full" href={sitePath("/profile/")}>Full profile</a>
          <a href={profile.cv}>Résumé</a>
        </nav>
      </header>
      <div id="labels" aria-hidden="true" />
      <main>
        <div className="name">
          <h1>{profile.name}</h1>
          <p>Graduate student at UC Berkeley.<br />My research focuses on learning in dynamic environments.</p>
          <p className="proof">NeurIPS 2024 · BAIR · EvoQuant</p>
          <p className="proof"><a href={sitePath("/profile/")}>Full profile</a></p>
        </div>

        <Panel id="about">
          <img className="portrait" src={profile.portrait} width="112" height="112" alt={profile.name} />
          <Biography />
        </Panel>

        <Panel id="research">
          <ItemList section="research" />
        </Panel>

        <Panel id="projects">
          <ItemList section="projects" />
        </Panel>

        <Panel id="experience">
          {experiences.map((job) => (
            <article key={job.organization}>
              <h3>{job.organization}</h3>
              <p className="meta">{job.role} · <span>{job.period}</span></p>
              <p>{job.brief}</p>
            </article>
          ))}
        </Panel>

        <Panel id="contact">
          <ul>
            <li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
            <li><a href={profile.scholar}>Google Scholar</a></li>
            <li><a href={profile.github}>GitHub</a></li>
            <li><a href={profile.linkedin}>LinkedIn</a></li>
            <li><a href={profile.cv}>Résumé (PDF)</a></li>
          </ul>
        </Panel>
      </main>
      <Scene />
    </>
  );
}
