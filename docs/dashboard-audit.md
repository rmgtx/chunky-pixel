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

## Where pixels earn their place

Use a small state change in an action icon when it confirms a real outcome. Keep dense tables and neighboring buttons still. A selected row may change a single marker while the chart shows the result. Suppress movement for reduced motion, preserve the final shape and label, and give touch and keyboard the same outcome as a pointer.
