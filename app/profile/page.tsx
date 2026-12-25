import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Biography from "../components/biography";
import Citation from "../components/citation";
import PaperChart from "../components/paper-chart";
import Results from "../components/results";
import { items, type Item } from "../interactive-projects";
import { education, experiences, profile, publication } from "../portfolio";
import { sitePath } from "../site-path";
import "./profile.css";

export const viewport: Viewport = { themeColor: "#ffffff" };
export const metadata: Metadata = {
  title: "Zhipan Xu — Full profile",
  description: "Zhipan Xu’s research, projects, experience and education on one page.",
};

const VT = <i>V<sub>T</sub></i>, bound = <><i>T</i><sup>2/3</sup>({VT} + 1)<sup>1/3</sup></>;
const demo = sitePath("/fun-projects/not-my-fault-demo.jpg");

// What an item has here beyond its text: a fuller byline, a small figure, things to unfold.
const extras: Record<string, { byline?: ReactNode; figure?: ReactNode; more?: ReactNode }> = {
  "online-learning": {
    byline: <><strong>Zhipan Xu</strong> and Lijun Zhang<br /><cite>Advances in Neural Information Processing Systems</cite> 37 <span>(NeurIPS 2024)</span>, <span>51930–51962</span></>,
    figure: <PaperChart />,
    more: <>
      <details>
        <summary>Abstract</summary>
        <p>This paper considers the problem of online learning with non-convex loss functions in dynamic environments. Recently, Suggala and Netrapalli [2020] demonstrated that follow the perturbed leader (FTPL) can achieve optimal regret for non-convex losses, but their results are limited to static environments. In this research, we examine dynamic environments and choose <em>dynamic regret</em> and <em>adaptive regret</em> to measure the performance. First, we propose an algorithm named FTPL-D by restarting FTPL periodically and establish <i>O</i>({bound}) dynamic regret with the prior knowledge of {VT}, which is the variation of loss functions. In the case that {VT} is unknown, we run multiple FTPL-D with different restarting parameters as experts and use a meta-algorithm to track the best one on the fly. To address the challenge of non-convexity, we utilize randomized sampling in the process of tracking experts. Next, we present a novel algorithm called FTPL-A that dynamically maintains a group of FTPL experts and combines them with an advanced meta-algorithm to obtain <i>O</i>(√(<i>τ</i> log <i>T</i>)) adaptive regret for any interval of length <i>τ</i>. Moreover, we demonstrate that FTPL-A also attains an <i>Õ</i>({bound}) dynamic regret bound. Finally, we discuss the application to online constrained meta-learning and conduct experiments to verify the effectiveness of our methods.</p>
      </details>
      <Citation text={publication.citation} />
    </>,
  },
  pynol: {
    more: (
      <details>
        <summary>Architecture</summary>
        <img src={sitePath("/research/pynol-architecture.png")} width="1783" height="842" loading="lazy" alt="PyNOL consists of a learner, built from base, meta, schedule and specification modules, and an environment, built from a domain and a loss function." />
        <p>Original <a href="https://github.com/xzptofu/PyNOL/blob/xzp/docs/_static/figures/PyNOL_structure.png">PyNOL architecture diagram</a>.</p>
      </details>
    ),
  },
  "not-my-fault": {
    figure: (
      <figure>
        <a href={demo}><img src={demo} width="1920" height="882" loading="lazy" alt="The opening screen of Not My Fault: Judge Murphy, a dog, holds a gavel and a clipboard behind a judge’s bench, beside a button to upload a clip." /></a>
      </figure>
    ),
  },
};

function Entry({ item }: { item: Item }) {
  const { byline = item.meta, figure, more } = extras[item.id] ?? {};
  return (
    <article id={item.id} className={figure ? "with-figure" : undefined}>
      <div>
        <h3>{item.fullTitle ?? item.title}</h3>
        <p className="byline">{byline}</p>
        <p>{item.summary}</p>
        {item.results && <Results results={item.results} />}
        {(item.links.length > 0 || more) && <div className="links">{item.links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}{more}</div>}
      </div>
      {figure}
    </article>
  );
}

const list = (section: Item["section"]) => items.filter((item) => item.section === section).map((item) => <Entry key={item.id} item={item} />);

export default function Profile() {
  return (
    <div className="profile">
      <header>
        <a href={sitePath("/")}>Back to the islands</a>
        <nav aria-label="On this page">
          <a href="#research">Research</a>
          <a href="#projects">Projects</a>
          <a href="#experience">Experience</a>
          <a href="#education">Education</a>
        </nav>
      </header>
      <main>
        <section id="about" className="about">
          <div>
            <h1>{profile.name} <span lang="zh">{profile.chineseName}</span></h1>
            <Biography />
            <p className="links" id="contact">
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
              <a href={profile.scholar}>Google Scholar</a>
              <a href={profile.github}>GitHub</a>
              <a href={profile.linkedin}>LinkedIn</a>
              <a href={profile.cv}>Résumé</a>
            </p>
          </div>
          <img src={profile.portrait} width="338" height="336" alt={profile.name} />
        </section>
        <section id="research">
          <h2>Research</h2>
          <p className="intro">My research focuses on learning in dynamic environments. You can also find my publications on <a href={profile.scholar}>Google Scholar</a>.</p>
          {list("research")}
        </section>
        <section id="projects">
          <h2>Projects</h2>
          {list("projects")}
        </section>
        <section id="experience">
          <h2>Experience</h2>
          {experiences.map((job) => (
            <article key={job.organization}>
              <div className="when"><h3>{job.organization}</h3><span>{job.period}</span></div>
              <p className="byline">{job.role}</p>
              <p>{job.summary}</p>
            </article>
          ))}
        </section>
        <section id="education">
          <h2>Education</h2>
          {education.map((school) => (
            <article key={school.name}>
              <div className="when"><h3>{school.name}</h3><span>{school.period}</span></div>
              <p className="byline">{school.degree}<br />{school.note}</p>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
