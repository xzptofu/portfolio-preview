import type { ReactNode } from "react";
import { publication } from "./portfolio";

export type Item = {
  id: string; // also its address: /#pynol on the homepage, /research/#pynol in full
  section: "research" | "projects";
  title: string;
  fullTitle?: string; // shown on the item's own page when the homepage uses a shorter one
  mark: string; // the name beside its star or lantern in the scene
  meta: ReactNode;
  summary: ReactNode; // the homepage's text
  results?: { label: string; value: ReactNode }[]; // also only on the homepage
  description: ReactNode; // the text on the item's own page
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
    description: "This work develops expert and meta-algorithm frameworks for online learning with non-convex losses in dynamic environments, with dynamic and adaptive regret guarantees. We evaluate the approach in online constrained meta-learning.",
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
    description: "Exploring reinforcement learning and online collision avoidance for safe robotic manipulation. At BAIR, I develop safe robotic manipulation policies with reinforcement learning, using a custom MJX-Warp environment for PPO training and diffusion-policy fine-tuning.",
    links: [],
  },
  {
    id: "pynol",
    section: "research",
    title: "PyNOL",
    mark: "PyNOL",
    meta: "Open-source research software · Python",
    summary: "A toolkit that builds algorithms for non-stationary online learning from interchangeable base-learners, meta-learners and schedules. I added FTPL and Adapt-ML-Prod learners, randomized mixtures, and online-to-batch evaluation, which tests online algorithms in batch-learning settings.",
    description: "Extended a toolkit for non-stationary online learning with FTPL and Adapt-ML-Prod base/meta learners, randomized-mixture components, and online-to-batch evaluation. Packaged and published the toolkit to PyPI.",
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
    description: "Designing and training a decision-making head on a frozen ChronoGPT model to predict post-earnings-call stock returns.",
    links: [],
  },
  {
    id: "not-my-fault",
    section: "projects",
    title: "Not My Fault",
    mark: "Not My Fault",
    meta: "Cal Hacks 13.0 · Collaborative prototype",
    summary: "An Overwatch replay reviewer that examines up to five players’ perspectives of one fight and returns a verdict with clickable evidence, a blame estimate, and advice for the next match. I worked on reconstruction, judgment, and evidence auditing.",
    description: "An Overwatch replay reviewer where Judge Murphy (Sojourn’s dog) examines up to five perspectives of a fight and returns a verdict with clickable evidence, a subjective blame estimate, and advice for the next match. I worked on reconstruction, judgment, and evidence auditing.",
    links: [
      { label: "GitHub", href: "https://github.com/LuQilin6/OverJudge" },
      { label: "Overview", href: "https://devpost.com/software/not-my-fault" },
    ],
  },
];
