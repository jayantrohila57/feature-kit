# Visual border cleanup: verification

## Scope

Development baseline: `1a5e1311a37113d5b4b9955f9bac7f8203665e31`. The public baseline was main `3da87ef82707bd49acef6df9ee0c76719aa6338a`. The goal is narrower than a redesign: preserve the structural layout rails and real section boundaries, eliminate decorative internal grid cells and outlines around every item, and keep compact Mira-style spacing. Preserve the generous interactive preview stage padding, focus cues, actual field/control borders, common contracts, and all installation/navigation behavior. No new feature, dependency, theme, typography, MDX content, native primitive, feature source, registry or generated example changes.

## Actual reference

Inspected [Better Auth Introduction](https://better-auth.com/docs/introduction), [Basic Usage](https://better-auth.com/docs/basic-usage), and [Plugins](https://better-auth.com/docs/plugins), 12 actual browser captures (390/1440 × light/dark × three pages). The reference uses grouped sidebar sections and unboxed child links, hierarchy and whitespace between ordinary text headings, a simple TOC, compact code surfaces, and plugin rows grouped by purpose. It still uses structural rails and table separators. Feature Kit retains its own brand, blue accent, layout rails, responsive menus, installable catalogs and live preview functionality; no reference code or styling copied.

## Site-only changes

- The homepage retains hero content, CTAs, diagrams and genuine section rails, but removes nine framed empty spacer rows and individual heading/paragraph/icon-cell dividers. Its feature links are one continuous collection.
- The shared `SiteLinkCardGroup` presents direct card items without exterior per-card outlines: one shared block separator between rows; on two-column widths a logical inline-start separator only for the second item in a row. No empty item or outlined odd tail. Applies to home, catalog, block gallery, source/related links and MDX references. Each individual card keeps one clickable surface, content/illustration, hover and keyboard focus.
- Header/footer/desktop sidebar/mobile sheet/TOC use a restrained layout perimeter and meaningful section grouping, not borders on individual icon cells and rows. Desktop navigation and TOC rows are 36px; mobile rows remain 40px. Sticky header/TOC/breadcrumb heights and offsets unchanged. The active link indicator stays visible.
- Ordinary headings and inline code rely on hierarchy/tint instead of extra borders. H2 section boundaries retained, callout/step groups use appropriate tint or inter-step separators; API table rows remain semantically associated and separable; no internal cell grid.
- Preview, Code, Agent prompt, install and Import Builder retain meaningful surface boundaries, device canvas/width, actual form controls, keyboard focus and input borders; unnecessary nested toolbar and metadata borders and blank rails removed. Settings behavior, preview localization, source/registry links and exact clipboard content preserved.

## Measured before/after

52 actual matching browser views: 13 representative pages (home, documentation, installation, components index and Combobox, both kit overviews, checkbox binding, Sign in, feature catalog, field workspace variant, block gallery and Import Builder) × 390/1440 × light/dark. Measurements count visible DOM CSS border sides, excluding SVG/hidden/aria-hidden items, intrinsic input/checkbox/radio/slider elements and actual preview canvas controls. These are repeatable sampled DOM counts, not a pixel-derived count of every line on the site.

| Measure                                      | Before | Final after |    Change |
| -------------------------------------------- | -----: | ----------: | --------: |
| Counted visible decorative/site border sides | 10,804 |       2,956 |    −72.6% |
| Counted fully outlined elements              |  1,138 |         186 |    −83.7% |
| Individual fully outlined card occurrences   |    304 |           0 |     −100% |
| Rendered card occurrences                    |    304 |         304 | unchanged |

Separate 30-state panel sample (390/768/1440, light/dark, installation, import, Preview, Code, Agent prompt) measured 2,344→1,286 visible border sides (−45.1%) and 1,405→515 decorated elements (−63.3%); 27/27 intrinsic preview/control complete outlines preserved. Retained prior and final actual screenshot/log manifests. Manual inspection checked the reference, direct before/after views and representative final screenshots; automated complete-route geometry backs up the visual sample.

## Final integrated verification

- Pinned frozen dependency install, Biome (331 files before this evidence report), all 29 tests, generated registry and source checks, all workspace typechecks, optimized production-canonical build, and `git diff --check` passed. All modifications are site wrappers/style; shared UI `--radius: 0.55rem` unchanged and no file under `packages/ui` or any native/registry/generated source changed.
- Final exact **1,776 viewport screenshots/checks** (148 pages × 320/390/768/1440 × light LTR/dark LTR/dark synthetic document RTL plus actual persisted Arabic/RTL preview settings), and 32 representative full pages; 2,556 preview occurrences, 3,216 card occurrences. No duplicate IDs, clipping, missing preview, horizontal page overflow or JS/network errors. All 40 field variant routes have live previews. Mobile default and canvas padding ≥40px per side retained, toolbar at most 144px LTR/152px RTL, compact sticky stack ≤121px. Reviewed all 12 overview contact sheets and representative detailed sheets/screenshots; not a manual full-resolution review of every image.
- Separate exact **156 grouped-card cases**, 276 continuous groups, 924 cards, 72 odd-count groups across responsive light/dark/RTL. Per-group no perimeter; exact logically oriented inter-item edges, no gaps or phantom items; no nested interactive elements, no page overflow/errors, keyboard focus outline ≥2px. The original per-card full outlines are absent.
- Exact rendered navigation/indexing: 148 SSR and 148 hydrated routes (**296 actual visits**), sitemap/canonical 148, 148 distinct titles/descriptions on both passes, 948 internal fragments, 31 preserved aliases and 150 other internal paths, no network/JS errors, duplicate IDs or overflow. Canonical production origin retained.
- 82 readable Markdown responses and LLMS links, 62 registry items native schema and generated byte parity, 100 dependency edges, 25 example sources mapped to 69 docs, three skills, exactly 2,280,470 bytes verified. No change to generated source, authored MDX, registry dependency or published code.
- 45/45 actual three-target Code/Agent prompt clipboard combinations byte-identical to Phase 7 installed-consumer evidence, and both quick-start setups. 80 real search queries, another eight copy cases and 481 authored heading targets; grouped keyboard navigation / shortcut / Escape focus; six-mode actual skip-link/Combobox interaction and copied code/prompt, also byte-identical Phase 7. Four live settings/device/preset/pan/Fit/locale/keyboard flows and both physical RTL pan/search arrow/focus light/dark; measured focus ratio ≥4.33. All passed.
- 57 exact Import/API checks (four viewport flows in both layouts and 53 API route/width cases); selected row clears sticky bar, exact target directories/commands unchanged, labeled mobile row headers and geometry correct. Nine actual profile/checkbox/object sign-in lifecycles, 14 advanced conditional/dependent/edit/wizard/repeatable/async/layout flows, four-width heading anchors/drawer/TOC/history-at-heading, errors/reset/focus/typed payload with synthetic data only. 922 sampled visible text contrast measurements, minimum 5.17:1, zero below 4.5:1. No new regression observed.
- No fresh native install is needed for a site-only style change whose public source/registry and copy bytes match the already-installed Phase 7 and production evidence. This checks behavior of the docs UI itself. All evidence and actual screenshot manifests retained for independent review.

## Limitations

This is a site presentation refactor, not a redesign of native published controls or an enterprise accessibility certification. The previously documented native cross-route Back arbitrary-position caveat is unchanged; exact heading anchor and native Back-at-heading regression remains checked. No product backend/account mutation, no provider setup changes, no deployment by this verification. CI and independent review required before dev merge.
