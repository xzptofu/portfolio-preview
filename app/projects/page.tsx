import type { Metadata } from "next";
import DetailPage, { Entry, viewport } from "../components/detail-page";
import { sitePath } from "../site-path";

export { viewport };
export const metadata: Metadata = {
  title: "Projects — Zhipan Xu",
  description: "Projects by Zhipan Xu: language models for stock-return prediction, and an Overwatch replay reviewer.",
};

const demo = sitePath("/fun-projects/not-my-fault-demo.jpg");

export default function ProjectsPage() {
  return (
    <DetailPage section="projects" intro={<>Other work I have chosen to share. Papers and research software are under <a href={sitePath("/research/")}>Research</a>.</>}>
      <section>
        <h2>Quant</h2>
        <Entry id="earnings-calls" byline={<p className="byline">In progress</p>} />
      </section>
      <section>
        <h2>Fun Projects</h2>
        <Entry id="not-my-fault" figure={
          <figure>
            <a href={demo}><img src={demo} width="1920" height="882" loading="lazy" alt="The opening screen of Not My Fault: Judge Murphy, a dog, holds a gavel and a clipboard behind a judge’s bench, beside a button to upload a clip." /></a>
          </figure>
        } />
      </section>
    </DetailPage>
  );
}
