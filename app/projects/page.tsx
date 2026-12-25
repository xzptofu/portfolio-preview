import type { Metadata } from "next";
import DetailPage from "../components/detail-page";
import { sitePath } from "../site-path";

export const metadata: Metadata = {
  title: "Projects — Zhipan Xu",
  description: "Projects by Zhipan Xu: language models for stock-return prediction, and an Overwatch replay reviewer.",
};

const figures = {
  "not-my-fault": (
    <figure>
      <img src={sitePath("/fun-projects/not-my-fault-demo.jpg")} width="1920" height="882" loading="lazy" alt="The opening screen of Not My Fault: a dog holding a gavel and a clipboard behind a judge’s bench, with a button to upload a clip." />
      <figcaption>Judge Murphy, Sojourn’s dog, presides over the replay court.</figcaption>
    </figure>
  ),
};

export default function ProjectsPage() {
  return <DetailPage section="projects" lead="Applied machine learning, and a prototype from Cal Hacks." figures={figures} />;
}
