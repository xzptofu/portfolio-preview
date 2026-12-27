import type { NextConfig } from "next";
import { basePath } from "./app/site-path";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
};

export default nextConfig;
