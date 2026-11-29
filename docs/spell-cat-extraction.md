# Spell Cat extraction

## Upstream and license boundary

The independently maintained source is
[BlueFM/spell-cat](https://github.com/BlueFM/spell-cat), release `v1.0.0`,
commit `6ce92e7e3e8aa793b9316bf9ffa4372f1f5bd28e`.
Its [code-only CI](https://github.com/BlueFM/spell-cat/actions/runs/46285781681)
passed. The first public commit contains 20 text files and no image files or
embedded raster artwork.

The software and generated geometric placeholder are MIT. Original illustrated
cat artwork is not included upstream and is not licensed by that MIT grant.
The maintainer requests no commercial use of that appearance; its upstream
redistribution/adaptation permissions remain unconfirmed. Do not copy the
site's images, screenshots or derived art into the upstream repository.

The existing site images remain at their original URLs and are unchanged:

| File | SHA-256 |
| --- | --- |
| `static/img/wizard-cat/sprites.webp` | `8c2d1595b47a8ad1e17ecfe9c0023847ec049d2fbc8423708c4a8bcf8fba48d1` |
| `static/img/wizard-cat/idle.webp` | `a26e7320754d9d90601f95bbdc721707bcc45a0e90bf2a4ee6baec8476ba8d72` |

Keeping these existing site files does not grant a new redistribution license.
The public standalone demo does not contain, fetch or hotlink them.

## Site integration

- `static/spell-cat/` is a code-only vendor directory. `VENDOR.json` pins the exact
  upstream commit and canonical Git-blob SHA-256 values for all copied files.
- `tools/sync-spell-cat.cjs` copies only an explicit text-file allowlist from a
  clean, committed sibling repository. It does not copy `.git`, private art,
  tests, dependencies, screenshots or arbitrary assets. Unexpected existing
  vendor files cause an error instead of being silently overwritten/deleted.
- `static/js/guardian.js` is now a small site adapter, not a second renderer.
  It explicitly opts into `/guardian/status.json` and keeps the previous
  `vanblue:spell-cat:v1` preference key.
- Existing SSR markup has `data-spell-cat-manual`, so the adapter gets the first
  mount with those site settings. `SpellCat` reuses the existing DOM and Canvas;
  `Guardian` is the compatibility alias.
- `navigation.js` recognizes the independent library as the seventh runtime.
  Its content-version guard rejects a changed library URL before mutating the
  current document, just as it does for the other site runtimes.
- `base.html` loads the versioned independent CSS/JS, then the adapter. The old
  CSS URL remains served for already open older documents but is no longer
  linked by newly built pages.

The project page is `/projects/spell-cat/`; the isolated, code-generated demo
is `/spell-cat/demo/`. Full document refreshes create a new JS realm. Keeping a
single Canvas through navigation requires a persistent host shell, not a
promise of cross-document browser state.

## Verification before the website release

- Public standalone Chrome suite: 31 groups, zero default image-network or
  status requests, zero external requests/errors; original art explicitly skipped.
- Explicit private compatibility suite: 35 groups, including original-image
  SSR/desktop/mobile/spell/idle/fallback checks. This does not grant art rights.
- Preservation checks: 33 original render/physics/interaction functions, 16 CSS
  keyframes and the magic-effect SVG match the previous site implementation.
- Integrated built-site regression: 9 navigation groups, 10 settings/interaction
  groups, 6 longer-idle groups / 14 gesture cases, all passed.
- Eight desktop/mobile layouts across the Projects list, detail, and both demo
  pages: no overflow, visible text at least 12px, compatible alias, same-instance
  demo navigation, and no original-art/status requests from the isolated demo.
- Zola 0.23.6 built 13 pages and 5 sections; `git diff --check` passed.

These are pre-release checks. Actual website deployment and live resource bytes
must be verified against the website commit, not inferred from the upstream CI.
The workspace-root handoff records that final publication receipt separately.
