import type { Metadata } from "next";
import Moved from "../../components/moved";
import { sitePath } from "../../site-path";

export const metadata: Metadata = { title: "Experience — Zhipan Xu" };

export default function ResearchPlatform() {
  return <Moved to={sitePath("/#experience")}>Experience is on the homepage</Moved>;
}
