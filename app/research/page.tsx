import type { Metadata } from "next";
import Citation from "../components/citation";
import DetailPage, { Entry, viewport } from "../components/detail-page";
import PaperChart from "../components/paper-chart";
import { profile, publication } from "../portfolio";
import { sitePath } from "../site-path";

export { viewport };
export const metadata: Metadata = {
  title: "Research — Zhipan Xu",
  description: "Publications, ongoing research and open-source research software by Zhipan Xu.",
};

const VT = <i>V<sub>T</sub></i>, T23 = <><i>T</i><sup>2/3</sup>({VT} + 1)<sup>1/3</sup></>;

export default function ResearchPage() {
  return (
    <DetailPage section="research" intro={<>My research focuses on learning in dynamic environments. You can also find my publications on <a href={profile.scholar}>Google Scholar</a>.</>}>
      <section>
        <h2>Publications</h2>
        <Entry
          id="online-learning"
          byline={<p className="byline"><strong>Zhipan Xu</strong> and Lijun Zhang<br /><cite>Advances in Neural Information Processing Systems</cite> 37 <span>(NeurIPS 2024)</span>, <span>51930–51962</span></p>}
          figure={<PaperChart />}
          more={<>
            <details>
              <summary>Abstract</summary>
              <p>This paper considers the problem of online learning with non-convex loss functions in dynamic environments. Recently, Suggala and Netrapalli [2020] demonstrated that follow the perturbed leader (FTPL) can achieve optimal regret for non-convex losses, but their results are limited to static environments. In this research, we examine dynamic environments and choose <em>dynamic regret</em> and <em>adaptive regret</em> to measure the performance. First, we propose an algorithm named FTPL-D by restarting FTPL periodically and establish <i>O</i>({T23}) dynamic regret with the prior knowledge of {VT}, which is the variation of loss functions. In the case that {VT} is unknown, we run multiple FTPL-D with different restarting parameters as experts and use a meta-algorithm to track the best one on the fly. To address the challenge of non-convexity, we utilize randomized sampling in the process of tracking experts. Next, we present a novel algorithm called FTPL-A that dynamically maintains a group of FTPL experts and combines them with an advanced meta-algorithm to obtain <i>O</i>(√(<i>τ</i> log <i>T</i>)) adaptive regret for any interval of length <i>τ</i>. Moreover, we demonstrate that FTPL-A also attains an <i>Õ</i>({T23}) dynamic regret bound. Finally, we discuss the application to online constrained meta-learning and conduct experiments to verify the effectiveness of our methods.</p>
            </details>
            <Citation text={publication.citation} />
          </>}
        />
      </section>
      <section>
        <h2>In progress</h2>
        <Entry id="safe-manipulation" byline={<p className="byline">Berkeley Artificial Intelligence Research (BAIR)</p>} />
      </section>
      <section>
        <h2>Software</h2>
        <Entry id="pynol" more={
          <details>
            <summary>Architecture</summary>
            <img src={sitePath("/research/pynol-architecture.png")} width="1783" height="842" loading="lazy" alt="PyNOL consists of a learner, built from base, meta, schedule and specification modules, and an environment, built from a domain and a loss function." />
            <p>Original <a href="https://github.com/xzptofu/PyNOL/blob/xzp/docs/_static/figures/PyNOL_structure.png">PyNOL architecture diagram</a>.</p>
          </details>
        } />
      </section>
    </DetailPage>
  );
}
