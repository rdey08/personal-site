# rupakdey.com

Personal academic and professional site of Rupak Dey.

Fully static site built with Next.js (App Router, static export), TypeScript,
and Tailwind CSS v4, with GSAP for motion. All content lives in `content/` as
Markdown/MDX with Zod-validated frontmatter, none of it in components: page
copy included (`content/pages.mdx`, `content/site.mdx`). See `PLAN.md` for
architecture and `CHECKLIST.md` for build progress.

## Requirements

Node 24 (pinned in `package.json` `engines`; Vercel builds on 24.x).

## Development

```bash
npm install
npm run dev          # local dev server
npm run check        # lint + typecheck + format check + static build (the gate)
npm run build        # static export to out/ (runs check:facts before and after)
npm run check:facts  # fact/PII/em-dash gate on the sources (warns locally)
npm run images       # assets-src/ photos -> public/images/ (640/1280 WebP, EXIF stripped)
npm run icons        # regenerate the PNG icon set from the vendored font
```

## Content gates

`scripts/check-facts.mjs` runs before every build (`prebuild`) over
`content/`, `src/`, `public/` and `scripts/`, and after it (`postbuild`, with
`--out`) over the built HTML, text and XML in `out/`. It reports unverified
claims (`[VERIFY: ...]` markers), PII (phone numbers, Las Cruces ZIP codes,
nmsu.edu addresses) and em dashes. Locally it only warns; in CI (Vercel sets
`CI`) any finding fails the deploy.

Every PDF under `public/` must also be reviewed: its SHA-256 has to be
listed in `scripts/pdf-reviewed.json`. After replacing the CV PDF, read it
for PII, then record the new hash (`sha256sum public/cv/rupak-dey-cv.pdf`)
and review date there, or the deploy fails.

It also prints a warn-only note when a dated publication has passed while
its status still says `accepted`.

## Fonts

Page fonts (Inter, Newsreader) come from `next/font/google`, self-hosted at
build time. The OG cards and icons read vendored copies in `assets/fonts/`
(SIL OFL 1.1, licenses alongside), so they never fetch at build time.
