# brob-pages contributor guide

Apply the shared contributor instructions together with this repository-specific
guide. This is a public static website, not the Ulfgar-Bot runtime.

## Purpose and architecture

The site introduces Benjamin Robinson's development work and gaming communities,
with an Ulfgar-Bot reference. Dedicated development/hobby pages and resume content
remain planned. Do not implement later roadmap items unless in the current task.

- `site/` is the complete GitHub Pages deployment directory.
- `site/index.html` is the static personal homepage; `site/ulfgar-bot/index.html`
  contains the reference shell. `site/404.html` is the fallback.
- Use Benjamin Robinson as the public identity and **Ulfgar-Bot** as the visible project
  name. Use `ulfgar-bot` only for its URL/directory slug. Shared navigation currently links Home, Development, WoW, Kingshot,
  and Bot Reference; Development/WoW/Kingshot lead to homepage sections.
- `site/assets/legacy-reference.js` redirects old root documentation queries
  and method fragments to `/ulfgar-bot/` without dropping query parameters or hashes.
- `site/assets/app.js` renders documentation, navigation, search, and routes.
- `site/assets/styles.css` owns the shared visual system and responsive layout.
- `site/assets/servers/` contains reviewed public server icons.
- `site/assets/examples/` contains owner-supplied reference screenshots;
  `site/assets/reference-examples.js` owns their captions, alt text, dimensions,
  and stable feature/command mappings. Keep this separate from bot-owned exports.
  Reuse approved originals without generating replacements. Caption historical
  screenshots accurately; they may show different bot names or older settings.
  Do not source additional examples from private runtime data without authorization.
- `site/data/commands.json` and `features.json` are sanitized upstream exports.
- `schema/` describes the public data contracts; `scripts/` validates them and
  checks static links. The Ruby validators are dependency-free scripts.
- `test/*.test.cjs` uses Node's built-in test runner, a minimal DOM substitute,
  and temporary fixtures. There is no installation or application build step.
- `.github/workflows/pages.yml` validates changes and deploys `site/` from master.

## Public data and upstream ownership

- Keep private application source, configuration, Discord IDs, player mappings,
  personal dates, runtime state/logs, credentials, and private history out of this
  repository, including context files and test fixtures.
- The bot owns command schemas, runtime permissions, publication decisions,
  public prose, server allocations, and deterministic documentation exports.
  This repository owns presentation, local public assets, and consumer validation.
- The bot's publication workflow updates only the two JSON exports through the
  `automation/command-documentation` branch and reviewed pull requests. Do not
  move site styling or assets into that workflow's ownership.
- Prefer correcting data in the upstream producer and importing both exports
  together. If the owner authorizes an immediate local correction, record the
  required upstream follow-up and add useful regression coverage so the next
  export cannot silently undo it. Never misrepresent local corrections as an
  upstream release or invent a `generated_from` version.
- Keep command and feature `generated_from` versions aligned. Coordinate producer,
  schemas, Ruby validators, JavaScript consumer, and tests for contract changes.
- Use stable public server keys and local icon paths, never live Discord IDs.
  Server names and icons must be approved for public use. Store supplied icons
  locally so rendering does not depend on Discord CDN availability.
- `all-installed-servers` means availability on every installed server; it is
  not a placeholder for an unknown or missing server allocation.
- Kingshot automation is restricted to `noactualplan-2496`, displayed as
  `NoActualPlan#2496`, with `assets/servers/noactualplan-2496.webp`. Preserve the
  regression test for this scope. Upstream metadata is synchronized locally
  and export-equivalence checks passed; merge/workflow publication is pending.
- Kingshot command publication is separate from automatic-feature visibility.
  Internal/hidden commands require reviewed upstream publication decisions;
  documentation must never change runtime authorization or invent commands.
  The owner approved public documentation of `/bear_trap update`, `stop`, and
  `resume`; these retain administrator permissions. `/kingshot admin` remains
  internal. Publication/deployment is deferred until the site scope expands.

## Organization and interaction

- Keep these peer sections, in order: App Interactions, General Commands,
  Automated Features, Gaming Automation.
- Place `/wow` and dungeon signups under World of Warcraft. Kingshot automation
  and any subsequently published Kingshot families belong under Kingshot.
- Bucket other automated features into Community, Events & Reminders, and
  Entertainment. Instagram Embed Fixes and Wordle reminders belong in
  Entertainment. Avoid a standalone Link Embeds bucket.
- Keep grouping in reviewed presentation mappings using stable keys/categories.
  Do not match display names or hide new unmapped content. Unknown categories
  retain a visible fallback bucket. Game grouping must support commands even
  when no matching automatic feature is present.
- Apply grouping consistently to the reference index and sidebar. Remove
  redundant category subtitles inside already-grouped entries. Use title casing
  for automated-feature display labels without rewriting generated source prose.
