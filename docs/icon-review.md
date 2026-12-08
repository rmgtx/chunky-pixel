# Control artwork and utility icons

**Decision.** Use text for primary actions and ordinary strokes for familiar utilities. Keep pixel illustrations out of CTAs, dropdowns, options and selection markers. The previous Bookmark study informed the timing rule. Acknowledge a result only after the operation succeeds. Put the expressive work into [data states](../examples/foundations/index.html#states).

| Available size | Treatment | Example |
| --- | --- | --- |
| 16 px | Single line symbol beside a label | Sort, expand, open |
| 18 px | Optional action icon | Download, close |
| 20 px | Navigation icon with visible name | Audience, shows, bookings |
| Full chart or status area | Whole dots, open grid, visible reading | Loading progress, failed connection, elapsed minutes |

The [working reference](../examples/foundations/index.html#controls) uses Lucide calendar, clock, chevron and check glyphs. Selected rows have a quiet tint and an explicit check. Keep the controls visually calm when the artwork changes.

## Library comparison

We compared nine actions at 16, 18 and 20 CSS px. The [standalone comparison](studies/icon-comparison.html) uses original SVGs from Lucide React 1.31.0, Phosphor Core 2.1.1 and Heroicons 2.2.0, with their notices included. This is a visual assessment at 1× and 2×, without a user recognition study.

- **[Lucide](https://lucide.dev/guide/react)** fits the current Ticket Desk and is already installed. Use a small vocabulary of named imports in React and the matching local SVGs in standalone examples. Preserve [license notices](https://lucide.dev/license).
- **[Phosphor Regular](https://github.com/phosphor-icons/core)** has open shapes and several alternate weights. The audience and ticket shapes looked finer than the rest of the toolbar at 16 px. A switch would involve rebalancing the existing rail and controls.
- **[Heroicons Micro and Mini](https://github.com/tailwindlabs/heroicons)** offer strong silhouettes at 16 and 20 px. The study scales Mini for the 18 px comparison. The solid audience and ticket icons attracted more attention than neighboring metrics warrant.

## Keeping the examples aligned

[The generator](../scripts/sync-icons.mjs) renders a small named subset from the version pinned by the venue. The offline [SVG data](../src/lucide.js) includes the upstream notices. Run `npm ci --prefix examples/venue --ignore-scripts` if needed, then `npm run icons` and `npm run build` after changing the list or dependency. Verify with `node scripts/sync-icons.mjs --check`. Consumers of the standalone module need no React dependency or network connection.

The [shared CSS](../src/ui.css) scopes the stroke to utility icons. At 18 px the 2-unit stroke resolves to 1.5 CSS px. Avoid a blanket SVG stroke or fill rule that could distort chart art. Inspect table rows, a toolbar and the navigation rail at their actual sizes. Check focus, disabled state, reduced motion and contrast on light and dark controls. See [dashboard findings](dashboard-audit.md) for the behavior behind these choices.
