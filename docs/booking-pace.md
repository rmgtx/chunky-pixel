# Booking Pace

Use this interactive chart to answer **how much had accumulated by a date, and how much came later?** Use daily counts of completed tasks, parcels shipped, visits or other events that can be added together. For a balance, a daily rate or a metric that can fall, choose a [different chart](chart-guide.md#ten-chart-types).

[Try different datasets offline](../examples/pace/index.html) · [Starter source](../src/pace-starter.js) · [TypeScript](../dist/index.d.ts) · [Chart catalog](../charts.json)

Run `node scripts/find.mjs --id booking-pace` to retrieve the contract. Import `mountBookingPace` directly. The separate `mountStory` API accepts IDs from the story catalog only.

For a smaller browser module, import `mountBookingPace` and `readBookingPace` from `./dist/booking-pace.js` or the local package subpath `chunky-pixel/booking-pace`. Load `dist/chunky.css` once. Named types include `BookingPaceDay`, `BookingPaceOptions`, `BookingPaceReading` and `BookingPaceHandle`.

## A working example

Serve this HTML from the checkout root. The chart owns its dark plot, labels and date control. The host supplies a heading, an exact summary with units and a table. The table stays readable without the module.

```html
<link rel="stylesheet" href="./dist/chunky.css">
<section aria-labelledby="title">
  <h2 id="title">Tasks completed</h2>
  <p id="summary"></p>
  <div id="pace"></div>
  <details>
    <summary>Daily counts</summary>
    <table>
      <thead><tr><th>Date</th><th>Tasks completed</th></tr></thead>
      <tbody id="days">
        <tr><th scope="row">2024-02-28</th><td>14</td></tr>
        <tr><th scope="row">2024-02-29</th><td>0</td></tr>
        <tr><th scope="row">2024-03-01</th><td>9</td></tr>
        <tr><th scope="row">2024-03-02</th><td>7</td></tr>
      </tbody>
    </table>
  </details>
</section>
<script type="module">
  import { mountBookingPace } from './dist/index.js'

  const data = Array.from(document.querySelectorAll('#days tr'), row => ({
    date: row.cells[0].textContent,
    count: row.cells[1].textContent.trim() ? Number(row.cells[1].textContent) : NaN
  }))
  function summarize({ date, through, later, total, unit }) {
    document.querySelector('#summary').textContent =
      `${total} ${unit} completed. ${through} through ${date}, ${later} afterward.`
  }
  const options = { unit: 'tasks', data, cutoff: '2024-02-29', onChange: summarize }
  const chart = mountBookingPace(document.querySelector('#pace'), options)
  summarize(chart.read())
  // In a component, call chart.destroy() during unmount.
</script>
```

On Feb 29 the daily count is **0**, the running total is **14**, and **16** tasks follow. Moving one day right changes those three readings to **9**, **23** and **7**. The overall total stays **30**.

## Adapt a dataset

1. Choose a reporting time zone and group source events by its calendar day. Sum each day's increments once. Passing running totals would count earlier events again.
2. Map the result to a nonempty array of `{ date, count }` rows. Dates are consecutive, ascending `YYYY-MM-DD` strings. Counts and their sum must be nonnegative safe integers. Gaps, duplicates, invalid dates and missing counts throw. Supply zero only for a verified day with no activity. Show an [empty or incomplete state](foundations.md#data-states) when coverage is unknown.
3. Supply a short, nonempty `unit` and the `data` array. Use an optional `cutoff` date from the series. The default is seven days before the last date, clamped to the first day. For comparable filters set the same positive safe integer `max` on each series, at least as high as the largest total. Otherwise the chart rounds the axis ceiling up from the total.
4. Verify the first day, a zero day, the last day and a narrow viewport. Check that `through + later === total` and that the latest cutoff leaves zero later. Keep the full daily ledger available. Long series use a fixed sample of whole-dot columns. The selection marker still follows each exact day.

## Reading and lifecycle

- `readBookingPace(options)` validates and computes a reading without a DOM. Use it in Node or a server-rendered summary. `chart.read()` returns the current selection. Both return `{ date, count, through, later, total, unit }`. The selected day's `count` is included in `through`.
- `chart.setCutoff(date)` moves the selection. The optional `onChange(reading)` fires when a user or this method changes the date. For mount and data updates, read the result explicitly.
- `chart.update(nextOptions)` validates a complete replacement before changing the chart. Include the callback again if needed. An explicit cutoff wins. Otherwise the previous date persists if available, then the default applies. Refresh the host summary and ledger after success. If validation fails, the previous chart remains intact. Identify retained data as stale.
- `chart.destroy()` releases the chart when its host unmounts.

### Host-owned controls

The built-in slider handles pointer, touch and keyboard input. If your app already has an accessible slider, put `inert` and `aria-hidden="true"` on the dedicated plot host. Keep the external control and summary outside it. Forward its date changes to `chart.setCutoff(date)`.

For a pointer over the visible plot, `chart.dateAt(event.clientX)` returns the nearest ISO date without changing the selection. It clamps to either endpoint and addresses all days, including days between displayed columns. It throws when the plot is hidden. Use the viewport coordinate directly.

## Preserve the visual language

Let the built-in motion trace accumulation to the cutoff, then separate later growth in orange. Round each stack to the nearest whole row on the same grid as the fill. A positive total occupies at least one row. A smaller increase can change the top dot to orange without adding a row. Use the labels and ledger for exact values. Never count those dots as events. Keep unused positions faint and whole. Always leave the numbers visible. Respect reduced motion and omit playback controls.

Test drag, tap, arrow keys, Home, End and Escape. Escape restores the configured cutoff or its default. Confirm that interruption lands on the requested date and reduced motion gives the same answer.