- Sidebar command families, game parents, and automated-feature buckets use
  native `details`/`summary`, collapsed by default. Open selected parents and
  matching search results so their contents remain discoverable.
  Preserve manually expanded groups through navigation/filter rerenders during
  the visit; temporary search expansion must not overwrite those choices.
- Use full-width navigation rows matching `/help`, not rounded command pills.
  Keep clear hover, focus, current-selection, and disclosure indicators.
- Do not repeat the command-family name/category after expansion. Provide a
  Overview link and the individual subcommand links instead.
- Filter by server before grouping; omit empty groups. Search should include
  game names, WoW, bucket names, and feature descriptions/details.
- Preserve query routes (`family`, `feature`, `server`), command fragments,
  browser history, and scroll behavior. Coordinate any future reference move
  with compatibility routing and upstream bot help URLs.
  The reference now lives at `/ulfgar-bot/`; keep old root redirects working and
  resolve data/server icons using the reference's data-documentation-base.
  Server-filter changes create history entries; back/forward must restore the
  dropdown from the URL before rendering filtered content and navigation.

## Styling and accessibility

- Use the established dark navy/charcoal canvas, layered slate surfaces,
  off-white text, and restrained blue/cyan accents. Prefer existing semantic CSS
  variables; avoid hard-coded light surfaces in forms, tables, notices, or badges.
- Use sans-serif content typography and monospace for commands/code. Preserve
  readable spacing, wrapping for long names/signatures, and responsive layouts.
- Keep server icons circular with a thin muted light border so dark artwork
  remains distinct. Retain fixed dimensions to avoid layout shifts.
- Maintain at least 4.5:1 normal-text contrast and 3:1 for large text and essential
  control boundaries. Palette calculations supplement, not replace, rendered review.
- Preserve keyboard navigation, visible focus (including summary and select),
  semantic heading levels, labeled controls, dark native controls, and reduced
  motion support. Do not rely solely on color for selection or errors.
- Use text-safe DOM construction (`textContent`, `createTextNode`), not HTML
  interpolation of generated documentation or external content.
- Keep this site static and lightweight. Introduce dependencies, APIs, themes,
  or media integrations only when the task needs them. Never expose API secrets
  in browser assets.

## Validation

Run from the repository root after relevant implementation changes:

```sh
ruby scripts/validate_commands.rb site/data/commands.json
ruby scripts/validate_features.rb site/data/features.json site/data/commands.json
ruby scripts/check_site.rb site
node --check site/assets/app.js
node --check site/assets/reference-examples.js
node --check site/assets/legacy-reference.js
node --test test/*.test.cjs
git diff --check
```

Add focused automated coverage for behavior changes. Exercise grouping and
completeness, links, filtering, search, selected state, and disclosure containment
when affected. Keep tests dependency-free where practical. Do not add tests that
merely mirror a reversible cosmetic declaration.

For changed Ruby files, also run `ruby -c` and RuboCop with `--cache false`
using the applicable project/shared configuration. This repository currently
has no Gemfile, RSpec suite, or local RuboCop configuration; do not invent those
commands or install bot dependencies to validate the static site.

Review desktop/mobile rendering and affected states when a browser is available.
The static checker does not validate JavaScript routes, visual contrast, focus,
native dropdowns, or layout. The DOM substitute does not prove browser behavior.
Report screenshot review separately from interactive browser verification.

For local preview: `ruby -run -e httpd site -p 4000`; the reference is `/ulfgar-bot/`.
A user's `127.0.0.1`
VS Code preview may be on a different host and unreachable from the executor.
Report that limitation accurately; supplied screenshots can support visual review.
Do not start a bot process or publish/deploy merely to validate site changes.

## Context and handoff

- Maintain `agent-context/TODO/<change>.md` for ongoing work, following the bot's
  context convention. Record completed versus pending work, decisions, exact
  validation outcomes/limits, upstream dependencies, and the next useful step.
- The active context is `agent-context/TODO/site-expansion-and-dark-mode.md`.
  Update it when completing a slice; move completed work to
  `agent-context/IMPLEMENTED/` when the whole change is finished.
- `agent-context/*` is currently ignored. Keep context public-safe, but do not
  force-add it or change ignore rules unless asked to include it in version control.
- Preserve unrelated user edits and staging. Do not commit generated runtime,
  preview, or test artifacts. Reviewed public assets and sanitized documentation
  datasets are intentional repository content.
- Keep README instructions and CI checks aligned with supported local validation.
  For release notes, follow shared versioned-unreleased conventions if applicable;
  this repository currently has no CHANGELOG.md or independent release version.
- Report local implementation, verification, commits, upstream synchronization,
  and deployment as separate states. Never claim an unperformed step succeeded.
