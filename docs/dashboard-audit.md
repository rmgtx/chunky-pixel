# Ticket Desk component review

This review compares the connected Ticket Desk and its [fictional venue example](../examples/venue/README.md) with the [shared Foundations API](foundations.md). The scope is reusable behavior. A working example in one dashboard or a playground study can still need a shared implementation.

**Scope.** The connected product was reviewed in source only. Implementation and browser tests use fictional data in the offline example. In the connected toolbar, changing nights can still leave the export covering all nights. The offline action says “Export all nights.” The playground export follows its own filters and confirms only that the CSV was prepared.

## What the playground now covers

The [Controls study](../examples/foundations/index.html#controls) links night and performance dropdowns. The [Dashboard study](../examples/foundations/index.html#dashboard) adds a sortable comparison, a filtered CSV, a 120-seat detail dialog and simulated sync outcomes. The offline Ticket Desk now explicitly labels its full-season export. The connected product was reviewed only. The remaining gaps below refer to extraction into reusable components.

## Covered by shared controls

| Pattern | Evidence | Reuse |
| --- | --- | --- |
| Main, secondary, quiet and icon actions | [Show navigation](../examples/venue/src/studio/Performance.tsx) | Keep the target stationary. Name icon actions and disable previous or next at the boundary. |
| Exclusive choices and enhanced selects | [Audience](../examples/venue/src/studio/Audience.tsx) and [Bookings](../examples/venue/src/studio/Bookings.tsx) | Use a segmented group for short comparisons and a [picker](../src/picker.js) for longer lists. Preserve the unit when the selected show changes. |
| Reading hierarchy and feedback | [Type and controls](../src/ui.css) and [selection behavior](../src/segments.js) | Reuse tabular figures, visible focus, status colors, sizing and reduced motion. Give each status a text equivalent. |

## First priority

| Gap | Dashboard evidence | Acceptance test |
| --- | --- | --- |
| Partial · scope and export | [Toolbar and CSV](../examples/venue/src/studio/Studio.tsx) combine a date selector, scoped views and a season export. | Change nights, then export. The visible scope, accessible name, file contents and row count must agree. Keep the scope available on phones. |
| Study · refresh status | The connected toolbar can refresh, report unchanged data, warn or fail. The [offline source label](../examples/venue/src/studio/Studio.tsx) only displays a dated snapshot. | Block duplicate requests while pending. Announce the result once. On failure retain the previous count and timestamp, explain the problem and offer retry. A local demo must identify simulated outcomes. |
| Partial · sortable rows and disclosures | [Shows](../examples/venue/src/studio/Report.tsx) switches between program and comparison. [Daily counts](../examples/venue/src/studio/Bookings.tsx) and [show history](../examples/venue/src/studio/Performance.tsx) expand into ledgers. | Preserve headers and active sort. Keep row identity when sorting. Keyboard users can open the detail, return to the originating row and read exact values at phone width. |

## Second pass · inspection and return navigation

[Try Gate arrivals](../examples/foundations/index.html#dashboard) below the sortable table. The example uses independent fictional reports from two gates. At 6:20 both gates reported zero. At 6:50 one reported 14 and the other is missing. At 7:00 neither reported. The total is at least 72 from seven of ten reports. Filtering a gate leaves every position in place.

![Two gates, five intervals and a coverage readout](../examples/foundations/inspection.png)

| Area | Implemented in the offline example | How to check |
| --- | --- | --- |
| [Return navigation](../examples/venue/src/studio/Studio.tsx) | A show opens over a retained source view. Both Back paths restore the filter, sort, layout, scroll and focus within the session. | In Shows, choose Compare, sort by check-ins, open a row, step forward and go back. Repeat with browser Back. |
| [Booking dates](../examples/venue/src/studio/Bookings.tsx) and [arrival intervals](../examples/venue/src/studio/ArrivalStory.tsx) | Temporary inspection leaves a pinned value available. Clear or Escape restores the default. | Pin a date, hover elsewhere, leave the chart and switch between Daily and Running total. Inspect the arch using Home and End. |
| [Matrix and legend](../examples/venue/src/studio/Report.tsx) | The arrival matrix tracks a show ID and interval. Its readout gives the count and that show's total. Unavailable audience cells are disabled. | Tap a dot, preview its neighbor, then clear. Select a gate in Foundations to isolate its marks without rearranging the chart. |
| [Coverage](../examples/venue/src/studio/arrivalWindows.ts) | Validate each performance before summing. Include verified zero, disclose omitted shows and distinguish absent timing from conflicting counts. | Run the venue fixture tests, including two conflicting shows whose errors would cancel in the aggregate. |

The [navigation tests](../tests/navigation.mjs) and [gate tests](../tests/inspection.mjs) cover desktop, phone, keyboard and touch. These remain working examples. A future shared component should preserve the host's units, denominator and source coverage. The next connected check is to verify export scope, refresh failures and stale timestamps against the actual feed.

## Third pass · loading, empty results, recovery and freshness

[Open Data states](../examples/foundations/index.html#states) or see the [motion preview](../examples/foundations/states.gif). The four examples use independent fictional feeds. See [the state rules](foundations.md#data-states) for interpretation and [browser checks](../tests/states.mjs) for acceptance cases.

- **Loading.** Switch nights during a scan. The new request starts with zero received reports. Old results cannot fill in the new night.
- **Empty.** The group-size filter yields zero matching orders. All orders restores 75 tickets. In the venue show map, verified zero also has zero filled dots. Missing attendance keeps an unavailable reading.
- **Recovery.** Retry retains 248 orders and the verified time. Only a successful response updates the count to 251. The Dashboard panel also lets you simulate a failed refresh, an unchanged result and a retry.
- **Freshness.** Advance the demo clock or refresh. The 15-minute boundary is inclusive. The next step marks the snapshot stale. Check that the old timestamp survives while a request is pending.

CTAs and selections now use plain labels or conventional line icons. Pixel marks remain in the visualizations. The connected product still needs validation of its actual update cadence, error paths and export scope before adopting these examples.

## Still-frame review

The quorum reviewed the venue, Solar, Foundations, starter and 21 story entries for readings that depend on motion, a hidden key or the wrong comparison. This was a design and implementation review. Reader testing is still open.

[Turnout by show](../examples/venue/turnout.png) now ranks the fraction of eligible tickets scanned. Saturday at 5 PM leads at 82.9% (499 of 602). Thursday at 6 PM had more people, 563 of 745, and lower turnout at 75.6%. The overview still names the busiest show separately. Every grid retains all 50 positions when filtering.

Audience dots now use the same denominator as the accompanying percentage. Solar's site rows use one dot per kWh out of the 80 kWh goal. The starter names reservations and first scans separately. The arrival window identifies its interval, and gate labels describe the ten-minute windows.

## Compare and Charts

[Compare](../examples/foundations/index.html#compare) pairs any two shows across check-ins, turnout and arrival windows. [Charts](../examples/foundations/index.html#charts) links seven JtB views by showtime and adds one solar map and two linked traffic studies. Both are playground prototypes. The [chart guide](chart-guide.md) covers the research, denominators and sample data.

[Booking Pace](booking-pace.md) now has a shared chart contract. Foundations and the daily running total in the venue example use the same renderer. The [first-use review](first-use-review.md) distinguishes package exports from examples and prioritizes the next components.

## Time grids

[Grids](../examples/foundations/index.html#grids) trials one scale across arrival filters, shared window selection with a paired comparison, and dated weekly columns with a fixed size key. See [the guide](chart-guide.md#time-grids) for the examples. These are offline studies. Ticket Desk and the original gallery card retain their existing implementations.

### Next opportunities, in order

1. **Check the time grids with readers.** Ask which show led in the last 15 minutes, then filter to 6 PM. Confirm readers can explain why Thursday’s 256 did not change. Test the weekly pattern at phone width before promoting either study into a shared component.
2. **Test the comparison with readers.** Ask which show had the larger crowd, which had higher turnout and which had more arrivals in the final 15 minutes. Swap Thursday and Saturday and check that readers give the same answers.
3. **Validate the stills with readers.** Give someone a phone-width image for five seconds. Ask what the largest number measures, what a full field means and which show leads. Repeat with a zero and an unavailable reading. Save the stills that pass as regression references.
