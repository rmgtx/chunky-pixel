# Text-first findings and status colors

[Open Findings](../examples/foundations/index.html#findings) · [Motion preview](../examples/foundations/findings.gif) · [Reusable CSS](../src/finding.css) · [JtB evidence](../src/foundations/finding-data.js) · [Playground markup](../src/foundations/findings.html)

Start with a sentence the reader can act on. Place the relevant counts, period and denominator within reach. If the source cannot support the sentence, replace it with the narrower conclusion the reader can still trust.

## Choose a composition

| Direction | Use it for | JtB example |
| --- | --- | --- |
| Lead | A conclusion that depends on two measures | On the 7 PM shows, Friday led by 33 check-ins. Thursday led turnout by 8.6 percentage points. Keep both ticket denominators visible. |
| Brief | A single observation with a compact visual | Friday had 204 of its 422 first scans in the last 15 minutes. The 100-dot arch rounds 48.3% to 48 marks. The percentage and counts stay visible as the boundary moves. |
| Notice | Coverage, uncertainty or a decision that needs attention | When Thursday has 478 first scans against 476 eligible tickets, withhold the ranking, show the discrepancy and direct the reader to the four reports. |

Load `chunky-pixel/styles.css` or [the distribution stylesheet](../dist/chunky.css) once. These are HTML and CSS components. The application supplies its own sentences, validation and data. The JtB scenario switches and animated arch are local examples.

```html
<article class="cp-finding" data-layout="lead" aria-labelledby="branch-claim">
  <div class="cp-finding-top">
    <span>Library loans · February</span>
    <span class="cp-status" data-tone="positive">Verified</span>
  </div>
  <h3 class="cp-finding-title" id="branch-claim">East more than doubled its loans.</h3>
  <p class="cp-finding-proof">Monthly loans rose from 465 in January to 1,050 in February.</p>
  <div class="cp-finding-foot">Two complete monthly reports · 585 additional loans</div>
</article>
```

Use the heading level that fits the page. Omit `data-layout` for a brief. Set `data-layout="notice"` for compact action guidance. A standalone `cp-status` can sit beside a section title. Add `data-surface="night"` to a finding for its dark treatment or to a label for an existing dark surface. Keep the paper edge continuous. Use the text label to convey meaning, with color as a second cue.

## Choose a status by its meaning

| Role | Example | Apply when |
| --- | --- | --- |
| `neutral` | Scheduled | An event or stage needs context. |
| `positive` | Verified | The stated checks passed, or an explicitly defined goal was met. |
| `caution` | Partial data | Some observations remain usable. Identify what is missing and which claims that prevents. |
| `unknown` | Pending | Evidence is unavailable. Preserve the distinction between blank and a confirmed zero. |
| `urgent` | Counts conflict | A confirmed problem requires action. Identify the contradiction and the next check. |

Treat a larger number as favorable only when the reporting rule establishes that meaning. A growing cancellation count may require attention. Keep persimmon for the subject of a chart or a selection. Keep `color.invalid` for invalid form input. Avoid status color as the only evidence, especially in print.

Each `status.<role>` group provides `ink` and `tint` for light surfaces and `night-ink` and `night-tint` for dark ones. For example, use `--cp-status-caution-ink` on `--cp-status-caution-tint`. The [contrast tests](../tests/status-colors.test.mjs) check the five roles on their matching tint and plain surfaces. In the playground, switch between Paper and Night and select a label to copy the corresponding CSS declarations.

## Keep the evidence honest

- Identify the scope first. Resolve the period, population and denominator before computing the headline. Compare unrounded values and distinguish percentage points from percentage change.
- For a combined rate divide total scans by total eligible tickets. Averaging nightly percentages would give nights with different capacities equal weight.
- Display a source timestamp when one exists. State what it measures. A page load time cannot establish freshness.
- The JtB sample checks four nights, seven scan windows per night and the eligible count. In Partial, Saturday's scan report is missing. In Pending, all four are missing. Conflict deliberately adds two excess scans to Thursday. Only Complete can name the four-night leaders. A valid individual report may still support a scoped brief.
- Provide one route to the supporting rows. Keep updates polite for screen readers and preserve focus. During motion, keep words and figures stable. Use one fixed set of whole dots for occupied and empty positions. Follow [dot alignment](dot-alignment.md) and show the settled image immediately for reduced motion.
