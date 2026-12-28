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

No test suite or linter exists. Verification = `npm run build` succeeds + visually check `index.html` (it links `dist/pkcds.css`, so build before opening). The only CI is the tag-driven release workflow (see Deployment below).

## Deployment

- Releases are tag-driven: pushing a `v*` tag (matching the `package.json` version) triggers `.github/workflows/release.yml`, which builds the bundle and attaches it to a GitHub Release. No npm publish — the release asset *is* the artifact. The workflow's last step prints the versioned URL in the job summary and log.
- Hosts consume it with a tag-pinned stylesheet link, e.g. `https://github.com/KinPeter/pkcds/releases/download/v1.0.0/pkcds.css`. The asset filename is stable (`pkcds.css`); the version lives in the tag, so hosts pin an exact version and never upgrade implicitly.
- Ritual: push the branch **first**, then the tag (`git push origin main && git push origin v1.0.0`). Pushing both together in one `git push origin --tags` once left the tag push silent — the tag event was evaluated before the branch update was visible. If a tag push is ever silent, the reset is to delete and re-push the tag: `git push origin :refs/tags/v1.0.0 && git push origin v1.0.0`.
- The same run also mirrors the artifact to Peti's FTP server (a step after the GitHub Release): one folder per tag, `<FTP_FOLDER>/<tag>/pkcds.css`, via curl. `FTP_SERVER` + `FTP_FOLDER` are repo **variables**, `FTP_USER` + `FTP_PASSWORD` are **secrets**. Plain FTP is tried first; if the server demands TLS, the step retries with explicit FTPS (`--ssl-reqd`) and logs which protocol worked. The step skips itself (gracefully) while `FTP_SERVER` is unset. Hosts may pin the FTP mirror instead of the GitHub release — same shape: `ftp://<server>/<folder>/<tag>/pkcds.css`.

## Structure

- `src/pkcds.css` — entry point. Feature files are pulled in via `@import url(...)` which lightningcss resolves at build time. New component files must be registered here.
- Import order: reset → colors → variables → typography → scrollbar → components (button, icon-button, forms, loader, cards, widgets, modal, drawer, progress).
- `index.html` — demo/showcase page for every component; links `dist/pkcds.css`.
- `build.js` — single-file build script: one-off build, plus `watch` mode (dev server + SSE reload).
- `dist/` and `.dev/` are gitignored (build output / working notes) — never hand-edit `dist/`.

## Conventions

- Every class and `@keyframes` name carries the `pkc-` prefix to avoid clashes with host apps in microfrontends: `.pkc-component` base + `.pkc-component-variant` modifiers (e.g. `.pkc-btn` / `.pkc-btn-filled`), hover states guarded with `:not(:disabled)` where relevant.
- Colors must come from `--color-*` tokens (semantic mappings + palette in `src/colors.css`); radii, focus shadow, and the z-index scale live in `src/variables.css`. Never hardcode colors.
- There are no spacing or typography tokens — sizes are literal values (`rem`/`px`) in component files. Component-scoped custom properties (e.g. the loader's `--multiplier`) are fine.
