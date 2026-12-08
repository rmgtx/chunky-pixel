# Chart and story card APIs

## Text-first findings

The [finding cards and status labels](findings.md) use semantic HTML with `cp-finding` and `cp-status` classes from the distribution stylesheet. No JavaScript import is required.

## Interactive charts

For cumulative daily counts, use [Booking Pace](booking-pace.md) with `mountBookingPace(host, options)` and `readBookingPace(options)`. [Open the standalone example](../examples/pace/index.html) or run `node scripts/find.mjs --id booking-pace` to see its inputs. The [chart catalog](../charts.json) has its own contracts. The story methods and accepted IDs below apply only to story cards.

For paired counts by group, use [Ranked comparison](ranked-comparison.md) with `mountRankedComparison(host, options)` and `readRankedComparison(options)`. Explore [volume, growth and rank](../examples/foundations/index.html#rankings) or run `node scripts/find.mjs --id ranked-comparison`. Both chart APIs support direct module imports, a DOM-free reading and an instance with `read`, `update` and `destroy`.

## Story cards

Use the [interface guide](foundations.md) for control classes, `trackSelection(group)`, `enhancePicker(select)` and [data states](foundations.md#data-states).

`icon(name, size = 18)` returns a decorative Lucide SVG string. See [IconName](../dist/index.d.ts) for the allowed names. Unsupported names and sizes throw. Prefer text labels for actions. The experimental `mountPixelAction` helper has been retired. Remove its setup and teardown and keep confirmation in the action label or adjacent status. Preserve the host's pending state, error handling and announcements.

Creating a new illustration or renderer? See [the sketch workflow and renderer contract](create.md).

Load [dist/chunky.css](../dist/chunky.css) once. Import [dist/index.js](../dist/index.js) as an ES module from a web server or bundler. For a standalone page that works when opened as a file, start with [the bundled starter](../examples/starter/index.html). Its editable files are [src/starter.html](../src/starter.html) and [src/starter.js](../src/starter.js).

## Choose a contract

`stories` is the [catalog](../stories.json) exported as an array. Treat it as read-only. Each entry includes its ID, story, topic group, style, cadence, purpose, data requirements, limitations, renderer path, starting index and three samples. `node scripts/find.mjs --id curtain` prints one complete record.

`readStory(id, data)` is a pure function. It returns `{title, value, detail}` and can run in Node. Use it in server-rendered summaries, tables and data checks. Readings use English labels and US number formatting.

`mountStory(emptyElement, id, options)` owns one figure inside an empty element. It draws a decorative canvas and a visible text caption. Provide exactly one of `{data}` or `{sample: 0 | 1 | 2}`. Omitting options uses the starting fixture. A fixture is appropriate for a prototype. Pass explicit data for a real reading.

`update(options)` replaces a whole reading, validates it first and resets the appropriate animation. An invalid update keeps the last valid reading. Handle errors in your app and mark a retained result as stale. `destroy()` cancels frames, releases listeners and observers and removes the figure. A destroyed handle cannot be updated. Mount in a client lifecycle hook and call destroy during cleanup.

## Accepted data

All keys are required. Inputs are finite numbers unless stated. Counts are nonnegative safe integers. Each total must be positive and cover the same population as its numerator. Invalid keys, ranges or types throw. Preserve the source values for drill-down.

| ID | Data example | Meaning and boundaries |
| --- | --- | --- |
| `arch` | `{earlier:36, count:42, total:100}` | Timed first scans before the last 15 minutes, within that window, and overall. The first two are disjoint. The remainder arrived at or after the start. |
| `curtain` | `{before:78, total:100}` | Scanned before start, divided by timed first scans. Each orange seat is one rounded percentage point. |
| `party` | `{size:4, orders:240, total:1000}` | One to eight tickets per selected order, number of orders of that size and total orders. |
| `theatre` | `{scanned:84}` | One verified scan per seat in a fixed 120-ticket sample. Choose another form for a different capacity. |
| `sun` | `{time:"07:21", location:"Lisbon"}` | Local 24-hour HH:mm and a nonempty place. The illustration depicts sunrise. It never reports current time. |
| `chat` | `{referred:400, total:1000}` | Word-of-mouth orders divided by all eligible orders, including nonresponses. |
| `target` | `{value:64, goal:80}` | Energy in kWh, value 0 to 1 billion and goal 0.001 to 1 billion. Ring fill caps at 100 marks. Text reports the actual share and surplus. |
| `storage` | `{used:37}` | Occupied bays in a 60-bay model with a fixed fill order. It cannot infer real locations from a total. |
| `turbine` | `{rpm:12}` | Steady speed from 1 to 60 rpm. One rotation takes 60 divided by rpm seconds. |
| `swell` | `{seconds:6}` | One crest every 1 to 120 seconds. Direction and height are illustrative. |
| `moon` | `{fraction:0.68}` | Illuminated fraction of the visible disk from 0 to 1. Waxing orientation only. |

`terrain`, `venue`, `globe`, `ridge`, `wind`, `route`, `flow`, `calendar`, `distribution` and `warning` are **study-only**. Use sample indices to inspect them. They depend on authored routes, masks, time series or layouts. Their catalog descriptions explain which additional data a general implementation needs.

## Integrate responsibly

- Show a placeholder outside the card while loading. Handle nulls, zero denominators and stale data explicitly. Never replace a missing observation with a sample.
- Provide the time range, coverage and any selection UI in the host. Keep controlled values accessible with a keyboard. Provide a text alternative or table for details beyond the exact caption.
- The renderer uses a 360 × 194 logical artboard. Keep it proportional. The browser bundle handles visibility and reduced motion. Do not add transport controls.
- Host CSS can override surface roles such as `--cp-color-paper`. The base canvas palette is compiled from the resolved chart tokens. Illustration-specific shading and geometry live in [src/art](../src/art).
- Source changes belong in [src/runtime.js](../src/runtime.js), the relevant renderer and the catalog. Add three tested examples and a boundary test. The build generates TypeScript inputs from the first data sample. A change to field names, units, meaning or IDs requires a migration note.

## Verify an extension

Run `npm run build`, then `npm test` and the [browser checks](../README.md#verification). Compare beginning, middle, end and reduced-motion frames. Check the printed quantity against an independent calculation. If an action changes what appears to be measured, change the action.
