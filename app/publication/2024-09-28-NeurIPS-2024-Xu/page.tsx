import type { Metadata } from "next";
import Moved from "../../components/moved";
import { publication } from "../../portfolio";

export const metadata: Metadata = { title: `${publication.title} — Zhipan Xu` };

export default function PaperMoved() {
  return <Moved section="online-learning">This paper is now on the homepage</Moved>;
}
