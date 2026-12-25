#!/usr/bin/env python3
"""Copy the built site into a folder that works from any address, for private previews.

    npm run build && python tools/portable-preview.py FOLDER

The real site expects to live at /portfolio-preview and starts through React. This copy
has relative addresses, the plain source of the scene and styles, and no React.
"""
import re
import shutil
import sys
from pathlib import Path

root, base = Path(__file__).resolve().parents[1], "/portfolio-preview/"
live = "https://xzptofu.github.io" + base
out = Path(sys.argv[1]).resolve()
if out.exists() and any(out.iterdir()):
    sys.exit(f"{out} is not empty")

SCENE = '<script type="module">\nimport { startScene } from "./night-light/scene.js";\nstartScene("night-light/");\n</script>'
COPY = """<script type="module">
const button = document.querySelector(".citation button"), note = button.nextElementSibling;
button.addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(document.querySelector(".citation code").textContent); note.textContent = "Copied"; }
  catch { note.textContent = "Copying is unavailable here. You can select the text above."; }
});
</script>"""
ABOUT = {
    "index": "A personal homepage set on floating islands at night, where each island is a section of the site: an observatory for research, a workshop for projects, a greenhouse for experience, a signal station for contact, and a central plaza for the about text and education. Choosing one flies the camera there and opens a panel; a link at its foot leads on to the next. Research and projects also have plain white list pages of their own, with authors, venue, abstract and citation. An animated, illustrated WebGL portfolio.",
}
pages = {"index": ("home.css", SCENE), "research/index": ("detail-page.css", COPY), "projects/index": ("detail-page.css", "")}

for name, (style, script) in pages.items():
    up = "../" * name.count("/")
    html = (root / "out" / f"{name}.html").read_text()
    html = re.sub(r"<script\b.*?</script>|<link rel=\"(?:stylesheet|preload)\"[^>]*>|<!--.*?-->|<meta (?:property=\"og:|name=\"twitter:)[^>]*>", "", html, flags=re.S)
    html = html.replace(base + "Zhipan_Xu_CV.pdf", live + "Zhipan_Xu_CV.pdf")
    html = re.sub(rf'href="{base}((?:\w+/)?)(#[\w-]+)?"', lambda m: f'href="{up}{m[1]}index.html{m[2] or ""}"', html)
    html = re.sub(r"(?<!github\.io)" + base, up, html)
    head = f'<link rel="stylesheet" href="{up}base.css"><link rel="stylesheet" href="{up}{style}">'
    if name in ABOUT:
        head = f'<meta name="claude:search" content="{ABOUT[name]}">' + head
    html = html.replace("</title>", "</title>" + head, 1).replace("</body>", script + "</body>", 1)
    (out / name).parent.mkdir(parents=True, exist_ok=True)
    (out / f"{name}.html").write_text(html)

for source in ("app/base.css", "app/night-light/home.css", "app/components/detail-page.css"):
    (out / Path(source).name).write_text((root / source).read_text().replace(base, ""))
(out / "night-light").mkdir()
for source in [*(root / "app/night-light").glob("*.js"), *(root / "public/night-light").iterdir()]:
    shutil.copy(source, out / "night-light")
for source in ("fonts/newsreader-latin-variable.woff2", "fonts/Newsreader-OFL.txt", "research/pynol-architecture.png", "research/PyNOL-LICENSE.txt", "fun-projects/not-my-fault-demo.jpg", "favicon.svg"):
    (out / source).parent.mkdir(exist_ok=True)
    shutil.copy(root / "public" / source, out / source)

for file in [*out.rglob("*.html"), *out.rglob("*.css")]:
    text = file.read_text()
    for link in re.findall(r'(?:href|src)="([^"]+)"|url\(["\']?([^)"\']+)', text):
        link = link[0] or link[1]
        if "github.io" in link and not link.startswith(live):
            sys.exit(f"{file.relative_to(out)}: broken address {link}")
        if not re.match(r"[a-z]+:|#", link) and not (file.parent / link.split("#")[0]).is_file():
            sys.exit(f"{file.relative_to(out)}: nothing at {link}")
print(sum(1 for f in out.rglob("*") if f.is_file()), "files in", out)
