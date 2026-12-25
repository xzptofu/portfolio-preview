import type { Metadata } from "next";
import Citation from "../components/citation";
import DetailPage from "../components/detail-page";
import PaperChart from "../components/paper-chart";
import { publication } from "../portfolio";
import { sitePath } from "../site-path";

export const metadata: Metadata = {
  title: "Research — Zhipan Xu",
  description: "Research by Zhipan Xu: online non-convex learning in dynamic environments (NeurIPS 2024), safe robotic manipulation, and the PyNOL toolkit.",
};

const figures = {
  "online-learning": <><PaperChart /><Citation text={publication.citation} /></>,
  "safe-manipulation": <figure><img src={sitePath("/night-light/robot-arm.webp")} width="1200" height="800" loading="lazy" alt="" /></figure>,
  pynol: (
    <figure>
      <div className="on-white"><img src={sitePath("/research/pynol-architecture.png")} width="1783" height="842" loading="lazy" alt="PyNOL consists of a learner, built from base, meta, schedule and specification modules, and an environment, built from a domain and a loss function." /></div>
      <figcaption>The structure of PyNOL, from the <a href="https://github.com/xzptofu/PyNOL/blob/xzp/docs/_static/figures/PyNOL_structure.png">project’s own documentation</a>.</figcaption>
    </figure>
  ),
};

export default function ResearchPage() {
  return <DetailPage section="research" lead="My research focuses on learning in dynamic environments." figures={figures} />;
}
