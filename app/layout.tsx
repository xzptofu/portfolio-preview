import type { Metadata, Viewport } from "next";
import { sitePath } from "./site-path";
import "./base.css";

const title = "Zhipan Xu — Personal Homepage";
const description = "Zhipan Xu is a graduate student at UC Berkeley whose research focuses on learning in dynamic environments, with current work in robotics, LLM agents, and AI for finance.";
const image = { url: sitePath("/og-night-light.jpg"), width: 1200, height: 630, alt: "Floating islands at night under an aurora, with the name Zhipan Xu" };

export const metadata: Metadata = {
  metadataBase: new URL("https://xzptofu.github.io"),
  title,
  description,
  robots: { index: false, follow: false },
  icons: { icon: sitePath("/favicon.svg") },
  openGraph: { title, description, url: "https://xzptofu.github.io/portfolio-preview/", siteName: "Zhipan Xu", type: "website", images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image.url] },
};

export const viewport: Viewport = { themeColor: "#0b1730" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" href={sitePath("/fonts/newsreader-latin-variable.woff2")} as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
