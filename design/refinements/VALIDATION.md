# Moonlit refinements — local verification

Date: 2026-11-29 (Asia/Shanghai).

**This document records local pre-release checks, not production verification.** The refinement branch is `feat/moonlit-refinements`, based on `dfc33cc`. The user authorized release on 2026-11-29; these local results do not assert whether a later push/deployment succeeded. Production verification must follow the actual release.

## Environment and build

- Zola 0.23.6: 12 pages and 5 sections built successfully.
- All six site JavaScript entry points passed Node syntax checks; `git diff --check` passed.
- Real headless Chrome on Windows, with isolated workspace profiles and browser contexts.
- HTTPS requests were intercepted and answered from the final local Zola build. The production origin in screenshots is a fixture URL, not evidence of a live-server test.
- The Guardian status endpoint used a local fixture. No visitor statistics in these tests are production measurements.

## Typography and responsive checks

[Structured results](<validation.json>): **38 route/viewport checks plus 32 additional responsive layouts**, no browser errors.

- All 19 page routes were checked at 1440px desktop and 390px mobile.
- Home, publications, CCF deadlines and Lab were additionally checked at 320, 375, 640, 840, 841, 900, 1024 and 1920px.
- Computed HTML interface text sizes are at least 12px, including metadata, sidebar deadline links, cat settings, hidden help and mathematical superscripts/subscripts.
- Both local Fraunces weights, 400 and 600, load successfully. No external font requests are needed.
- Home name is at most 56px on desktop and 36px on the tested mobile layout. Navigation text is at least 15px.
- Homepage and sidebar render identical shared portrait markup. The homepage portrait container has no background panel or arched border.
- Publication entries and paper prose use the Times New Roman / Times stack. Other prose uses Fraunces.
- No whole-document horizontal overflow; narrow menus, expanded help and no-JavaScript navigation remain usable.

“Roman” is provisionally interpreted as a classic Roman serif typeface, not as Roman-numeral numbering. That interpretation was not explicitly confirmed; the original numerical ordering is retained.

## Continuous cat across navigation

[Built-public results](<navigation-validation.json>): **9 groups passed**, no browser errors.

- Original Guardian DOM, Canvas, 2D context, API, state and JavaScript realm remain the same, without disconnecting the cat.
- Position, selected spell, visibility/roaming preferences and active cast/wake timer IDs survive internal navigation; the RAF clock continues advancing.
- Home → paper → CCF → Lab → Back/Forward → Home and repeated loops introduce no extra cat status requests or accumulating page listeners, timers or RAF callbacks.
- CCF filtering, deep links, async history restoration and Lab controls remain functional.
- Title, canonical/citation/JSON-LD metadata, page styles, anchors, focus, history and cancellation/race handling are verified.
- Downloads, static assets, external links and modified/new-tab clicks retain native behavior.
- Failures, unknown scripts and mismatched runtime versions fall back to real document navigation. Version mismatches are rejected before applying new page DOM/CSS.

## Existing cat interactions

[Local regression results](<guardian-validation.json>): **10 groups passed**, no browser errors.

Selection without casting, repeated casting, independent moon settings, hide/show, keyboard focus, dragged panel anchoring, narrow/short viewport clamping, reduced motion, blocked storage and still-image fallback all passed on desktop/mobile.

## Follow-up: longer idle gestures

[Duration-specific results](<idle-duration-validation.json>): **6 groups / 14 desktop and mobile gesture cases passed**, no browser errors. All seven gesture durations are doubled: slow blink 2.6s, double blink 2.5s, look 7.2s, tail 5.6s, stretch 4.8s, shake 2.2s, doze 9.6s.

Blink frame timing and CSS animation duration match the longer JavaScript deadlines. Gestures remain active beyond their original deadlines and clean up at their new deadlines. Random cooldowns remain 5–10s on desktop and 7–12s on mobile. A doze already beyond its old 4.8s lifetime retains the same instance, start time and deadline across page navigation. Casting/settings still interrupt immediately, and reduced motion cancels/suppresses the gestures.

The 9-group built-public navigation suite and 10-group cat interaction suite were also rerun successfully after this change; their snapshots now pin the updated source hashes. No screenshots were repeated for this timing-only change.

## Favicon and final integration

[Favicon geometry and browser decoding](<favicon-validation.json>): the shared Moon/V/star SVG is backed by a three-frame 16/32/48px 32-bit ICO, a 32px PNG and an opaque 180px Apple touch icon. Every icon and the shared header SVG use content-versioned URLs to bypass the old blue SZ cache. Native-size rasters and their decoded ICO frames match byte for byte.

The final integrated local build repeated all 70 typography/responsive cases and all 9 navigation groups successfully, with no browser errors. Results and screenshots were saved before stopping lingering post-run browser/test cleanup shells. These local assertion verdicts are not deployment evidence; release status and actual HTTPS assets must be checked separately.

## Integrity

Academic content, configuration/URLs, scientific data, artwork, and the original Grimoire business code are unchanged from the baseline. Following the user's request for longer idle gestures, Guardian changes are limited to doubling seven gesture timelines and their blink frame intervals; spell/settings behavior and gesture cooldowns are unchanged. Lab and CCF scripts only receive navigation-compatible lifecycle/cleanup integration; their scientific content and computation are not rewritten.

The original sprite atlas and idle image hashes remain unchanged. The new regular Fraunces binary matches its recorded official-source SHA-256. Every final CSS/JS/font artifact used here matches its corresponding local source bytes.

## Preview

[Desktop homepage](<home-desktop.png>) · [Mobile homepage](<home-mobile.png>) · [Shared sidebar portrait](<sidebar-desktop.png>) · [Publications](<publications-desktop.png>)
