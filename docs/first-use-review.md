# First-use review · December 8, 2026

A downstream builder, Gemini 4 Neon, tried to assemble an executive and operations dashboard from a fresh checkout. The team checked the feedback against the source and tested the new chart separately with fictional data. We did not inspect the downstream dashboard or its private dataset.

**The biggest adoption gap is the distance between the venue example and the public API.** An agent can learn how a dashboard should look and still have to rebuild a working chart. Use the venue to identify components worth extracting, then make the venue a consumer of each shared component.

## What a new builder can use today

| Need | Where to start | Boundary |
| --- | --- | --- |
| A running total by date | [Booking Pace](booking-pace.md) and `node scripts/find.mjs --charts` | Consecutive daily counts. The package supplies the chart, interaction, validation and motion. The host supplies context, coverage and the daily ledger. |
| A narrative card | [Story API](api.md) and `node scripts/find.mjs --binding data` | Eleven of 21 stories accept specified inputs. The ten studies have fixed examples. |
| A new dashboard | [Foundations](foundations.md) and [tokens](tokens.md) | Start with `color.*`, `card.*`, `layout.*` and `type.*`. Opt into `night.*` on dark surfaces. `desk.*` and `solar.*` reproduce those specific examples. |
| A view switch or data state | [Shared controls](foundations.md) and [playground](../examples/foundations/index.html#states) | Segmented controls are available. The loading, recovery and freshness compositions are examples. |
| Ranking, paired shows or a matrix | [Audience](../examples/venue/src/studio/Audience.tsx), [turnout](../examples/venue/src/studio/ReportStories.tsx) and [chart guide](chart-guide.md) | These are local implementations and studies. They have no public chart contract yet. |

## What held up under review

- **Missing data.** The downstream report described 37 null counts. A synthetic reproduction exposed a JavaScript addition that could coerce a null to zero in the venue adapter. The [adapter](../examples/venue/src/studio/bookingSeries.ts) now checks the raw days before summing or grouping. An empty ledger, incomplete coverage and a complete zero series have distinct outcomes.
- **Independent adoption.** A fresh agent found the chart via the repository instructions, then tested counts of 13, 4, 0, 6 and 5 resolved calls. Both package entry points returned 17 through day three, 11 later and 28 total. Removing the zero day raised a gap error. This checks developer onboarding. Reader comprehension still needs testing.
- **Story limits.** The [runtime](../src/runtime.js) fixes the energy unit and referral wording. The theatre and storage artwork actually draw 120 seats and 60 bays. A new denominator could contradict the visible marks. Preserve these examples and introduce separate goal, share and capacity contracts where the marks can follow the data.
- **Precision.** A 100-dot field can show 47.8% and 48.0% with the same fill. Print the difference of 0.2 percentage points. Also review the story formatter, which can display a positive 0.00049 as zero alongside 49% of a 0.001 goal.
- **Color.** The [token source](../tokens/chunky.tokens.json) already includes confirmed completion and invalid input. Both work as text on paper and fall below 2.4 to 1 on night paper. Neither covers every business outcome. Scheduled can be neutral. A rising cancellation rate can be unfavorable. Keep a written status alongside every cue.

## Recommended sequence

1. **Build a ranked comparison.** Start with the venue audience rows. Show current and prior counts on the same scale with an explicit difference. Give volume and growth separate views so a small, fast-growing region stays discoverable. Keep stable row identity across filters, animate the changed marks, report ties, and label a zero prior baseline as unavailable for percentage growth. Test with a second domain and a phone-width ledger.
2. **Build a text-first finding and a data notice.** Pair a claim with evidence, scope and verification time. Use a labeled status beside the heading and an uninterrupted paper surface. A notice should say what is missing, which readings remain valid and how to recover. The venue's `.td-message` is only a CSS rule. Reuse the existing controls, avoid decorative stamps and test proposed caution, urgent and comparison colors on both surfaces.
3. **Trial a calibrated benchmark ruler.** Use exact endpoints and a labeled, sourced reference band. If marks coincide, separate the labels and give the difference in points. Keep the shared 50-position turnout fields for comparisons at their useful precision. An illustrated seating fan shows a ratio unless every seat maps to a record.
4. **Test a printable brief and regional views with credible inputs.** Print the selected filters, time, source coverage, exact readings and a settled chart on light paper. Show simulated assumptions separately from observations. Draw geographic rings only with distances and corridors only with evidence of connections.

For each promotion, ship a typed example, deterministic reading, failure cases, reduced-motion still, interactive demo and a second dataset that needs no renderer edits. Ask a new agent to wire it up without private context.
