import type { ReactNode } from "react";
import Citation from "./components/citation";
import PaperChart from "./components/paper-chart";
import PynolDiagram from "./components/pynol-diagram";
import { items, tags, type Item } from "./interactive-projects";
import Scene from "./night-light/start";
import { academicLinks, education, experiences, profile, publication, sections } from "./portfolio";
import { sitePath } from "./site-path";
import "./night-light/home.css";

type SectionId = (typeof sections)[number]["id"];

const VT = <i>V<sub>T</sub></i>, bound = <><i>T</i><sup>2/3</sup>({VT} + 1)<sup>1/3</sup></>;
const demo = sitePath("/fun-projects/not-my-fault-demo.jpg");

// What an item has beyond its text: a fuller byline, a figure, things to unfold.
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
  pynol: { figure: <PynolDiagram /> },
  daycue: {
    figure: (
      <figure className="film">
        <video src={sitePath("/daycue/demo.mp4")} poster={sitePath("/daycue/demo.webp")} width="1440" height="1008" preload="none" muted loop playsInline controls aria-label="Daycue in use, with sample data: the daily brief lists an email from a friend asking to book a table for Friday. Add task, then Confirm and add, puts it at the top of the tasks for today." />
        <button type="button" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path className="pause" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /><path className="play" d="M8 5l11 7-11 7z" /></svg></button>
      </figure>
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

// A section of the page, beside the island the camera has flown to.
function Part({ id, children }: { id: SectionId; children: ReactNode }) {
  const { title } = sections.find((section) => section.id === id)!;
  return (
    <section className="part" id={id} aria-labelledby={`${id}-title`}>
      <div className="text">
        <h2 id={`${id}-title`}>{title}</h2>
        {children}
      </div>
    </section>
  );
}

// The scene shows each research item as a star and each project as a lantern.
function ItemList({ section }: { section: Item["section"] }) {
  const beacon = section === "research" ? "data-star" : "data-lantern";
  return items.filter((item) => item.section === section).map((item) => {
    const { byline = item.meta, figure, more } = extras[item.id] ?? {};
    return (
      <article key={item.id} id={item.id} {...{ [beacon]: item.mark }}>
        <div className="titled"><h3>{item.title}</h3><span className={`tag ${item.tag}`}>{tags[item.tag]}</span></div>
        <p className="byline">{byline}</p>
        <p>{item.summary}</p>
        {(item.links.length > 0 || more) && <div className="links">{item.links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}{more}</div>}
        {figure}
      </article>
    );
  });
}

function Dated({ title, period, children }: { title: string; period: string; children: ReactNode }) {
  return (
    <article>
      <div className="when"><h3>{title}</h3><span>{period}</span></div>
      {children}
    </article>
  );
}

export default function Home() {
  const painted = `<style>.sky{background-image:url(${sitePath("/night-light/front.webp")}),url(${sitePath("/night-light/back.webp")})!important}</style>`;
  return (
    <>
      <noscript dangerouslySetInnerHTML={{ __html: painted }} />
      <div className="sky" aria-hidden="true"><canvas id="world" /></div>
      <div id="labels" aria-hidden="true" />
      <div className="card" aria-hidden="true" />
      <div className="cover" aria-hidden="true">
        <div className="name">
          <div>{profile.name}</div>
        </div>
      </div>
      <header>
        <a className="brand" href="#">{profile.name}</a>
        <nav aria-label="Main">
          {sections.map(({ id, title }) => <a key={id} href={`#${id}`}>{title}</a>)}
          <a href={profile.cv}>Résumé</a>
        </nav>
      </header>
      <button className="view" type="button">See all the islands</button>
      <main>
        <div className="reading">
          <section className="part" id="about" aria-labelledby="about-title">
            <div className="text">
              <img className="portrait" src={profile.portrait} width="338" height="336" alt={profile.name} />
              <h1 id="about-title">{profile.name} <span lang="zh">{profile.chineseName}</span></h1>
              <p>I am a graduate student in <a href={academicLinks.department}>Electrical Engineering and Computer Sciences</a> at <a href={academicLinks.berkeley}>UC Berkeley</a>.</p>
              <p>Previously, I received my B.S. from the <a href={academicLinks.nanjingCS}>School of Computer Science</a>, <a href={academicLinks.nanjing}>Nanjing University</a>, where I was very fortunate to be advised by <a className="whole" href={academicLinks.advisor}>Prof. Lijun Zhang</a> in the <a href={academicLinks.lab}>LAMDA</a> Group, led by <a className="whole" href={academicLinks.labLead}>Prof. Zhi-Hua Zhou</a>.</p>
              <p>My research focuses on online learning, robotics, <span className="whole">LLM agents</span>, and AI for finance.</p>
              <div className="links">
                <a href={`mailto:${profile.email}`}>{profile.email}</a>
                <a href={profile.cv}>Résumé</a>
                <a href={profile.scholar}>Google Scholar</a>
                <a href={profile.github}>GitHub</a>
              </div>
            </div>
          </section>

          <Part id="research">
            <ItemList section="research" />
          </Part>

          <Part id="experience">
            {experiences.map((job) => (
              <Dated key={job.organization} title={job.organization} period={job.period}>
                <p className="byline">{job.role}</p>
                <p>{job.summary}</p>
              </Dated>
            ))}
            <h2 id="education">Education</h2>
            {education.map((school) => (
              <Dated key={school.name} title={school.name} period={school.period}>
                <p className="byline">{school.degree}<br />{school.note}</p>
              </Dated>
            ))}
          </Part>

          <Part id="projects">
            <ItemList section="projects" />
          </Part>

          <Part id="contact">
            <p>Find my research, code, résumé, or send me an email.</p>
            <ul>
              <li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
              <li><a href={profile.scholar}>Google Scholar</a></li>
              <li><a href={profile.github}>GitHub</a></li>
              <li><a href={profile.linkedin}>LinkedIn</a></li>
              <li><a href={profile.cv}>Résumé (PDF)</a></li>
            </ul>
          </Part>
        </div>
      </main>
      <Scene />
    </>
  );
}
