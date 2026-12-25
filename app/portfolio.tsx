import type { ReactNode } from "react";
import { sitePath } from "./site-path";

// Only information displayed on the public site is kept in this preview.
export const profile = {
  name: "Zhipan Xu",
  chineseName: "许知攀",
  email: "zhipan_xu@berkeley.edu",
  cv: sitePath("/Zhipan_Xu_CV.pdf"),
  linkedin: "https://www.linkedin.com/in/zhipan-xu-2a79052b8/",
  scholar: "https://scholar.google.com/citations?user=6wIFtiEAAAAJ",
  github: "https://github.com/xzptofu",
  portrait: sitePath("/night-light/profile.jpg"),
};

// The homepage's five sections, in the order a visitor is led through them. Each
// has an island; the note is the small line under the island's name.
export const sections = [
  { id: "about", title: "About", note: "UC Berkeley · Nanjing University", side: "right" },
  { id: "research", title: "Research", note: "NeurIPS 2024 · BAIR", side: "right" },
  { id: "projects", title: "Projects", note: "LLM return prediction · Cal Hacks", side: "right" },
  { id: "experience", title: "Experience", note: "EvoQuant · X-Square · BAIR", side: "left" },
  { id: "contact", title: "Contact", note: "Email · Scholar · GitHub", side: "left" },
] as const;

export const academicLinks = {
  department: "https://eecs.berkeley.edu/",
  berkeley: "https://www.berkeley.edu/",
  nanjing: "https://www.nju.edu.cn/",
  nanjingCS: "https://cs.nju.edu.cn/",
  advisor: "https://ai.nju.edu.cn/zlj/index.htm",
  lab: "https://www.lamda.nju.edu.cn/CH.MainPage.ashx",
  labLead: "https://cs.nju.edu.cn/zhouzh/index.htm",
};

// A link such as #pynol opens that item on the homepage.
export const experiences: { organization: string; role: string; period: string; summary: ReactNode }[] = [
  {
    organization: "Berkeley Artificial Intelligence Research (BAIR)", role: "Graduate Student Researcher", period: "Aug 2026 — Present",
    summary: <>Reinforcement learning for <a href="#safe-manipulation">safe robotic manipulation</a>.</>,
  },
  {
    organization: "EvoQuant Technology", role: "Quantitative Researcher", period: "May 2025 — Aug 2026",
    summary: "Deep learning for cross-commodity futures forecasting: tabular and sequence models, a learnable layer that shares features across 100+ instruments, and losses that account for turnover and transaction costs.",
  },
  {
    organization: "X-Square Asset", role: "Quantitative Research Intern", period: "Feb 2025 — May 2025",
    summary: "Minute-level return prediction on CSI 1000 index futures, iterative feature selection for linear trading models, and an online system that selects strategies daily.",
  },
  {
    organization: "LAMDA Group, Nanjing University", role: "Undergraduate Researcher", period: "Jul 2023 — Mar 2024",
    summary: <>First-author work on <a href="#online-learning">online non-convex learning</a>, with optimal-order regret bounds, published at NeurIPS 2024.</>,
  },
];

export const publication = {
  title: "Online Non-convex Learning in Dynamic Environments",
  url: "https://proceedings.neurips.cc/paper_files/paper/2024/hash/5d1233f819202ade06023346df80a6d2-Abstract-Conference.html",
  pdf: "https://proceedings.neurips.cc/paper_files/paper/2024/file/5d1233f819202ade06023346df80a6d2-Paper-Conference.pdf",
  citation: `@inproceedings{xu2024online,
  title = {Online Non-convex Learning in Dynamic Environments},
  author = {Xu, Zhipan and Zhang, Lijun},
  booktitle = {Advances in Neural Information Processing Systems},
  volume = {37},
  pages = {51930--51962},
  year = {2024}
}`,
};

export const education = [
  { name: "University of California, Berkeley", degree: "MEng, Electrical Engineering & Computer Sciences", period: "Aug 2026 — May 2027", note: "Fung Excellence Award" },
  { name: "Nanjing University", degree: "BS, Computer Science and Technology", period: "Sep 2021 — Jun 2025", note: "First-Class Scholarship, three times" },
];
