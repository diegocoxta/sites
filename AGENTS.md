# AGENTS.md

Guidance for AI coding agents. Keep it short — this file is always in context.
`CLAUDE.md` is a symlink to this file. Human-facing detail lives in
[README.md](README.md) and [CONTRIBUTING.md](CONTRIBUTING.md).

## Setup & commands

- Package manager: **Yarn 1.x** (not npm). Node 24 (`.nvmrc`).
- `yarn install` — dependencies.
- `yarn dev` — dev server for all three domains on port 3000; visit
  `localhost:3000/<domain>/...` (e.g. `localhost:3000/diegocosta.me/`) to pick
  which one `proxy.ts` maps `localhost` to.
- `yarn dev:diegocosta.com.br` / `yarn dev:diegocosta.me` / `yarn dev:diegocoxta.com`
  — dev server pinned to one domain (sets `DEV_SITE` so `proxy.ts` maps plain
  `localhost` to that domain, no path prefix needed). Port 3000.
- `yarn build` — production build (compiles all three domains).
- `yarn lint` — ESLint. `yarn stylelint` — CSS Modules. `yarn prettier` — format.
- `yarn cv` — regenerates `public/diegocosta.com.br/pages/cv/cv.pdf` from that
  page's own Markdown via `md-to-pdf`; run after editing the CV content.
- No unit test suite. Verify changes with `yarn lint` + `yarn build`, and for
  behavior, `yarn dev:<site>` (or `yarn dev` + `/<domain>` path prefix) and hit
  the route.

## Before you finish

Run `yarn lint` and `yarn build`. Both must pass.

## Dependabot

