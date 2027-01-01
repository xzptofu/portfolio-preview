import type { ReactNode } from "react";
import { publication } from "./portfolio";

// The field an item belongs to; each has its own colour in home.css.
export const tags = { online: "Online Learning", robotics: "Robotics", finance: "AI4Finance", agents: "LLM Agents", fun: "Fun Project" };

export type Item = {
  id: string; // also its address, as in /#pynol
  section: "research" | "projects";
  title: ReactNode;
  tag: keyof typeof tags;
  mark: string; // the name beside its star or lantern in the scene
  meta: ReactNode;
  summary: ReactNode;
  links: { label: string; href: string }[];
};

export const items: Item[] = [
  {
    id: "online-learning",
    section: "research",
    title: publication.title,
    tag: "online",
    mark: "Non-convex\nonline learning",
    meta: <>First author, with Lijun Zhang · <span>NeurIPS 2024</span></>,
    summary: "We study online learning with non-convex losses when the best decision keeps shifting. Our algorithms adapt without knowing in advance how much the environment will change, and their dynamic and adaptive regret are of the same order as known bounds for convex losses.",
    links: [
      { label: "Paper", href: publication.url },
      { label: "PDF", href: publication.pdf },
    ],
  },
  {
    id: "safe-manipulation",
    section: "research",
    title: "Safe robotic manipulation",
    tag: "robotics",
    mark: "Safe manipulation",
    meta: "In progress",
    summary: "I am working on safe robotic manipulation policies with reinforcement learning, using a custom MJX-Warp environment for PPO training and diffusion-policy fine-tuning.",
    links: [],
  },
  {
    id: "earnings-calls",
    section: "research",
    title: <>Large Language Models for <span className="whole">Post-Earnings-Call</span> Stock Return Prediction</>,
    tag: "finance",
    mark: "Earnings calls",
    meta: "In progress",
    summary: "I design and train a decision-making head on a frozen ChronoGPT to predict stock returns after earnings calls. ChronoGPT is trained only on text available at each point in time, which guards the forecasts against look-ahead bias.",
    links: [],
  },
  {
    id: "pynol",
    section: "research",
    title: "PyNOL",
    tag: "online",
    mark: "PyNOL",
    meta: "Open-source research software · Python",
    summary: <>I extended PyNOL, a Python toolkit for non-stationary online learning, with FTPL and <span className="whole">Adapt-ML-Prod</span> algorithms and online-to-batch evaluation, and packaged it for PyPI.</>,
    links: [
      { label: "Contributions", href: "https://github.com/xzptofu/PyNOL/tree/xzp" },
      { label: "PyPI package", href: "https://pypi.org/project/pynol-xzp/" },
    ],
  },
  {
    id: "daycue",
    section: "projects",
    title: "Daycue",
    tag: "agents",
    mark: "Daycue",
    meta: "Open-source app · macOS",
    summary: "A to-do app that sums up new email and suggests tasks, adding each one only after you confirm it. I built its email assistant on top of Super Productivity, an open-source to-do app, with read-only Gmail access, ChatGPT for the inboxes you choose, and summaries kept on the Mac.",
    links: [{ label: "GitHub", href: "https://github.com/xzptofu/daycue" }],
  },
  {
    id: "not-my-fault",
    section: "projects",
    title: "Not My Fault",
    tag: "fun",
    mark: "Not My Fault",
    meta: "Cal Hacks 13.0",
    summary: "An Overwatch replay reviewer where Judge Murphy, Sojourn’s dog, examines up to five players’ perspectives of one fight and returns a verdict with clickable evidence, a subjective blame estimate, and advice for the next match. I worked on reconstruction, judgment, and evidence auditing.",
    links: [
      { label: "GitHub", href: "https://github.com/LuQilin6/OverJudge" },
      { label: "Overview", href: "https://devpost.com/software/not-my-fault" },
    ],
  },
];
