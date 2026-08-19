# Phase 1 Design — Demo Page + Base Files

## Overview

Create the PK Central Design System's foundational structure: source CSS files organized by feature, a build pipeline using Lightning CSS, a dev server with watch mode, and a minimal demo page.

## File Structure

```
pkcds/
  src/
    pkcds.css        ← entry point, @import chain
    reset.css        ← custom minimal reset
    variables.css    ← CSS custom properties (tokens)
    typography.css   ← base text styles
    buttons.css      ← button component
  dist/
    pkcds.css        ← built output (bundled + minified)
  index.html         ← demo page
  build.js           ← Lightning CSS build script
  package.json
  .dev/
    phase1-design.md ← this file
```

## Entry Point

`src/pkcds.css` uses plain CSS `@import` to pull in feature files in dependency order:

```css
@import url('./reset.css');
@import url('./variables.css');
@import url('./typography.css');
@import url('./buttons.css');
```

Lightning CSS resolves these imports during build into a single output file.

## CSS Files

### reset.css
Minimal custom reset:
- `*, *::before, *::after { box-sizing: border-box; }`
- Zero margins/padding on body
- `min-height: 100vh` on body
- `-webkit-font-smoothing: antialiased`

### variables.css
CSS custom properties on `:root`:
- Colors: `--color-primary`, `--color-secondary`, `--color-text`, `--color-bg`
- Spacing: `--space-xs` through `--space-lg`
- Typography: `--font-sans`, `--font-mono`, `--font-size-sm/base/lg/xl`

### typography.css
Base text styles using tokens:
- Body font-family and color from variables
- Headings h1-h4 with scale
- Links with primary color and underline

### buttons.css
Button component:
- `.btn` base class (padding, border-radius, cursor, transition)
- `.btn-primary`, `.btn-secondary` variants
- `:disabled` state

## Build Pipeline

`build.js` uses the `lightningcss` npm package:
- Reads `src/pkcds.css`
- Bundles all `@import`s
- Minifies output
- Writes to `dist/pkcds.css`

npm scripts:
- `npm run build` — one-shot build
- `npm run dev` — watch mode, rebuilds on source changes

## Demo Page

`index.html` at project root. Plain HTML, no framework. Links `dist/pkcds.css`.

Sections:
1. **Reset** — shows box model behavior
2. **Typography** — headings h1-h4, paragraph text, links
3. **Buttons** — primary, secondary, disabled variants

## Dependencies

- `lightningcss` — CSS bundler/minifier (npm package)
- `prettier` — already installed, for CSS formatting

## Out of Scope (Phase 2+)

- Bringing styles from existing apps
- Additional components (cards, layout grid, forms)
- CSS layer organization
