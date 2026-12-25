"use client";

import { useEffect } from "react";
import { sitePath } from "../site-path";
import { startScene } from "./scene.js";

let started = false; // React runs effects twice in development

export default function Scene() {
  useEffect(() => {
    if (started) return;
    started = true;
    startScene(sitePath("/night-light/"));
  }, []);
  return null;
}
