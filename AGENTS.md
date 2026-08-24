<IMPORTANT_SUPERPOWERS_OVERRIDES>

Prioritize the following overrides when using skills provided by Superpowers, and also as general rules when working on implementations.

1. Always write spec, plans, reports and other temporary files under the ./.dev/ folder inside this project.

</IMPORTANT_SUPERPOWERS_OVERRIDES>

# PK CDS (PK Central Design System)

Plain-CSS design system bundled by Lightning CSS into one minified artifact (`dist/pkcds.css`) intended to be served from a CDN and loaded by apps/microfrontends. Hard constraint from the spec: **no CSS preprocessors** — plain CSS only, no Sass/Less/PostCSS.

## Commands

- `npm run build` — bundle + minify `src/pkcds.css` → `dist/pkcds.css`
- `npm run dev` — build, then poll `src/` every 2s and rebuild on change. Also starts a static server at http://localhost:5173 with live CSS hot-reload: the served HTML gets an injected script that listens on `/__reload` (Server-Sent Events) and cache-busts the stylesheet link after each rebuild, without a full page reload. The injected script only exists in the served response; `index.html` on disk is never modified.
- `npm run format` — Prettier over `src/`

No test suite, linter, or CI exists. Verification = `npm run build` succeeds + visually check `index.html` (it links `dist/pkcds.css`, so build before opening).

## Structure

- `src/pkcds.css` — entry point. Feature files are pulled in via `@import url(...)` which lightningcss resolves at build time. New component files must be registered here.
- Import order matters: reset → variables → typography → components.
- `dist/` and `.dev/` are gitignored (build output / working notes) — never hand-edit `dist/`.

## Conventions

- All values come from design tokens in `src/variables.css` (custom properties like `--color-*`, `--space-*`, `--font-size-*`). Never hardcode colors, spacing, or sizes.
- Component classes: `.component` base + `.component-variant` modifiers (e.g. `.btn` / `.btn-primary`), hover states guarded with `:not(:disabled)` where relevant.
