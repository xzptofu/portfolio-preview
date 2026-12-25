import type { ReactNode } from "react";
import { publication } from "./portfolio";

export type Item = {
  id: string; // also its address: /#pynol on the homepage, /research/#pynol in full
  section: "research" | "projects";
  title: string;
  fullTitle?: string; // shown on the item's own page when the homepage uses a shorter one
  mark: string; // the name beside its star or lantern in the scene
  meta: ReactNode;
  summary: ReactNode;
  results?: { label: string; value: ReactNode }[];
  details?: ReactNode; // more to read on the item's own page
  links: { label: string; href: string }[];
};

const VT = <i>V<sub>T</sub></i>;

export const items: Item[] = [
  {
    id: "online-learning",
    section: "research",
    title: publication.title,
    mark: "NeurIPS 2024",
    meta: <>First author, with Lijun Zhang · <span>NeurIPS 2024</span></>,
    summary: "Follow-the-perturbed-leader is optimal for non-convex losses, but only against a fixed comparator. We extend it to losses that change over time: a meta-algorithm tracks an ensemble of experts by randomized sampling, and its regret is of the same order as the known bounds for convex losses.",
    results: [
      { label: "Dynamic regret", value: <><i>O</i>(<i>T</i><sup>2/3</sup>({VT} + 1)<sup>1/3</sup>), {VT} unknown</> },
      { label: "Adaptive regret", value: <><i>O</i>((<i>τ</i> log <i>T</i>)<sup>1/2</sup>) on any length-<i>τ</i> interval</> },
      { label: "Meta-imitation", value: "cumulative loss 34.8% below FTPL" },
      { label: "Robust 5-shot CUB", value: "accuracy up 9.93 points after shifts" },
    ],
    details: <>
      <p>Online learning is usually judged against the best single decision in hindsight. When the losses drift, that comparator goes stale. We measure dynamic regret, against a minimizer that changes every round, and adaptive regret, the worst static regret over any interval of a given length.</p>
      <p>FTPL-D restarts follow-the-perturbed-leader periodically, which requires knowing {VT}, how much the losses vary over time. FTPL-D+ removes that requirement by running several copies with different restart periods and tracking the best one on the fly. FTPL-A maintains a changing group of experts, one for each interval, and controls both kinds of regret. With non-convex losses no deterministic algorithm can guarantee vanishing regret, so each round samples one expert by its weight instead of averaging them all.</p>
      <p>We apply the algorithms to online constrained meta-learning, where the distribution of tasks shifts and the best meta-parameter moves with it.</p>
    </>,
    links: [
      { label: "Paper", href: publication.url },
      { label: "PDF", href: publication.pdf },
    ],
  },
  {
    id: "safe-manipulation",
    section: "research",
    title: "Safe robotic manipulation",
    mark: "Safe manipulation",
    meta: "BAIR · In progress",
    summary: "Reinforcement learning for manipulation policies that raise task success while lowering the cost of runtime safeguards. I built a custom MJX-Warp environment that supports PPO training in Brax and diffusion-policy fine-tuning with DPPO.",
    links: [],
  },
  {
    id: "pynol",
    section: "research",
    title: "PyNOL",
    mark: "PyNOL",
    meta: "Open-source research software · Python",
    summary: "A toolkit that builds algorithms for non-stationary online learning from interchangeable base-learners, meta-learners and schedules. I added FTPL and Adapt-ML-Prod learners, randomized mixtures, and online-to-batch evaluation, which tests online algorithms in batch-learning settings.",
    links: [
      { label: "Contributions", href: "https://github.com/xzptofu/PyNOL/tree/xzp" },
      { label: "PyPI package", href: "https://pypi.org/project/pynol-xzp/" },
    ],
  },
  {
    id: "earnings-calls",
    section: "projects",
    title: "LLMs for post-earnings-call return prediction",
    fullTitle: "Large Language Models for Post-Earnings-Call Stock Return Prediction",
    mark: "Earnings calls",
    meta: "Quant · In progress",
    summary: "I design and train a decision-making head on a frozen ChronoGPT to predict stock returns after earnings calls. ChronoGPT is trained only on text available at each point in time, which guards the forecasts against look-ahead bias.",
    links: [],
  },
  {
    id: "not-my-fault",
    section: "projects",
    title: "Not My Fault",
    mark: "Not My Fault",
    meta: "Cal Hacks 13.0 · Collaborative prototype",
    summary: "An Overwatch replay reviewer that examines up to five players’ perspectives of one fight and returns a verdict with clickable evidence, a blame estimate, and advice for the next match. I worked on reconstruction, judgment, and evidence auditing.",
    links: [
      { label: "GitHub", href: "https://github.com/LuQilin6/OverJudge" },
      { label: "Overview", href: "https://devpost.com/software/not-my-fault" },
    ],
  },
];
