# Chunky Pixel

A dashboard design system for **whole dots, projected 3D and motion that explains a reading**. Choose a card by the question it answers. Keep the exact answer visible while the artwork moves.

![Six 3D stories showing a mountain climb, section occupancy, rotor speed, ocean waves, stacked storage and lunar illumination](docs/depth.gif)

## Start here

Clone this repo, then open any example’s `index.html` in a browser. The committed pages work offline. GitHub's file viewer displays their source.

| Try | What to explore |
| --- | --- |
| [Benchmarks](examples/foundations/index.html#benchmarks) · [motion preview](examples/foundations/benchmarks.gif) · [chart guide](docs/chart-guide.md#turnout-benchmarks) | Compare one show with the other three nights, inspect their observed range and read a difference smaller than one dot. |
| [Findings](examples/foundations/index.html#findings) · [motion preview](examples/foundations/findings.gif) · [component guide](docs/findings.md) | Compare a headline, an arrival brief and a coverage notice. Change the showtime or scan reports, then copy status colors for paper and night. |
| [Ranked comparisons](examples/foundations/index.html#rankings) · [motion preview](examples/foundations/rankings.gif) · [source](src/foundations/rankings.js) · [integration guide](docs/ranked-comparison.md) | Follow one group across two periods. Compare counts, percentage growth and changes in place. |
| [Booking Pace](examples/pace/index.html) · [motion preview](examples/pace/preview.gif) · [source](src/pace-starter.js) · [integration guide](docs/booking-pace.md) | Explore cumulative counts across different datasets. Drag the date to separate earlier activity from what followed. |
| [Foundations](examples/foundations/index.html) · [preview](examples/foundations/preview.png) · [implementation](docs/foundations.md) | Try [four animated data states](examples/foundations/index.html#states) · [motion preview](examples/foundations/states.gif). Filter a show table, save a view and inspect [gate arrivals](examples/foundations/inspection.png). See the [Ticket Desk review](docs/dashboard-audit.md). |
| [Compare](examples/foundations/index.html#compare) · [Charts](examples/foundations/index.html#charts) · [chart guide](docs/chart-guide.md) | Compare two JtB shows [three ways in motion](examples/foundations/compare.gif). Scrub [booking pace and compare arrival peaks](examples/foundations/charts.gif). Explore [ten chart types](examples/foundations/charts.png), including seven that share a showtime. |
| [Grids](examples/foundations/index.html#grids) · [preview](examples/foundations/grids.png) · [guide](docs/chart-guide.md#time-grids) | Filter the [arrival matrix](examples/foundations/grid-arrivals.gif), switch the [paired shows](examples/foundations/grid-difference.gif) across showtime and move between [calendar periods](examples/foundations/grid-calendar.gif). |
| [Three-card starter](examples/starter/index.html) · [source](src/starter.js) | Switch performances. See the same scans become three metrics with different denominators. |
| [Story gallery](examples/gallery/index.html) · [catalog](stories.json) | 21 cards, 63 readings and seven projected studies. Filter by style, story, motion or topic. Open any card for its data requirements and limits. |
| [Solar dashboard](examples/solar/index.html) · [preview](examples/solar/preview.png) | One location selection coordinates a sunrise, target, hourly curve and globe. |
| [Ticket Desk](examples/venue/README.md) · [preview](examples/venue/preview.png) | A complete fictional festival dashboard with bookings, audience, arrivals and show details. |

All examples use illustrative data. The venue example generates its own 12 performances locally. Its [third-party notices](examples/venue/THIRD-PARTY.txt) accompany the bundle.

## Create original artwork

Read the [creative brief and drawing guide](docs/create.md). Run `npm run sketch -- new-subject` to make a local workspace for a completely new card. It compares the artwork in motion, at rest and at phone width. The production gallery stays untouched until you choose to add it.

[Ideas saved for later](docs/roadmap.md)

## For coding agents

Read [AGENTS.md](AGENTS.md) for the workflow and [DESIGN.md](DESIGN.md) for the visual brief. Then retrieve a chart or story and its inputs. The core tools run on Node 22.13+ without installing packages.

```sh
node scripts/find.mjs --charts
node scripts/find.mjs --id ranked-comparison
node scripts/find.mjs --id booking-pace
node scripts/find.mjs --style 3D --binding data
node scripts/find.mjs --id arch
node scripts/find.mjs --story Counts --cadence "On change"
```

| Resource | Purpose |
| --- | --- |
| [Typed design tokens](tokens/chunky.tokens.json) · [resolved JSON](tokens/resolved.json) · [CSS](tokens/chunky.css) | Edit the DTCG source or consume a flat, unit-bearing value map and semantic CSS variables. |
| [Design decisions](docs/design.md) · [token guide](docs/tokens.md) | Choose the right visualization, mark, color, spacing, cadence and accessible fallback. |
| [Interactive chart contracts](charts.json) · [Booking Pace](docs/booking-pace.md) · [Ranked comparison](docs/ranked-comparison.md) | Explore the typed chart APIs. Verify daily totals with `readBookingPace` or paired group counts with `readRankedComparison` before rendering. |
| [Story contracts](stories.json) · [TypeScript](dist/index.d.ts) · [API guide](docs/api.md) | Discover examples, input shapes, component lifecycle and validation. |
| [Repository skill](.agents/skills/chunky-pixel/SKILL.md) | A short, repeatable design and implementation workflow for tools that discover Agent Skills. |

An example prompt for your agent

> Read AGENTS.md and DESIGN.md. Build a narrow overview from the supplied reservation and first-scan counts. Show which denominator each card uses. Choose a supported binding with scripts/find.mjs. Account for missing timestamps and zero attendance, then check the result on a phone with reduced motion.

## Use a card

Serve this snippet from the repository root, or copy the [distribution](dist/) into your app and adjust the paths. The browser module has no runtime dependencies. With a bundler, import from a local checkout via `chunky-pixel` and `chunky-pixel/styles.css`. No registry download is required.

```html
<link rel="stylesheet" href="./dist/chunky.css">
<div id="arrivals"></div>
<script type="module">
  import { mountStory } from './dist/index.js'
  const card = mountStory(document.querySelector('#arrivals'), 'arch', {
    data: { earlier: 36, count: 42, total: 100 }
  })
  // On a new selection, supply the entire reading.
  // card.update({ data: { earlier: 29, count: 40, total: 80 } })
  // Call card.destroy() when the host unmounts.
</script>
```

The story catalog has **11 data bindings**. Ten other cards are studies with fixed sample geometry. The API rejects custom data for those studies. See [supported inputs and constraints](docs/api.md).

## Verification

```sh
npm run build
npm test
npm ci --prefix examples/venue --ignore-scripts
npm --prefix examples/venue run check
npm ci --prefix tests --ignore-scripts
tests/node_modules/.bin/playwright install chromium
npm run test:browser
```

The first two commands build and test the core. The next two verify the separately bundled React example. After changing shared artwork, controls, selection behavior or tokens, run `npm --prefix examples/venue run build` before its check. The final three install isolated browser tooling and exercise Foundations, ranked comparisons, Booking Pace, gallery, starter, solar, Ticket Desk and the distribution. [CI](.github/workflows/checks.yml) checks committed outputs before rebuilding, so stale artifacts fail.

## Standards and provenance

The token compiler implements a [documented subset](docs/tokens.md) of the [DTCG 2025.10 format](https://www.designtokens.org/TR/2025.10/format/). The generated brief uses the [DESIGN.md alpha format](https://github.com/google-labs-code/design.md/blob/main/docs/spec.md). Agent guidance follows the [AGENTS.md convention](https://agents.md/) and the [Agent Skills specification](https://agentskills.io/specification). Coastline samples derive from [Natural Earth public-domain map data](https://www.naturalearthdata.com/about/terms-of-use/).

This repository is the source distribution. It has no published npm package or hosted service. No license for the original artwork or code has been selected. Third-party materials retain their respective terms.
