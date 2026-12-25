import type { Metadata } from "next";
import Moved from "../components/moved";
import { sitePath } from "../site-path";

export const metadata: Metadata = { title: "Research — Zhipan Xu" };

export default function Publications() {
  return <Moved to={sitePath("/research/")}>Publications are now part of Research</Moved>;
}