`.github/workflows/dependabot.yml` runs `yarn lint` and `tsc` (the build fetches content and calls external APIs, so it doesn't run in CI) on Dependabot PRs
and squash-merges the minor and patch ones; majors stay manual. An indirect (lockfile-only) dependency has no `update-type:` in its commit, so its type comes from comparing `from X to Y` (same major, and same minor when the major is 0). The cron runs Fridays at 20:17 Bahia (Dependabot opens its weekly PRs on Monday, so their checks have the week to finish and a breaking merge lands on the weekend), off the top of the hour, because GitHub delays or drops scheduled runs at `:00`. Minor and patch updates arrive grouped in one PR
(`.github/dependabot.yml`). It doesn't use branch protection or `gh pr merge --auto`: the merge
happens inside the job, after the checks. Before merging, the job waits for every other check on the PR (other workflows and Vercel): only a failed one blocks, cancelled is fine. It lists them with `gh pr checks`, which is why the workflow declares `actions`, `checks` and `statuses` read permissions (without them the step fails with "Resource not accessible by integration" and nothing is merged). `typescript` major updates are ignored in `.github/dependabot.yml` until TypeScript 7.1 ships and typescript-eslint and Next support it.

## Code style

- Only comment corner cases that would otherwise be hard to understand from reading the code alone. Omit comments that just restate basic/obvious behavior or purely stylistic/static choices.

## Architecture

- **One Next.js app, three domains**, each a different kind of site:
  diegocosta.com.br a Markdown blog (`pt`), diegocosta.me a photography showcase
  reading the Unsplash API (`en`/`pt`/`es`), diegocoxta.com a localized link hub
  (`pt`/`en`/`es`). [`proxy.ts`](proxy.ts) reads the request host and rewrites
  `/{path}` → `/{domain}/{path}`, so each domain resolves to its own tree under
  [`app/<domain>/`](app). Per-domain settings in `app/<domain>/config.ts`. Any env var read through `domainEnv` (`lib/domain.ts`) can be overridden for
  one site with `<DOMAIN>_<NAME>` (domain upper-cased, dots removed:
  `DIEGOCOSTAME_SITE_ACCENT_COLOR`, `DIEGOCOXTACOM_UNSPLASH_ACCESS_KEY`).
- **Routing:** `app/<domain>/[...page]/` is a catch-all for `pages/` Markdown that
  calls `notFound()` when the doc is missing. diegocosta.com.br's blog is its own
  `blog/` route tree; diegocosta.me is dynamic off the Unsplash API
  (`app/diegocosta.me/actions.ts` is the only controller — routes `/`, `/c/<id>`,
  `/p/<id>`, and `@modal` for the lightbox). `diegocoxta.com` and `diegocosta.me` are multi-locale
  (`pt`/`en`/`es`, `en`/`pt`/`es`) and nest everything under `[locale]/`; diegocosta.com.br
  is single-locale with no `/<locale>` prefix. The Unsplash data is locale-independent,
  so the extra locales only add renders, not API requests.
- **Content:** Markdown under `public/<domain>/` (`blog/` only on diegocosta.com.br;
  `pages/` on every site, e.g. diegocoxta.com's `/uses`), read via [`lib/content.ts`](lib/content.ts)
  (`contentFor(config)`) with `gray-matter` (front matter) and `reading-time`.
  Localized files use an `index.<locale>.md` suffix (e.g. `index.en.md`),
  falling back to the default locale then to `index.md`. A single file can also hold
  per-locale blocks (`{start locale:pt}` … `{end locale:pt}` on their own lines; text
  outside any block is shared, a missing locale falls back to the default one), and
  `title`/`kicker`/`summary` accept a `{ en, pt, es }` object (diegocosta.me's about-me); relative image refs
  (`![](./img.png)`) are rewritten to servable paths at read time.
- **Blog rendering (diegocosta.com.br):** posts render as MDX via
  `next-mdx-remote` in
  [`components/diegocosta.com.br/components/Article`](components/diegocosta.com.br/components/Article).
  The `blog/feed` route generates RSS with the `rss` package; other external
  feeds (e.g. the FeedListing widget) are parsed with `fast-xml-parser`. A
  `kbar` command bar (`⌘K`/`Ctrl+K`) is also blog-only.
- **i18n:** flat-key JSON at `public/<domain>/translations/<locale>.json`. Loader
  in [`lib/i18n/messages.ts`](lib/i18n/messages.ts) (`server-only`); edge-safe
  negotiation in [`lib/i18n/locale.ts`](lib/i18n/locale.ts) (used by `proxy.ts`).
  `getTranslations` builds the Server Component translator; `getMessages` ships
  the site's whole dictionary to `TranslationProvider` for Client Components, so
  any key works on either side. Each site's JSON holds only its own keys, and a
  key used by a `components/shared` component is prefixed `components.shared.`
  (`components.shared.themeswitcher.arialabel`). JSON keys are **all lowercase**; `t()` lower-cases the
  lookup, so call sites may mirror component names
  (`t('components.LoadMore.label')`) and still resolve. Keys are
  namespaced under `config.`/`components.`/`page.`; anything outside
  those namespaces — or any key with no match — is returned unchanged, which is
  how brand/proper names pass straight through.
  Multi-locale sites share `localizedAlternates`/`localizedSitemapEntries`
  ([`lib/i18n/alternates.ts`](lib/i18n/alternates.ts), `hreflang` + `x-default`),
  `localeStaticParams` (`lib/i18n/locale.ts`) and `manifestResponse`
  ([`lib/manifest.ts`](lib/manifest.ts), also used by the single-locale blog).
- **OG images, icons & JSON-LD:** favicons and per-page social preview images
  render at request time with `next/og` + `sharp` in
  [`lib/app-image.tsx`](lib/app-image.tsx) (`renderAppIcon`, `renderOgImage`),
  used by each domain's `icon.tsx` and `og/` route handlers. The icon's `?v=` in
  `app/layout.tsx` is `NEXT_PUBLIC_APP_IMAGE_VERSION` (default `1`): change it by
  hand and redeploy to make browsers fetch the icon again
  (e.g. `app/diegocosta.com.br/blog/[post]/og/`, `app/diegocosta.me/og/[...slug]/`).
  diegocosta.me's `og/` is outside `[locale]` on purpose (one image set, default-locale
  text, no per-locale storage), so `og` is in the asset list of `proxy.ts`.
  Structured data (`Person`, `WebSite`, `BlogPosting`, `BreadcrumbList`,
  `ImageObject`) is built with `schema-dts` in [`lib/schema.ts`](lib/schema.ts)
  and rendered via `components/shared/JsonLd`.
- **Activity widgets (diegocoxta.com):** [`lib/services/`](lib/services) fetch
  Discogs, Letterboxd, Unsplash, Hardcover, GitHub, Last.fm, Setlist.fm, an RSS
  feed, a page's `og:image`, and Deezer (artist images) through [`lib/http.ts`](lib/http.ts), which
  adds a timeout + `revalidate` + logging and returns `null` on failure instead
  of throwing. Each widget in `components/diegocoxta.com/components/Widgets/` is
  wrapped in `WidgetBoundary` (error boundary + `Suspense` skeleton), so a
  missing API token or failed fetch renders that one widget empty rather than
  breaking the page (see `.env.example`).
- **Dark mode:** `next-themes`, toggled by the shared
  [`components/shared/ThemeSwitcher`](components/shared/ThemeSwitcher) — imported directly by
  diegocosta.com.br's layout and diegocoxta.com's `PageHeader` (home and Markdown
  pages, with the language switcher; dark by default). diegocosta.me has no toggle:
  its layout passes `forcedTheme` (dark). Keep theme-toggle UI here rather than
  duplicating it per domain.
- **404s:** no root `app/not-found.tsx` (it would need the host, forcing every
  catch-all dynamic). Each domain has its own boundary: diegocosta.com.br uses
  `app/diegocosta.com.br/not-found.tsx` (Server Component); the multi-locale domains use
  `app/<domain>/[locale]/not-found.tsx` (Client Component, reads the
  translator context) so the 404 is localized. Its copy is
  `components.shared.notFound.message`.

## Conventions

- TypeScript everywhere. `~/*` import alias = repo root (see `tsconfig.json`).
- Components live in `components/<domain>/` (one per site) or `components/shared/`.
- CSS Modules, co-located per component folder (`components/shared/X/index.tsx` +
  `styles.module.css`). No global CSS beyond `app/globals.css`.
- Match the style of surrounding code; keep diffs minimal.
- Don't add dependencies without a clear need.
- **Git commits:** [Conventional Commits](https://www.conventionalcommits.org/)
  (`type(scope): subject`), with scope chosen as follows:
  - Change lives entirely (or mostly) under `app/<domain>`, or spans
    `app/<domain>` plus other files that are exclusive to that domain (e.g. a
    component or lib only that domain uses) → scope is `<domain>`.
  - Change is only in `components/shared/`: scope is the component name, e.g.
    `fix(themeswitcher)`.
  - Change is only in `components/<domain>/`: scope is `<domain>`, or
    `<domain>.component` for a component inside it, e.g.
    `feat(diegocosta.me.lightbox.actionbutton)`, `fix(diegocosta.com.br.article)`.
  - Anything else (libs, other standalone files) → scope is the file name,
    e.g. `fix(htmllang)`.
  - Never add a `Co-Authored-By` trailer (or any other AI attribution) to
    commit messages.

## Gotchas

- Editing `app/<domain>/config.ts` locales or `public/<domain>/translations/`
  keys? Keep the JSON files in sync across locales — missing keys fall back to
  the default-locale dictionary, extra keys are dead weight.
- `proxy.ts` runs in the edge runtime: no `fs`, no Node-only APIs there.
- These catch-all routes are dynamic; a `notFound()` body streams in on
  hydration. That's expected — the response status is still `404`.
