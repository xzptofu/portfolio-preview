import type { Metadata } from "next";
import Moved from "../components/moved";

export const metadata: Metadata = { title: "Research — Zhipan Xu" };

export default function Publications() {
  return <Moved section="research">Publications are now on the homepage</Moved>;
}
