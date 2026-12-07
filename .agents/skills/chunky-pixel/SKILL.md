---
name: chunky-pixel
description: Select, implement or review Chunky Pixel dashboard cards, dot-grid illustrations, data-bound metrics and projected 3D scenes. Use for card choice, token mapping, chart motion and dashboard composition in this repository.
---
Resolve paths from the checkout root, three levels above this folder. Start with AGENTS.md and DESIGN.md.

1. Write the decision, unit, time range and denominator. Identify whether dots illustrate, count or measure.
2. Run `node scripts/find.mjs --binding data` and `node scripts/find.mjs --id ID`. Check `needs`, `limit`, `action` and the first sample. If no data binding matches, implement and test one before showing a new value.
3. Reuse the module and CSS in dist via docs/api.md. For an existing app, copy only the required assets and keep the stylesheet scoped. For a new study, edit the source listed in stories.json. Match the resolved frame before adding motion.
4. Verify a zero, missing input, and both a small and large reading. Check keyboard and reduced motion. For a timed loop compare one cycle to the displayed duration. Run the commands in AGENTS.md and report the story ID, input contract and checks performed.
