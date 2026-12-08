# Chunky Pixel tokens

Choose a role before choosing a color. Use `color.ink` for the reading, `color.sub` for its denominator, and `chart.accent` for the selected marks. A future palette edit can then preserve the distinction between text and artwork.

| File | Use |
| --- | --- |
| [chunky.tokens.json](../tokens/chunky.tokens.json) | Edit here. Each token declares its type, value and intended use. Follow brace references to the underlying value. |
| [chunky.css](../tokens/chunky.css) | Load once. Root custom properties preserve aliases with CSS `var()`. |
| [resolved.json](../tokens/resolved.json) | Look up a dot-separated path for a literal CSS value. Use this in canvas, code generation or a design review. |
| [tokens.mjs](../scripts/tokens.mjs) | Compile and check the source with Node and no external packages. |

## Choose the smallest relevant group

| Group | What belongs there |
| --- | --- |
| `palette`, `space` | Raw sRGB colors and spacing steps in pixels. Prefer the corresponding semantic name when one exists. |
| `color`, `night` | Page, panel, ink, secondary copy, borders and interaction roles. Night is an explicit surface treatment. |
| `status` | [Five semantic roles](findings.md#choose-a-status-by-its-meaning) with ink and tint pairs for paper and night surfaces. Use a written label for every state. |
| `type` | System font stack, weights, sizes, unitless line heights and tracking factors. Set tabular figures on readings. |
| `layout`, `card`, `control`, `dialog` | Gallery widths and gaps, artwork and copy insets, corners, shadows, control heights and inspector measurements. |
| `chart` | Artboard dimensions, flat dot geometry, active and inactive colors, decorative grid and highlights. |
| `motion` | Interaction easing, durations, scheduler limits and authored scene periods. A measured period such as rotor speed comes from the reading. |
| `solar`, `desk` | Local choices made in the solar and ticket desk examples. Use these groups to reproduce those surfaces. |

To translate a path into CSS, replace the dots with hyphens and prepend `--cp-`. For example, `chart.trace-radius` becomes `--cp-chart-trace-radius`.

## Build a reading

Load [chunky.css](../tokens/chunky.css) before component styles. A component can swap its surface roles locally without changing the page.

```css
.metric {
  --surface: var(--cp-color-paper);
  --text: var(--cp-color-ink);
  --detail: var(--cp-color-sub);
  background: var(--surface);
  color: var(--text);
  border-radius: var(--cp-card-radius);
  box-shadow: var(--cp-card-shadow);
  padding: var(--cp-card-inset);
  font-family: var(--cp-type-family);
  font-variant-numeric: tabular-nums;
}
.metric[data-surface="night"] {
  --surface: var(--cp-night-paper);
  --text: var(--cp-night-ink);
  --detail: var(--cp-night-sub);
}
.metric strong {
  font-size: clamp(var(--cp-type-reading-min), 3.75vw, var(--cp-type-reading));
  font-weight: var(--cp-type-medium);
  line-height: var(--cp-type-reading-leading);
  letter-spacing: calc(var(--cp-type-reading-tracking) * 1em);
}
.metric small {
  color: var(--detail);
  font-size: var(--cp-type-caption);
}
```

Override palette values on `:root` after loading the output. For a nested theme, set each consumed semantic variable on the subtree itself. CSS resolves root aliases before inheritance. If canvas needs runtime overrides, read the computed properties from the themed element once per theme change. The flat JSON contains build-time values.

## Draw the field

The default artboard is 360 × 194 logical pixels. Within it, start flat illustrations at a 10 px pitch with a 4.3 px foreground radius and a 1.35 px background radius. Scale the entire artboard together. A trace dot only suggests the grid. If open seats or unused storage are data, give those marks a distinct encoding and a visible total. Keep whole circles at the boundaries. For projected surfaces choose the radius from depth and neighboring points so adjacent marks remain distinct.

```js
// Pass in the parsed contents of tokens/resolved.json and a logical canvas context.
function trace(ctx, tokens) {
  const pitch = Number.parseFloat(tokens['chart.pitch']);
  const radius = Number.parseFloat(tokens['chart.trace-radius']);
  const width = Number.parseFloat(tokens['chart.width']);
  const height = Number.parseFloat(tokens['chart.height']);
  const y0 = (height % pitch + pitch) / 2;
  ctx.fillStyle = tokens['chart.grid'];
  for (let y = y0; y + radius <= height; y += pitch) {
    for (let x = pitch / 2; x + radius <= width; x += pitch) {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
```

Use the stronger ink for text on paper. The default light foregrounds have contrast ratios of 16.18 to 1 for ink and 5.66 to 1 for secondary copy on white. Night foregrounds measure 16.62 and 9.54 to 1 on night paper. These checks cover the specified pairs only. Orange is for illustration and selection. Preserve labels, shape differences and visible focus when changing colors.

## Change the source safely

1. Change the narrowest semantic token in [chunky.tokens.json](../tokens/chunky.tokens.json). Preserve the path and type where possible. Review references before changing a primitive.
2. Run `node scripts/tokens.mjs` from the root. Rebuild any examples that embed these outputs with the repository build command.
3. Run `node scripts/tokens.mjs --check` to compare both outputs byte for byte. Check the changed surface in a phone layout, with keyboard focus and with system reduced motion.
4. Commit the source and generated outputs together. Provide a replacement path and migration note for a renamed role.

The source follows the Design Tokens Community Group’s [2025.10 format](https://www.designtokens.org/TR/2025.10/format/) and [color module](https://www.designtokens.org/TR/2025.10/color/). This compiler supports a focused subset. It handles explicit token types, whole-token aliases, sRGB colors, dimensions, durations, cubic Bézier curves, numbers, numeric font weights, family stacks and literal shadow layers. Keep path segments lowercase with hyphens. Avoid collisions between nested paths and hyphenated names. Keep optional six-digit hex fallbacks consistent with the sRGB components and put opacity in alpha. The compiler rejects missing references, cycles, mismatched types and unsupported types.

The token files describe reusable decisions. Scene geometry, artistic shading ramps, media queries and renderer timing formulas also live in the example code. Review the consuming component when changing these decisions. A CSS override alone cannot recalculate a generated point cloud.
