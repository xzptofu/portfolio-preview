# Portfolio preview

This repository contains a GitHub Pages preview of Zhipan Xu's portfolio. It is
separate from the existing personal homepage.

## Develop and build

Use Node.js 22.13 or newer:

```sh
npm ci
npm run build
npm run typecheck
```

The build creates a static site in `out/`. The preview is hosted below
`/portfolio-preview`, configured in `app/site-path.ts` and `next.config.ts`
and written out in the stylesheets. Its published files live on the `gh-pages`
branch. To update the preview, rebuild and publish the contents of `out/`
(including `.nojekyll`) to that branch. Pushing source changes alone does not
update the site.

## Where things are

- `app/portfolio.tsx` holds the profile, the five sections, experience and
  education. `app/interactive-projects.tsx` holds every research item and
  project. `brief` is the one line shown on the homepage, `summary` the text in
  the full profile.
- `app/page.tsx` is the homepage, a cover: each section is a short panel beside
  its island. `app/night-light/` holds the animated scene; see
  `tools/night-light/README.md`.
- `app/profile/` is the full profile, everything on one plain page.
- `app/publications/`, `app/projects/` and `app/work/` forward old addresses. The
  table at the top of `app/night-light/sections.js` does the same for old `#` links.
- `tools/portable-preview.py` makes a copy of the build that works from any
  address, for showing changes before they are published.

The paper chart is derived from the original NeurIPS figure; source and license
information is kept alongside the assets in `public/`.
