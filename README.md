# Zhipan Xu's homepage

The source of <https://xzptofu.github.io/>.

## Develop and build

Use Node.js 22.13 or newer:

```sh
npm ci
npm run build
npm run typecheck
```

The build creates a static site in `out/` for the root of the domain. To publish it,
replace everything on the `new-site-pages` branch of `xzptofu/xzptofu.github.io` with the
contents of `out/` (including `.nojekyll`), keeping that branch's `files/` and `images/`,
which hold the paper, its poster and an earlier portrait at addresses others may have
linked. Pushing source changes alone does not update the site.

`NEXT_PUBLIC_BASE_PATH=/folder` builds a copy for another address, hidden from search
engines. The `gh-pages` branch here is an earlier preview.

## Where things are

- `app/portfolio.tsx` holds the profile, the five sections, experience and
  education. `app/interactive-projects.tsx` holds every research item and project.
- `app/page.tsx` is the whole site: a white card with one section after another,
  each beside its island. `app/night-light/` holds the animated scene; see
  `tools/night-light/README.md`.
- `app/publications/`, `app/publication/`, `app/projects/`, `app/work/` and `app/cv/` forward
  old addresses. The
  table at the top of `app/night-light/sections.js` does the same for old `#` links.
- `tools/portable-preview.py` makes a copy of the build that works from any
  address, for showing changes before they are published.

The paper chart is derived from the original NeurIPS figure; source and license
information is kept alongside the assets in `public/`.
