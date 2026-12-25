import type { ReactNode } from "react";
import Results from "./components/results";
import { items, type Item } from "./interactive-projects";
import Scene from "./night-light/start";
import { academicLinks, education, experiences, profile, sections } from "./portfolio";
import { sitePath } from "./site-path";
import "./night-light/home.css";

type SectionId = (typeof sections)[number]["id"];

// A panel beside its island. The last line leads on to the next section.
function Panel({ id, children }: { id: SectionId; children: ReactNode }) {
  const at = sections.findIndex((section) => section.id === id), { title, note, side } = sections[at], next = sections[at + 1];
  return (
    <section className={`panel ${side}`} id={id} data-note={note} aria-labelledby={`${id}-title`}>
      <a className="close" href="#" aria-label="Close">×</a>
      <h2 id={`${id}-title`} tabIndex={-1}>{title}</h2>
      {children}
      {next && <p className="next"><a href={`#${next.id}`}>Next: {next.title}</a></p>}
    </section>
  );
}

// The scene shows each research item as a star and each project as a lantern.
function ItemList({ section }: { section: Item["section"] }) {
  const beacon = section === "research" ? "data-star" : "data-lantern";
  return items.filter((item) => item.section === section).map((item, i) => (
    <details key={item.id} id={item.id} name={section} open={i === 0} {...{ [beacon]: item.mark }}>
      <summary><h3>{item.title}</h3><span className="meta">{item.meta}</span></summary>
      <p>{item.summary}</p>
      {item.results && <Results results={item.results} />}
      {(item.links.length > 0 || item.details) && (
        <p className="links">
          {item.links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}
          {item.details && <a href={sitePath(`/${section}/#${item.id}`)}>Details and citation</a>}
        </p>
      )}
    </details>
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
          <a href={profile.cv}>Résumé</a>
        </nav>
      </header>
      <div id="labels" aria-hidden="true" />
      <main>
        <div className="name">
          <h1>{profile.name}</h1>
          <p>Graduate student at UC Berkeley.<br />My research focuses on learning in dynamic environments.</p>
          <p className="proof">NeurIPS 2024 · BAIR · EvoQuant</p>
        </div>

        <Panel id="about">
          <img className="portrait" src={profile.portrait} width="112" height="112" alt={profile.name} />
          <p>I am a graduate student in <a href={academicLinks.department}>Electrical Engineering and Computer Sciences</a> at <a href={academicLinks.berkeley}>UC Berkeley</a>.</p>
          <p>Previously, I received my B.S. from the <a href={academicLinks.nanjingCS}>School of Computer Science</a>, <a href={academicLinks.nanjing}>Nanjing University</a>, where I was very fortunate to be advised by <a href={academicLinks.advisor}>Prof. Lijun Zhang</a> in the <a href={academicLinks.lab}>LAMDA</a> Group, led by <a href={academicLinks.labLead}>Prof. Zhi-Hua Zhou</a>.</p>
          <h2 className="second">Education</h2>
          {education.map((school) => (
            <article key={school.name}>
              <h3>{school.name}</h3>
              <p className="meta">{school.degree}<br /><span>{school.period}</span> · {school.note}</p>
            </article>
          ))}
        </Panel>

        <Panel id="research">
          <ItemList section="research" />
          <p className="more"><a href={sitePath("/research/")}>All research in detail</a><a href={profile.scholar}>Google Scholar</a></p>
        </Panel>

        <Panel id="projects">
          <ItemList section="projects" />
          <p className="more"><a href={sitePath("/projects/")}>All projects in detail</a></p>
        </Panel>

        <Panel id="experience">
          {experiences.map((job) => (
            <article key={job.organization}>
              <h3>{job.organization}</h3>
              <p className="meta">{job.role} · <span>{job.period}</span></p>
              <p>{job.summary}</p>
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
