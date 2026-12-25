import type { Metadata } from "next";
import Moved from "../components/moved";

export const metadata: Metadata = { title: "Projects — Zhipan Xu" };

export default function ProjectsMoved() {
  return <Moved section="projects">Projects are now in the full profile</Moved>;
}
