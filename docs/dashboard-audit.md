# Ticket Desk component review

This review compares the connected Ticket Desk and its [fictional venue example](../examples/venue/README.md) with the [shared Foundations API](foundations.md). The scope is reusable behavior. A working example in one dashboard or a playground study can still need a shared implementation.

**The most important ambiguity is export scope.** In the reviewed toolbar, choosing a night narrows the overview, shows and arrivals. The adjacent “Export CSV” action still covers every night. Its accessible name specifies the scope, but the visible label leaves it unclear. Use “Export all nights” for that action, or offer separate exports for the current selection and the complete season. Pixel feedback should acknowledge a download request. Only the browser knows whether the user saved the file.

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

## Next candidates

| Gap | Dashboard evidence | Acceptance test |
| --- | --- | --- |
| Partial · navigation | [Desk shell](../examples/venue/src/studio/Studio.tsx) has a rail, collapsible nights, mobile navigation and a route back from a show. | Keep the current destination and expanded night distinct. Verify browser Back, focus return and the original filter. |
| Missing · chart inspection | [Booking curve](../examples/venue/src/studio/Bookings.tsx) and [arrival intervals](../examples/venue/src/studio/ArrivalStory.tsx) expose values by pointer, touch and keyboard. | Use an exact text readout with a unit. Distinguish temporary inspection from a committed selection. Check arrows, endpoints and touch without requiring hover. |
| Missing · matrix and legend selection | [Arrival matrix](../examples/venue/src/studio/Report.tsx), [audience rows](../examples/venue/src/studio/Audience.tsx) and [seat groups](../examples/venue/src/studio/Performance.tsx) link selections to a second view. | Keep the denominator stable. Name the row, column and measurement for each cell. Make clearing a selection discoverable. |
| Partial · data availability | [Data guidance](design.md#handle-real-data) and the venue distinguish unreported scans, no matching answers, incomplete history and measured zero. | Show zero with its unit. Explain missing coverage and the last reliable time. Avoid an animated count when a value is unknown. |

## Where pixels earn their place

Use a small state change in an action icon when it confirms a real outcome. Keep dense tables and neighboring buttons still. A selected row may change a single marker while the chart shows the result. Suppress movement for reduced motion, preserve the final shape and label, and give touch and keyboard the same outcome as a pointer.
