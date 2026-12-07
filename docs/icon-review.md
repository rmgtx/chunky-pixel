# Lucide and Bookmark decisions

**Adopted.** Lucide supplies the compact utility icons. Bookmark supplies the motion for larger actions. Try the [working controls](../examples/foundations/index.html#controls) or read the [implementation guide](foundations.md#lucide-and-bookmark-actions). The picker keeps its existing artwork and behavior.

## Where the detail belongs

The [Bookmark renderer](../src/pixel-action.js) holds the button, label and hit area steady. One familiar silhouette fills on intent and changes into a check on confirmation. Use that sequence for an action with a meaningful result. A real save should show success only after the write succeeds. Keep the last confirmed state on failure, with a readable explanation. Under reduced motion, go straight to the resolved state.

The outline uses a 4.55 px pitch and 3.9 px dots in a roughly 32 px field. At 18 px, scaling that same drawing leaves only 0.37 CSS px between marks. The notch becomes harder to distinguish. Choose the artwork based on the space available for the **glyph** independently of the button's target size.

| Available size | Treatment | Example |
| --- | --- | --- |
| 16 px | One simple line symbol with a nearby label | Sort, expand, open |
| 18 px | Standard line icon beside an action | Export, save, close |
| 20 px | Navigation icon with a visible name | Audience, shows, bookings |
| 24 px | Try a simple 5 × 5 dot mark if the silhouette survives at 1× | Sync outcome with visible status text |
| About 28–32 px | A dedicated dot field with a recognizable resting image and a meaningful change | Bookmark → saved |

These are starting sizes for new work. Keep existing picker glyphs and interactions unchanged. Preserve accessible names, visible focus and the established touch targets.

## Library comparison

We compared nine actions at 16, 18 and 20 CSS px. The [standalone comparison](studies/icon-comparison.html) uses original SVGs from Lucide React 1.31.0, Phosphor Core 2.1.1 and Heroicons 2.2.0, with their notices included. This is a visual assessment at 1× and 2×, without a user recognition study.

- **[Lucide](https://lucide.dev/guide/react)** fits the current Ticket Desk and is already installed. Use a small vocabulary of named imports in React and the matching local SVGs in standalone examples. Preserve [license notices](https://lucide.dev/license).
- **[Phosphor Regular](https://github.com/phosphor-icons/core)** has open shapes and several alternate weights. The audience and ticket shapes looked finer than the rest of the toolbar at 16 px. A switch would involve rebalancing the existing rail and controls.
- **[Heroicons Micro and Mini](https://github.com/tailwindlabs/heroicons)** offer strong silhouettes at 16 and 20 px. The study scales Mini for the 18 px comparison. The solid audience and ticket icons attracted more attention than neighboring metrics warrant.

## Keeping the examples aligned

[The generator](../scripts/sync-icons.mjs) renders a small named subset from the version pinned by the venue. The offline [SVG data](../src/lucide.js) includes the upstream notices. Run `npm ci --prefix examples/venue --ignore-scripts` if needed, then `npm run icons` and `npm run build` after changing the list or dependency. Verify with `node scripts/sync-icons.mjs --check`. Consumers of the standalone module need no React dependency or network connection.

The [shared CSS](../src/ui.css) scopes the stroke to utility icons. At 18 px the 2-unit stroke resolves to 1.5 CSS px. Avoid a blanket SVG stroke or fill rule that could distort chart art. Inspect table rows, a toolbar and the navigation rail at their actual sizes. Check focus, disabled state, reduced motion and contrast on light and dark controls. See [dashboard findings](dashboard-audit.md) for the behavior behind these choices.
