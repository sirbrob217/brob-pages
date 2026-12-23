# Benjamin Robinson — projects and communities

This public static site introduces Benjamin Robinson’s development projects and
gaming communities. The Ulfgar-Bot command and automatic-feature reference lives
under `site/ulfgar-bot/`; the bot application and configuration remain private.

Only the sanitized `site/data/commands.json` and `site/data/features.json`
exports cross the repository boundary. Do not copy application source,
configuration, Discord IDs, runtime data, logs, or private repository history
into this repository.

## Local preview

Validate the generated data and serve the static site:

```sh
ruby scripts/validate_commands.rb site/data/commands.json
ruby scripts/validate_features.rb site/data/features.json site/data/commands.json
ruby scripts/check_site.rb site
node --check site/assets/app.js
node --check site/assets/reference-examples.js
node --check site/assets/legacy-reference.js
node --check site/assets/raid-catalog.js
node --check site/assets/raid-journal.js
node --test test/*.test.cjs
ruby -run -e httpd site -p 4000
```

Then open `http://localhost:4000` for the homepage or
`http://localhost:4000/ulfgar-bot/` for the bot reference. Existing root links with
`family`, `feature`, or `server` parameters redirect to the reference, preserving
query parameters and command fragments. The homepage works without JavaScript;
the generated reference, raid journal filters and legacy redirects require it.

Development, WoW, and Kingshot have dedicated static pages at `development/`,
`wow/`, and `kingshot/`. The original homepage anchors remain available.
The WoW project cards lead to `/WarbandTracker/` for the Retail addon and
`/WoWUtils/` for its companion desktop tools. Their WebP examples live under
`site/assets/wow/`. Resume content, videos, and rankings remain planned.

## Raid journal

The WoW page links to Eragon’s public Warcraft Logs profile. Its journal at
`raid-journal/` reads `site/data/raid-journal.json` from this site. Keep
Warcraft Logs credentials and raw report exports outside the repository.

Add one reviewed entry per raid, boss, difficulty, character and specialization
from Legion onward. Use the fields `raid`, `boss`, `difficulty` (LFR, Normal,
Heroic or Mythic), `character`, `spec` and `metric` (DPS). Record the best
historical DPS percentile from 0 to 100 in `percentile`. Keep full precision
for comparing specs. The interface displays the integer part.
Use `firstKill` (YYYY-MM-DD), `firstLog` and `bestLog` for the first kill date
and public Warcraft Logs fight URLs. Omit unknown values from these last four
fields. Use `expansion` for the expansion name and `youtube` for the optional
11-character video ID of a matching boss and difficulty. The journal groups
by raid, shows Heroic and Mythic separately and uses Normal as a fallback.
LFR data is excluded before building filters and results. First kills refer to the earliest public logged
fight for that selection. Dates use America/New_York.

## Publishing

GitHub Pages deploys validated pushes and manual runs from `master` only.
Before upload, the workflow resolves the links in `404.html` against the
configured Pages URL so nested errors work on both custom domains and project
sites. Local static servers may show their own error page instead. Documentation data updates arrive as reviewed pull requests
from the private repository's publication workflow. That workflow owns only
the two generated JSON files, updates the `automation/command-documentation`
branch, and leaves site presentation changes to this repository.

## License

Contributor architecture, data ownership, styling, and validation guidance is in
[AGENTS.MD](AGENTS.MD).

The public site code and documentation are available under the MIT License.

## Portfolio assets

The homepage features Ulfgar-Bot and links to the independently hosted
[Kingshot Command Center](https://kingshot-command-center.iamme217.chatgpt.site/).
Titillium Web and JetBrains Mono are served locally. Their Latin WOFF2 files
and SIL Open Font Licenses are in `site/assets/fonts/`.


### Raid Journal Layouts

The journal opens in Cards. Choose Table to compare results in rows, or link
directly to `raid-journal/?view=table`. Switching layouts keeps active filters.
Cards load YouTube thumbnails and open the embedded player on demand.

The encounter order and raid assignments live in `site/assets/raid-catalog.js`.
The two views share the same release order. For same-day launches, single-boss
raids come first except that The Voidspire precedes The Dreamrift.
The Tidebound Grotto opened on World difficulty before
The Venomous Abyss. The combined Warcraft Logs zone is split for display only.

Store boss wallpapers in `site/assets/wow/wallpapers/` and register them by
raid and boss in `bossWallpapers` in `site/assets/raid-catalog.js`. Cards
use supplied artwork as the video poster when a recording is available. Imports leave artwork mappings intact.

Run `node scripts/list_raid_wallpapers.cjs` for the current wallpaper checklist.
Each non-LFR encounter with a recorded percentile appears once unless a video
or wallpaper is already attached to it. Regenerate after importing more kills.

See [raid artwork credits](docs/raid-logos.md) for the Blizzard expansion and
patch logos, which are excluded from the site code’s MIT license.
