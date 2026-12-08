# Choosing a chart

Start with the decision the reader needs to make. [Compare](../examples/foundations/index.html#compare) and [Charts](../examples/foundations/index.html#charts) are offline Foundations prototypes with fictional data. Their source lives in [src/foundations](../src/foundations/). For a reusable cumulative area chart, use [Booking Pace](booking-pace.md). For two periods by group, use [Ranked comparison](ranked-comparison.md). Check [dot alignment](dot-alignment.md) before adding a new chart or changing how its marks move.

## Turnout benchmarks

The [Benchmarks playground](../examples/foundations/index.html#benchmarks) uses 12 fictional shows. Pick a night and hour or select a row in the dark card. The two upper cards share that selection. The lower card has its own pair of show pickers. [Motion preview](../examples/foundations/benchmarks.gif) · [Calculations](../src/foundations/benchmark-data.js) · [Rendering](../src/foundations/benchmarks.js)

- **Gap.** Divide the other three shows’ combined check-ins by their combined eligible tickets. Friday at 7 PM reached 422 of 577 against 1,082 of 1,731, a lead of 10.6 percentage points. Zero marks that pooled reference. The arrow moves one column per point, rounded once at the tip. Switch to Saturday to see it retract through zero and extend left.
- **Range.** The pale field spans the lowest and highest individual turnout rates among those three shows. The orange marker locates the selected night. Each marker uses its exact position on a fixed 45%–85% scale. With Thursday at 6 PM selected, the band narrows to 51.3%–56.0% and Thursday sits above it. Treat this band as three observations. For a different dataset, choose bounds covering all rates and gaps before filtering.
- **Head to head.** Each fan has 50 positions. Matching marks resolve together. Orange identifies extra whole dots. Saturday at 6 and 7 PM both round to 28 marks, so the decimal digits briefly take focus. Calculate the 0.14-point difference from the original ratios before rounding for display.

## Rank groups across two periods

Open [Rankings](../examples/foundations/index.html#rankings) and follow the same group across three views. **Volume** compares counts on one scale. **Growth** compares percentage changes against each group's own baseline. **Rank** traces changes in place. A group can gain volume and still lose a place.

Preserve the same reporting window and group coverage when comparing periods. Show a zero baseline as a known count with unavailable percentage growth. A missing count has no rank for that period. The [working example](ranked-comparison.md#a-working-example) includes both cases and a tie.

## Compare two JtB shows

Start with Thursday at 6 PM and Saturday at 5 PM. Swap their positions and check that each answer stays with its show. See the [animated comparison](../examples/foundations/compare.gif) and the [ten settled charts](../examples/foundations/charts.png).

| Question | Reading | What the dots explain |
| --- | --- | --- |
| Which crowd was larger? | Thursday by 64 check-ins, 563 to 499. | One dot per seat. Only the extra check-ins light up in orange. |
| Which show had higher turnout? | Saturday by 7.3 percentage points, 499 of 602 eligible tickets versus 563 of 745. | Two 100-dot fields put both rates on the same scale. One dot is about one percentage point. |
| When did the crowds differ most? | Thursday had 38 more arrivals in the first 15 minutes **after** showtime. Saturday had 18 more in the final 15 minutes **before** it. | Mirrored rows align the same windows. Each dot represents about five first scans. Read the labels for exact counts. |

## Four ways to tell a story with the dots

Watch [the seating and arrival comparisons](../examples/foundations/compare.gif) and [booking pace and the final 15 minutes](../examples/foundations/charts.gif). Exact totals are available on the first frame. Motion explains how the totals relate.

| Study | Movement | What stays legible at rest |
| --- | --- | --- |
| Amphitheater · 3.2 s | Seat the smaller crowd from front to back, then fan the additional seats out from the middle of each row. | In the starting pair, 499 dark seats plus 64 orange seats make 563. Empty positions complete the 960-seat house. A tie has no orange seats. |
| Mirrored arrivals · 3.6 s | Start matched dots at the center of each time window in chronological order. Settle the unmatched dots last, finishing with the largest gap. | The showtime divider separates early and late scans. Color on the larger exact count preserves leads smaller than a five-scan dot. |
| [Booking pace](booking-pace.md) · 3.6 s | Follow daily booking totals from left to right. Hold at the selected date, then add the later bookings in orange above that level. | At 6 PM, 2,106 tickets were booked by Dec 7. Another 785 came in through Dec 14. Each stack rounds to a whole row. The labels and daily table retain exact values. |
| Final 15 minutes · 3.4 s | At the selected hour, compare equal quantities across all four nights. Stop each night at its rounded count. Resolve the lead over the runner-up in black. | Thursday's 256 beats Friday's 244 at 6 PM. One dot is about 20 arrivals. The exact gap is 12. |

Drag or tap the booking chart to set the cutoff. With the chart focused, use arrow keys for single days, Home and End for the bounds, and Escape for Dec 7. The same date carries across showtimes. The seven-day default compares calendar dates across four performances, independent of each show's start date.

Compute differences from raw counts before rounding. Keep the mark for each position whole. Distinguish an occupied position waiting for emphasis from an empty position. Start movement when enough of the plot is visible, let it finish, and hold the answer. Changing the data or returning to the section starts another reading. A date adjustment takes effect immediately. Reduced motion goes straight to the same final frame.

## Time grids

Open [Grids](../examples/foundations/index.html#grids) or [view all three stills](../examples/foundations/grids.png). The two arrival studies share the selected window. Filtering the matrix keeps the two shows in the difference grid available for comparison. Weekly activity uses a separate fictional visits series.

### Arrivals by show

[Watch the matrix](../examples/foundations/grid-arrivals.gif). Start with the last 15 minutes before showtime. Saturday at 5 PM leads with 274 arrivals. Select 6 PM. Thursday leads with 256. Its marks stay the same size and in the same place. Only rows leaving or entering the filter recede or fill in. The headline and window total use the active shows.

Every window has 14 positions. Each full dot represents 20 arrivals, and a smaller whole circle carries a remainder. Preserve a minimum visible size for small counts. Print each exact number. A verified zero has an empty field and a printed 0. An unavailable count has a dash and no field. Mark every tied leader.

Choose a column or use the arrow keys, Home and End on its heading. On narrow screens a picker selects one window across all 12 shows. The fourteen positions fit in one row. Keep the total for each performance visible.

### Arrival difference

[Watch the paired grids](../examples/foundations/grid-difference.gif). Compare Thursday at 6 PM with Saturday at 5 PM. Saturday leads by 18 in the last 15 minutes before showtime. Switch to the first 15 minutes afterward. Thursday leads by 38.

Use a pair of 280-position fields when the sample fits and exact differences matter. One dot represents one first scan. Equal quantities occupy mirrored positions. An orange dot accounts for one additional arrival. Matching counts do not imply the same people attended both shows. On a reversal, let departures recede and resolve the new lead after the common quantity. A tie leaves no orange dots.

### Weekly activity

[Watch the calendar](../examples/foundations/grid-calendar.gif). Choose a Monday heading to inspect a week. Switch four-week periods to keep that relative column selected. The calendar uses circle area for daily volume and prints each count. The detail chart uses one dot per visit and holds the first matching positions in place. The darkest day is the busiest. The week of Dec 1–7 had 440 visits, up 31 from Nov 24–30.

The source files are [grids.js](../src/foundations/grids.js), [grid-difference.js](../src/foundations/grid-difference.js) and [grid-calendar.js](../src/foundations/grid-calendar.js). The arrival views exchange a zero-based interval index through `grid-window`. On interruption, start from the painted frame. Keep the final numbers readable throughout and paint the settled image immediately under reduced motion. See the [browser checks](../tests/grids.mjs) for the fixed-scale and motion assertions.

## Ten chart types

The counts below come from [Kartha et al., DashboardQA, Findings of EACL 2026, Table 8](https://aclanthology.org/2026.findings-eacl.177.pdf#page=12). These ten types account for 293 of 298 chart instances across 112 curated interactive Tableau Public dashboards. The last three tie. The sample gives us a reproducible starting point, with no claim of a universal ranking across products.

| Chart | Instances | Question in the playground |
| --- | ---: | --- |
| Line | 86 | On which days did ticket bookings spike? |
| Bar | 79 | Which night had the most check-ins at this showtime? |
| Area | 31 | How many tickets had been booked by each date? |
| Scatterplot | 30 | How do check-ins vary with the number of eligible tickets? |
| Map | 25 | Where is the selected solar site, and how many kWh did it generate? |
| Crosstab | 12 | What was the exact turnout rate for a given day and showtime? |
| Pie | 9 | What share of visits came from each source? |
| Bubble | 7 | Did the night with the most orders (area) also have the most tickets per order (height)? |
| Heatmap | 7 | Which shows drew the most arrivals in the 15 minutes before showtime? |
| Treemap | 7 | How does the same traffic mix divide a rectangle? |

The [census of 25,620 Tableau Public dashboards, section V.A.1](https://www.tableau.com/sites/default/files/2024-12/Analyzing_Dashboard_Design_in_the_Wild.pdf#page=8) measured the share of **dashboards containing a type**. Bars appeared on 60%, lines and maps each on 25%, and tables on 24%. A dashboard with three lines contributes once to that measure and three times to an instance count.

A [2011 TDWI survey of business intelligence teams](https://cdnlarge.tableausoftware.com/sites/default/files/whitepapers/tdwi_bpreport_q111_vra_tableau.pdf#page=19) also put bars, lines and tables first. Respondents reported substantial use of bullet graphs as well. That older survey covers a different audience and relies on estimates, so its results stay separate from the observed counts above.

Seven Ticket Desk charts share a showtime. Choose 6 PM to follow all four 6 PM shows. The line and area charts combine their bookings. The bar chart compares the four nights. Keep axes stable and let the highlight lead the eye to the peak or selected column.

The solar map links a site label to its location. Marker size indicates focus. The pie and treemap use the same 1,000 visits, with five visits per dot. Highlighting a source preserves its share in both views.

## Refresh the sample

The [snapshot](../src/foundations/venue-sample.json) aggregates 12 fictional shows from the [Ticket Desk fixture](../examples/venue/src/fixture.ts). After changing the fixture, run the following from the repo root with Node 22.13 or newer.

```sh
node --experimental-strip-types scripts/venue-sample.mjs
npm run build
```

Use `node --experimental-strip-types scripts/venue-sample.mjs --check` to verify the snapshot without rewriting it.
