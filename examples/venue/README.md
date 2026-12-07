# Winter Festival · Ticket Desk

Open [index.html](index.html) directly in a browser. Its script, styles, illustrations, notices and fictional festival data travel together. The page blocks outbound connections. CSV export builds a local file from the same sample.

The example combines the system’s cards into a venue workflow. Start with a night on Overview, open a performance, then select an arrival group. Audience lets you switch between orders, tickets and check-ins. Bookings offers a keyboard-inspectable curve and a daily ledger. Arrivals pairs a time window with its exact count.

## Change the example

| To change | Start here |
| --- | --- |
| Twelve fictional performances, orders and scan windows | [src/fixture.ts](src/fixture.ts) |
| Aggregation and denominators | [src/model.ts](src/model.ts) and [fixture.test.mjs](fixture.test.mjs) |
| Navigation and CSV | [Studio.tsx](src/studio/Studio.tsx) |
| Page surfaces and responsive layout | [studio.css](src/studio/studio.css) and [system tokens](../../tokens/chunky.tokens.json) |
| Animated skyline, audience icons and seating | [Mural.tsx](src/studio/Mural.tsx), [Audience.tsx](src/studio/Audience.tsx), [Performance.tsx](src/studio/Performance.tsx) |
| Booking path and arrival arch | [Bookings.tsx](src/studio/Bookings.tsx) and [ArrivalStory.tsx](src/studio/ArrivalStory.tsx) |
| Shared curtain and stamped ticket art | [curtainArt.js](../../src/art/curtainArt.js) and [ticketArt.js](../../src/art/ticketArt.js) |

The seeded generator creates orders with no identifiers for people. Each order belongs to one performance and its group arrives together or stays home. One language request covers one ticket. The example uses 15-minute windows and December dates in US Central time. A seat dot represents a ticket, with illustrative positions. Keep published fixtures synthetic.

The [pixel loop](src/studio/usePixelLoop.ts) draws only when visible. A negative timestamp requests the resolved frame for reduced motion. The charts keep the exact numeric reading available beside the illustration.

## Rebuild

Use Node 22.13 or newer and npm from a checkout of the entire repository. If tokens changed, regenerate them from the repository root with `node scripts/tokens.mjs` first. Then run these commands from this folder.

```sh
npm ci --ignore-scripts
npm run build
npm run check
```

The build reads shared artwork and generated CSS from the repository, then bundles a standalone HTML file. The check type-checks the source, reconciles the synthetic totals, and compares the committed artifacts with a fresh build. Keep [vendor notices](THIRD-PARTY.txt) with redistributed copies. The HTML also embeds them.
