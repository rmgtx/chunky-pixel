# Chunky Pixel

Use this repo to build dashboard cards in whole dots or true projected 3D. Read [DESIGN.md](DESIGN.md) for visual intent. Start with the question the reader must answer. Use the smallest relevant slice of the system.

## Build an interface

Start new dashboards with `color.*`, `card.*`, `layout.*` and `type.*`. Use `night.*` for dark surfaces. Reserve `desk.*` and `solar.*` for their respective examples.

Read [Interface foundations](docs/foundations.md) for control markup, typography, interaction timing and keyboard behavior. Use [the working reference](examples/foundations/index.html) to try each state. Shared styles live in `src/ui.css`, and optional segmented navigation lives in `src/segments.js`. Use `src/picker.js` and `src/picker.css` for a single-choice dropdown. See [dashboard coverage](docs/dashboard-audit.md) for patterns in use and gaps. Keep dropdowns, menu choices, segmented selections and CTAs free of pixel illustrations. Use clear text first. A conventional Lucide utility glyph is optional. Put the expressive motion in [data states](docs/foundations.md#data-states) and story art. Rebuild the venue after changing shared styles or behavior.

For text-first summaries use [findings and status colors](docs/findings.md). Pair a scoped claim with evidence and a written status. Use `cp-finding`, `cp-status` and the `status.*` roles in the shared stylesheet. Check incomplete inputs before naming a leader.

Use the [chart guide](docs/chart-guide.md) to choose a measure and an encoding. [Compare](examples/foundations/index.html#compare), [Charts](examples/foundations/index.html#charts) and [Grids](examples/foundations/index.html#grids) are playground prototypes. Keep exact readings visible and use motion to explain the difference or trace a selection. Follow the [dot alignment guide](docs/dot-alignment.md) for stacked marks, line connectors and spacing through motion.

## Reuse an interactive chart

List reusable charts with `node scripts/find.mjs --charts`. For a running total with a date cutoff, run `node scripts/find.mjs --id booking-pace`. Read the [Booking Pace contract](docs/booking-pace.md) and adapt the [working example](src/pace-starter.js). Pass consecutive daily increments and a unit to `mountBookingPace`. Preserve verified zeroes and reject missing days. Check the cutoff with `readBookingPace` and keep the same axis ceiling across comparable filters. The [chart catalog](charts.json) is separate from the story IDs accepted by `mountStory`.

For counts across two periods, run `node scripts/find.mjs --id ranked-comparison`. Use the [ranked comparison contract](docs/ranked-comparison.md) and [playground source](src/foundations/rankings.js). Join periods by stable group ID. Choose `volume` for counts, `growth` for percentage change or `rank` for movement in the standings. Verify ties, missing counts and zero baselines with `readRankedComparison` before mounting.

## Invent original artwork

For a new asset, read [the creation guide](docs/create.md) first. The catalog is open-ended. Invent a new subject, encoding, composition and action when they serve the question. Try distinct concepts, build the strongest still and animate only what earns its place. Run `npm run sketch -- new-subject` to explore locally without changing the gallery. No existing ID or binding is required for a design study.

## Find what to reuse

- Run `node scripts/find.mjs --binding data` or filter by `--style 3D`, `--story Paths`, `--cadence Once` or `--group Venue`. Use `--id arch` to get the full contract and samples. The source is [stories.json](stories.json).
- Use [docs/api.md](docs/api.md) and [src/starter.js](src/starter.js) for real data. Bind only supported inputs. A study has fixed geometry. Never relabel a study as a live metric.
- Look up roles in [tokens/resolved.json](tokens/resolved.json). In CSS use the corresponding `--cp-*` variables from [dist/chunky.css](dist/chunky.css). Edit [tokens/chunky.tokens.json](tokens/chunky.tokens.json) to change a role. Read [docs/tokens.md](docs/tokens.md) for aliases and scope.
- Use [docs/design.md](docs/design.md) to choose a mark and its meaning. Open [examples/gallery/index.html](examples/gallery/index.html) for all variants. For a full dashboard inspect [examples/venue/README.md](examples/venue/README.md) or [examples/solar/index.html](examples/solar/index.html).

## Preserve the character

Sunrise, Referral source and Final 15 minutes are the flat references. Use big whole circles, visible gaps and a faint unused grid. Fine dots need projected geometry or a secondary job. Never slice a mark to flatten a boundary. Identify the unit and denominator in text. Missing and zero differ.

Explain what the motion teaches. Choose a loop, a single reveal, a change highlight or a still. Never add play, pause, replay, a motion toggle or a decorative orbit. Honor reduced motion and keep data readable in the settled frame. Use keyboard-accessible controls and visible focus.

## Change and verify

1. Edit the sources under `src/`, the catalog and tokens. Edit the prose for DESIGN.md in `src/design.md`. Do not hand-edit `dist/`, token outputs or the bundled gallery and starter.
2. Run `npm run build` and `npm test` with Node 22.13+ from the root. For venue, token CSS or shared artwork changes, also run the [venue rebuild and checks](examples/venue/README.md#rebuild).
3. For visual work run the [browser checks](README.md#verification) and inspect desktop, phone and reduced motion. Confirm a still frame gives the same answer. Include generated files with their sources.
4. Keep examples fictional, local and reproducible. Exclude production exports, identifiers, credentials and absolute host paths. Do not publish packages or deploy examples as part of a design edit.
