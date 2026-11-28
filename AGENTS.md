# Repository Instructions

## Command execution

- Prefix shell commands with `rtk` when it is installed. If a command or flag
  is rejected by RTK, retry it raw.
- Use raw commands when exact stdout, stderr, or exit status is the behavior
  being tested.
- Preserve unrelated worktree changes and inspect `git status --short` before
  editing.
- Do not expose secrets, tokens, private keys, sessions, or environment files
  (`.env*`, `.wrangler/`, `.kilo/`).

## Project overview

- This repository builds `https://vukilis.com/`, the personal site of Vuk1lis
  (DevOps engineer, Linux enthusiast): a fully static Astro site deployed to
  Cloudflare Workers static assets.
- Sections: home, blog (technical posts), projects (IT, design, music),
  yerbamate reviews, homelab (status, devices, diagram), colab (DevOps and web
  design services), about, privacy/terms, RSS, sitemap, and robots.txt.
- Astro components, TypeScript, custom CSS, and vanilla browser JavaScript are
  the preferred implementation. Do not add a client UI framework without an
  explicit architecture decision.
- Read `vukilis-brain.md` before creating or editing any content (blog posts,
  yerbamate reviews, IT/design/music projects). It is the single source of
  truth for front matter, file paths, assets, tone, and the ideas workflow.

## Toolchain

- The dev environment comes from `flake.nix` (Node.js 22 + pnpm), loaded
  automatically by direnv (`.envrc` = `use flake`) or manually with
  `nix develop`. Do not install Node or pnpm globally, and do not use `npm` or
  `yarn`.
- pnpm is the package manager; `pnpm-lock.yaml` is the authoritative lockfile.
  `package-lock.json` is stale; do not update it. Native build permissions live
  in `pnpm-workspace.yaml` (`allowBuilds`).
- Commands (from `package.json`):
  - `pnpm install`: install dependencies
  - `pnpm dev` / `pnpm start`: Astro dev server on `http://localhost:4321/`
    (add `--host 0.0.0.0` for LAN access)
  - `pnpm check`: `astro check` (types and content schemas)
  - `pnpm test`: `vitest run` (tests in `test/`)
  - `pnpm build`: production build into `dist/`
  - `pnpm preview`: serve the production build locally
  - `pnpm deploy`: `wrangler deploy` (only when the user asks)
- `./main.sh` is the interactive manager for scaffolding posts and projects,
  live preview, and build. Do not run it non-interactively; follow
  `vukilis-brain.md` when creating content by hand.
- `dist/`, `.astro/`, `.wrangler/`, and `node_modules/` are generated. Never
  edit or commit them as source.

## Repository layout

- `src/pages/` owns public routes and static endpoints (`rss.xml.js`,
  `robots.txt.ts`).
- `src/layouts/` (`BaseLayout`, `BlogPostLayout`, `ITProjectsLayout`) and
  `src/components/` (grouped by section: `blog/`, `projects/`, `design/`,
  `music/`, `mate/`, `homelab/`, `colab/`, `about/`, `home/`, `other/`) own the
  document shell and reusable UI.
- `src/styles/` owns global tokens (`global.css`, `fonts.css`) and per-section
  CSS that mirrors the component folders.
- `src/content.config.ts` defines the collections: `blog`, `projectsIT`,
  `projectsDesign`, `projectsMusic`, `yerbaMate`, and `legal`.
- `src/content/blog/YYYY/` contains blog MDX; `src/content/projects/{it,design,music}/`
  contains project entries; `src/content/yerbamate/` contains reviews;
  `src/content/{privacy,terms}.md` are the legal pages.
- `src/assets/images/` holds images processed by `astro:assets`
  (`YYYY/<slug>/` for posts, `mates/` for yerbamate). Large media (design
  artwork, project covers, mate covers) is hosted on
  `https://assets.vukilis.com/` and referenced by URL.
- `public/` is copied without processing (favicons, manifest, `ads.txt`).
- `ideas/` is git-ignored local input for the content workflow in
  `vukilis-brain.md`.
- `test/` contains Vitest tests.

## Content contracts

- Front-matter schemas live in `src/content.config.ts`. Any field change must
  update the schema, `vukilis-brain.md`, and the scaffolds in `main.sh`
  together.
- Blog routes are `/blog/<entry id>/`, so the path is
  `src/content/blog/YYYY/<slug>.mdx` → `/blog/YYYY/<slug>/`. The `url` front
  matter field is not part of the schema and does not control routing, but
  keep it consistent with the slug. Renaming or moving a published post breaks
  its URL; do not do it without being asked.
- `trailingSlash: 'always'` is set; internal links must end in `/`.
- `draft: true` hides blog posts, IT projects, design items, and yerbamate
  reviews. Music entries have no `draft` field.
- Do not rewrite archived posts broadly as part of unrelated work. Existing
  posts with two categories stay as they are; new posts follow the
  one-category rule in `vukilis-brain.md`.
- Raw HTML is allowed in MDX, but prefer Markdown, `astro:assets` `<Image />`,
  Expressive Code fences, and Mermaid.

## Integration boundaries

- Treat `BaseLayout.astro` (head metadata, SEO, analytics), `rss.xml.js`,
  sitemap, and `robots.txt.ts` as high-impact code.
- Keep third-party embeds (Google Tag Manager, AdSense, comments, YouTube,
  radio player) lazy or intent-driven where practical. Do not add new
  third-party scripts without noting privacy, performance, and security
  impact.
- `wrangler.toml` serves `./dist` as static assets with a `404-page`
  fallback. Do not add the Cloudflare Astro server adapter; the site uses
  static output.

## Frontend conventions

- Use semantic HTML and WCAG 2.2 AA behavior: keyboard-operable navigation,
  visible focus, meaningful labels, logical headings (H2 → H3 inside posts),
  reduced motion support, and useful image alt text.
- Use the custom CSS tokens in `src/styles/global.css` and the per-section
  stylesheets. Tailwind is installed but not wired in; do not add it or
  Bootstrap to components.
- Keep the dark aesthetic as the default and keep the light theme behind
  `ThemeToggle` working.
- Keep browser JavaScript progressive, small, and local to the feature that
  needs it.

## Change and validation rules

- Make small, reviewable commits using Conventional Commits with a scope,
  matching history: `feat(blog): ...`, `fix(blog): ...`, `feat(projects): ...`,
  `build(deps): ...`, `refactor: ...`. Commit or push only when asked.
- Run `pnpm check`, `pnpm test`, and `pnpm build` before reporting completion.
- For content changes, verify the entry passes the schema (`pnpm check` /
  `pnpm build`), renders at the expected URL in `pnpm dev`, and meets the
  quality checklist in `vukilis-brain.md`.
- For visual changes, check representative mobile and desktop pages in both
  themes.
- Before reporting completion, review the final diff and `git status`,
  including untracked files, and say which checks were skipped.

## Deployment

- Production deploys run `pnpm astro build`, then `pnpm wrangler deploy`
  (Cloudflare Workers static assets from `dist/`).
- Never deploy unless the user asks. Roll back by redeploying the previous
  Worker version and reverting the responsible commit.
