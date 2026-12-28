// The formulas of the PyNOL diagram as TeX outlines: node tools/pynol-math.mjs <folder with mathjax-full 3.2.2 installed>
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

const require = createRequire(resolve(process.argv[2] ?? ".", "package.json"));
const { mathjax } = require("mathjax-full/js/mathjax.js");
const { TeX } = require("mathjax-full/js/input/tex.js");
const { SVG } = require("mathjax-full/js/output/svg.js");
const { liteAdaptor } = require("mathjax-full/js/adaptors/liteAdaptor.js");
const { RegisterHTMLHandler } = require("mathjax-full/js/handlers/html.js");
const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);
const page = mathjax.document("", { InputJax: new TeX(), OutputJax: new SVG({ fontCache: "local" }) });

const formulas = {
  slow: "\\eta_1", good: "\\eta_2", fast: "\\eta_N",
  first: "\\mathbf{x}_{t,1}", second: "\\mathbf{x}_{t,2}", last: "\\mathbf{x}_{t,N}",
  average: "\\sum_i p_{t,i}\\,\\mathbf{x}_{t,i}", decision: "\\mathbf{x}_t", loss: "f_t", domain: "\\mathcal{X}",
};
const glyphs = {}, layout = {};
for (const [name, tex] of Object.entries(formulas)) {
  const svg = adaptor.firstChild(page.convert(tex, { display: false }));
  const marks = [];
  const walk = (node, x, y, k) => {
    for (const [, kind, a, b] of (adaptor.getAttribute(node, "transform") ?? "").matchAll(/(translate|scale)\(([-\d.]+)(?:,\s*([-\d.]+))?\)/g))
      if (kind === "translate") { x += k * a; y += k * (b ?? 0); } else k *= Math.abs(a);
    const kind = adaptor.kind(node);
    if (kind === "defs") return;
    if (kind === "use") marks.push([adaptor.getAttribute(node, "data-c"), Math.round(x), Math.round(y), +k.toFixed(3)]);
    for (const child of adaptor.childNodes(node)) if (adaptor.kind(child) !== "#text") walk(child, x, y, k);
  };
  walk(svg, 0, 0, 1);
  for (const path of adaptor.tags(svg, "path")) glyphs[adaptor.getAttribute(path, "id").split("-").at(-1)] = adaptor.getAttribute(path, "d");
  layout[name] = { width: +adaptor.getAttribute(svg, "viewBox").split(" ")[2], marks };
}
writeFileSync("app/components/pynol-math.json", JSON.stringify({ glyphs, layout }) + "\n");
console.log(Object.keys(glyphs).length, "glyphs", JSON.stringify(layout.average));
