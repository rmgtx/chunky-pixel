# Dot alignment across the system

A stack should read as one piece, even at the edge. A reader should be able to see every whole mark and tell where it belongs with the motion stopped.

## Choose the right geometry

| Chart family | Construction rule | Examples |
| --- | --- | --- |
| Filled area, bar, rank track, matrix or calendar | Compute one set of slot centers. The fill, top edge, partial last column, selected slot and unused traces take their positions from that set. | [Booking Pace](../src/booking-pace.js), [Peak output](../src/art/shapes.js), [Rankings](../src/ranked-comparison.js), [Grids](../src/foundations/grids.js) |
| Exact line, scatterplot or ordered path | Anchor each observation to its value. Reserve its largest animated radius and any focus ring first. Fit connectors and background traces into the remaining space. | [Daily bookings and scatter](../src/foundations/charts.js), [Solar](../examples/solar/index.html), [rank paths](../src/rank-paths.js) |
| Dot clusters, seats and fans | Assign every mark a stable place. Use the same packing for every category. Keep the total or denominator explicit and leave room for pulses. | [Show comparisons](../src/foundations/compare.js), [turnout](../examples/venue/src/studio/ReportStories.tsx), [audience](../examples/venue/src/studio/Audience.tsx) |
| Scene, globe or projected object | A flat silhouette samples one field. Projected marks follow the geometry and depth of their object. Preserve intentional occlusion and recognizable negative space. | [Sunrise and globe](../src/art/shapes.js), [venue](../src/art/venue.js), [terrain](../src/art/terrain.js) |

## Build the filled edge once

1. Pick a stable origin, pitch and row count for the available space. Recompute the whole field together when the container resizes. Share the scale across comparable filters.
2. Convert the magnitude to occupied slots once. Round only for the marks. Print the unrounded count or provide it in the accompanying table. Make the rounding rule clear when a dot stands for several items.
3. Draw each slot at its indexed center. Recolor the highest filled slot to emphasize an edge. A second point drawn at the continuous height can float above the fill, collide with it or leave a missing row.
4. For a partial row, keep the last circle whole and leave the next positions faint. Preserve visible steps. A verified zero and an unavailable value need distinct labels. When rounding conceals the decision, use a more precise chart.
5. In a transition keep matching slots anchored. Animate the changed range from its boundary. Keep the marker and its highlight concentric. Selection, resized layouts and reduced motion must use the same final geometry.

## Check before shipping

For adjacent marks, compare center distance to the sum of both maximum radii plus a visible gap. Include the pulse, halo and focus state. Skip a connector if it cannot fit. At a path crossing reserve the selected path first. Keep the exact labeled endpoints and the numerical rank, including ties.

Inspect the first, middle and settled frames at phone and desktop width. Try a steep jump, a short step, a flat section, a full field, a tie, a missing value and a rapid reversal. Verify that the reduced-motion still and settled animation agree. Exact values must remain available throughout.

Run `npm test` and `npm run test:browser`. [Peak output and Solar](../tests/stacked-art.test.mjs), [scatter and bubble spacing](../tests/chart-clearance.test.mjs), [rank geometry](../tests/rank-geometry.test.mjs) and [Booking Pace and Daily bookings](../tests/charts.mjs) provide reusable examples of geometry tests. Add a check for each new geometry rather than relying on a screenshot alone.
