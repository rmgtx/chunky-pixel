# Ranked comparison

Which branch handled the most loans? Which grew fastest? Which rose in the standings? Use the same two periods and the same group IDs for all three questions. A small branch can grow faster than the leader while remaining far behind in volume.

[Open Rankings in Foundations](../examples/foundations/index.html#rankings) · [See the motion](../examples/foundations/rankings.gif) · [Playground source](../src/foundations/rankings.js) · [TypeScript](../dist/ranked-comparison.d.ts) · [Chart catalog](../charts.json)

Run `node scripts/find.mjs --id ranked-comparison` for a ready-to-use options object and its expected reading. Import `mountRankedComparison` and `readRankedComparison` from `chunky-pixel/ranked-comparison` or the package root. Load `chunky-pixel/styles.css` once.

## Pick the question

| View | Sort order | What to follow |
| --- | --- | --- |
| `volume` | Current count, highest first | Paired tracks share a ceiling. Compare their ends to find the absolute difference. |
| `growth` | Percentage change, highest first | Read the signed change from zero. Check the previous count before drawing conclusions about a large gain. |
| `rank` | Current count, highest first | Follow one group from its previous place to its current place. A climb can reflect another group's decline. |

## What the pixels explain

In the playground, choose Check-ins and compare 5 PM with 6 PM. Friday went from 310 to 467 check-ins. That is an increase of 157, or 50.6%, and a climb from fourth to second. Select Saturday to follow a decline instead. Switch to Loans to see a much smaller branch grow quickly and a branch without a baseline.

- **Volume.** Each row has two tracks. The top shows the earlier count and the bottom shows the later count. Shared positions resolve first. Orange fills the extra portion of whichever track is longer. During an update with the same scale, matching dots stay put and the changed boundary moves.
- **Relative change.** The center is zero. A decrease grows left and an increase grows right. The symmetric axis adapts to the largest change in the current comparison. Compare the printed percentages when switching scales. A zero baseline has no percentage.
- **Movement in rank.** Trace the selected row from the open dot on the left to the solid dot on the right. A brighter mark identifies an actual reversal of order. The path connects two observations. Intermediate positions are illustrative.

The number of visible slots depends on the available width. Round only the artwork. The row values and table retain exact counts. Press Up, Down, Home or End while a row is focused to select another group. Use **Chart input** to copy or replace the JSON for all three views together.

## A working example

Serve this page from the checkout root. The fictional library compares two full weeks. The summary stays attached to the selected branch even when its position changes.

```html
<link rel="stylesheet" href="./dist/chunky.css">
<section aria-labelledby="loans-title">
  <h2 id="loans-title">Library loans by branch</h2>
  <div id="loans"></div>
  <p id="summary"></p>
</section>
<script type="module">
  import { mountRankedComparison, readRankedComparison } from './dist/ranked-comparison.js'

  function summarize(row) {
    const count = n => n === null ? 'unavailable' : `${n} ${options.unit}`
    document.querySelector('#summary').textContent = [
      row.label,
      `${options.priorLabel}, ${count(row.prior)}`,
      `${options.currentLabel}, ${count(row.current)}`
    ].join(' · ')
  }
  const options = {
    unit: 'loans', priorLabel: 'Jun 1–7', currentLabel: 'Jun 8–14',
    view: 'volume', max: 100, selected: 'east', onChange: summarize,
    data: [
      { id: 'east',  label: 'East',  prior: 40,   current: 60 },
      { id: 'west',  label: 'West',  prior: 80,   current: 60 },
      { id: 'north', label: 'North', prior: 0,    current: 24 },
      { id: 'south', label: 'South', prior: null, current: 12 }
    ]
  }
  const reading = readRankedComparison(options)
  summarize(reading.rows.find(row => row.id === reading.selected))
  const chart = mountRankedComparison(document.querySelector('#loans'), options)
  // Call chart.destroy() when the host unmounts.
</script>
```

East went from 40 to 60 loans, up **20** or **50%**. West dropped from 80 to 60, down **25%**. They now share first place, so North ranks third. North gained 24 loans from a verified zero and has no defined growth percentage. South lacks a prior report. Its current 12 loans count toward the current ranking only.

## Prepare the data

1. Choose one unit, two clearly labeled periods and a consistent population. Compare equivalent reporting windows. If a period is incomplete, disclose the coverage or wait for matching data.
2. Join both periods by a stable, unique string `id`. Include each group once with a readable `label`. Keep IDs stable when labels change, and never use the current position as the ID.
3. Provide a nonempty `data` array. Each `prior` and `current` is a nonnegative safe integer or explicit `null`. Preserve verified zeroes. Use `null` for unknown observations. If no groups are available, show an [empty state](foundations.md#data-states).
4. For comparable volume filters, set the same positive safe integer `max` covering all counts across both periods. Without a ceiling the chart uses the largest observed count, with a minimum of 1. Use a stable group set when tracking rank changes. Filtering groups recomputes their places.

## Interpret the reading

`readRankedComparison(options)` runs without a DOM. It returns `{ unit, priorLabel, currentLabel, view, max, selected, rows }`. The selected value is an ID. Defaults are `volume` and the first row in the sorted view. Every row keeps its ID, label and counts and adds the following measures.

| Field | Meaning |
| --- | --- |
| `delta` | Current count minus prior count. Unknown if either count is missing. |
| `growth` | Percentage change, so `50` means +50%. Unknown if either count is missing or the prior count is zero. |
| `priorRank`, `currentRank` | Place among reported counts in that period. Equal counts share a place and skip the next positions, as in 1, 1, 3. A missing count has no rank. |
| `move` | Prior rank minus current rank. Positive means a climb. Unknown if either rank is missing. |

Ties keep their input order. Unavailable values sort last for the active measure. To order groups by the raw number gained or lost, sort a copy of the rows by descending `delta`, placing nulls last. The three built-in views do not sort by this measure. A tie in printed percentages can hide a small difference. Use the underlying counts to verify close calls. When coverage differs, identify which groups reported in each period before interpreting rank changes.

## Keep selection and motion meaningful

- `chart.read()` returns the active reading. `chart.select(id)` selects an existing group. `onChange(row)` receives the selected row only when user interaction or `select` changes the ID.
- `chart.update(nextOptions)` takes a full replacement, including any callback. Pass `selected` to choose a specific row. Otherwise the chart keeps the previous ID when present. To switch views while preserving a user's selection, leave the initial `selected` out of the replacement. Refresh any external summary from `chart.read()` after updating.
- `chart.destroy()` releases the chart. Remove any host listeners separately.

Use the built-in motion to compare the two periods and follow the selected group. Keep exact counts and signs readable in the settled view. Check a decline, a tie, a zero baseline, missing coverage and a reordered dataset at phone width with reduced motion. Follow the [dot alignment guide](dot-alignment.md) when adding another treatment.
