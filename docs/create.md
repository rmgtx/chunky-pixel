# Creating original card artwork

Use the [dot alignment guide](dot-alignment.md) for every visualization. Place filled edges and traces on one grid. Reserve space around exact data points before adding connectors or motion.

**The catalog is open-ended.** Invent a scene, object, diagram or point cloud whenever it expresses the question better. You can start from a blank field. No existing card ID, metaphor or loop is required.

## What stays recognizable, what you can invent

| Keep | Explore |
| --- | --- |
| A specific question and an exact reading in text outside the picture | A surprising way to make the answer visible, including subjects beyond the current industries |
| Whole round dots with breathing room. Leave a quiet trace of the unused grid. | Silhouette, cropping the implied scene between whole marks, scale, composition, negative space and foreground layers |
| Visibly chunky flat artwork or a real projected model with depth | Any object, camera, projection or scene built from those two visual languages. Try a new viewpoint before adding detail. |
| Paper, ink, persimmon, a restrained hierarchy and readable contrast | Warm highlights, a night surface or a small family of shading steps. Preserve the role of each color. |
| An action that helps the reader and a resolved pose that works alone | Rhythm, choreography, stillness, what enters or leaves, and how long a narrative action holds |
| Honest units, a stable denominator and a visible distinction between measured marks and texture | Invent a new encoding when you can explain its unit and prove it survives every frame |

The question, story and action come first. Choose the nearest category when cataloging the result. You can invent a new topic. A motif can be whimsical, precise, quiet or unexpected. A different silhouette alone cannot rescue the wrong chart.

## Start with a blank page

1. **Write the answer.** Who needs to know what, over which period? Name the unit, eligible population, exclusions and any uncertainty. Decide which marks count, measure or simply illustrate.
2. **Sketch different ideas in words.** Try a literal moment from the reader’s world and one based on a relationship, such as accumulation, distance, concentration or delay. Switching colors on one picture is one idea. When a brief gives a clear motif, explore different compositions instead.
3. **Choose the one that reads at rest.** Hide the title. Can you tell what is happening? Bring the caption back. Does it give a precise answer without requiring someone to count tiny dots? If the difference matters more than the scene, use a calibrated plot or table.
4. **Storyboard the action.** Describe the opening, turning point and resting pose. Finish “When ___ moves, I understand ___.” If the same action fits any subject equally well, remove it. A still illustration is a complete outcome. For a standalone image, design the resolved frame first and keep the caption or equivalent alt text with it.
5. **Test the edge cases.** Check the smallest width, a contrasting reading, a plausible zero and a missing value. If a story rests on the timing or position of a mark, verify the math independently.

### Borrow a principle, leave the subject behind

![Sunrise, Referral source and Final 15 minutes in their resolved poses](flat.png)

Compare the [flat renderers](../src/art/shapes.js) with [six projected studies in motion](depth.gif). Notice how the faint grid continues into the open spaces. Study the reason for an action before borrowing its shape.

| Reference | What makes it work | A different use of that principle |
| --- | --- | --- |
| Sunrise | A fixed boundary makes a change legible. | An envelope clears the slot of a mail sorter. |
| Referral source | A visible response completes an exchange. | A second station acknowledges a handoff. |
| Final 15 minutes | A natural path gives a time interval a location. | A transit line isolates the slow leg of a trip. |
| Seating bowl | A turn reveals a previously hidden relationship. | A cutaway exposes gaps on a lower level. |

Those examples are prompts, never prescribed shapes. Avoid a fashionable effect when the subject supplies a more meaningful movement. Avoid starting every question with a bar, a ring, a generic icon or a cluster of dots without a readable frame of reference.

## A brief you can hand to another agent

> Use AGENTS.md and docs/create.md to design an original card for [reader] who needs to know [question]. The reading is [value, unit, period and population]. Propose two distinct visual ideas, choose one and build a local sketch. You have creative freedom over subject, composition, viewpoint and motion. Explain which marks carry data and what the action teaches. Show the settled pose and a phone-width example. Flag assumptions and any reading for which this image would mislead.

When the brief only asks for an image, keep the same visual rules. Compose the settled frame, deliver the artwork with a text equivalent and skip catalog integration. An image used alone needs its own accessible description. Inside a card, keep the reading in visible text and let the illustration support it.

## Draw in a local sketch space

From the checkout root with Node 22.13 or newer, choose an unused lowercase ID and run

```sh
npm run sketch -- new-subject
```

Edit `.sketches/new-subject/art.js` and `story.json`. Run the command again and open the adjacent `index.html`. It preserves both editable files and regenerates only the comparison page. The first card uses the regular clock, the second holds the resolved image and the last uses a narrow width. Select the three fictional readings to test the composition. Resize the browser too. These drafts are ignored by Git. Use only trusted local drawing code.

The sketch starts as a `study` with three samples. Replace every placeholder. Supply a short label, value and detail for each. The form names your drawing. The title names the metric. Write the meaning, required data, limit and motion rationale in ordinary language. Choose a story from Scenes, Paths, Places or Counts, a style from Flat or 3D and a cadence from the table below. The topic group is free text except for the reserved filter “All”.

### Renderer contract

```js
art["new-subject"] = (ctx, t, index, previous, data, prior) => {
  const settled = t < 0
  const radius = parseFloat(tokens['chart.radius'])
  const trace = parseFloat(tokens['chart.trace-radius'])
  grid((x, y, column, row) => {
    // Define your own silhouette and its action here.
    const subject = false
    dot(ctx, x, y, subject ? radius : trace, subject ? O : F)
  })
}
```

- Use the generated ID. Each new file has a private scope. The host clears, scales and restores a 360 × 194 Canvas 2D context. Keep setup deterministic and independent of browser globals. No imports, exports, timers, network calls or separate animation loops. Cache geometry outside the draw callback.
- `t` is elapsed visible seconds. **Any negative t means draw the resolved pose immediately.** Never derive a selection from time. `index` and `previous` are sample indices. The latter can be absent. A sketch reads the index. A live binding draws from `data` and optional `prior`, since the sample index can remain constant while measurements change.
- Helpers include `dot(ctx,x,y,radius,ink)`, `grid(callback)` (36 × 19 centers), `backdrop(ctx,skip)`, `easeInOut(t,durationInSeconds)` and `tau`. The resolved [tokens](../tokens/resolved.json) are available as `tokens`. O, I, Q, F and G are the accent, ink, inactive, grid and highlight chart colors. Use night roles on a dark surface.
- For flat art, start with diameter 8.6 on pitch 10 and traces near diameter 2.7. These are defaults. Use a different dot layout where curvature or perspective calls for it. At maximum motion, check that neighboring filled dots keep visible gaps and none cross the canvas edge. Draw the faint underlying lattice only where useful. Keep it out of the caption.
- For 3D, define model-space coordinates, then project the subject and any highlights with the same camera. Use occlusion, depth-dependent spacing or size, and directional shading. A skewed flat bitmap or tiny icon with a shadow will look flat. See [mountain terrain](../src/art/terrain.js) and [the turbine](../src/art/turbine.js) for two approaches.

| Cadence | Contract |
| --- | --- |
| Still | Only the settled pose. A static artwork can change with a new reading. |
| Once | Arrive and hold by the settle token, currently 2.25 seconds. |
| On change | Start resolved. Emphasize the difference after selection and settle within the change token, currently 0.85 seconds. |
| Loop | Give the action a reason to recur. Match the seam and give the eye a rest. A real measured rate must keep its exact period. |

Keep labels and selected groups stable. Do not animate quantities for decoration, simulate incoming data, add a floating halo, or include playback controls. Always honor system reduced motion.

## Admit a finished design to the catalog

1. Copy the draft’s `art.js` to its declared `src/art/new-subject.js` path. Append its single story object to the root [stories.json](../stories.json) array. The build discovers that file from `source` and checks registration. No additional import list or hardcoded gallery count is needed. Keep the source path, ID and renderer key consistent.
2. A study is complete with three fictional samples. For a real binding read [the API contract](api.md), use `binding: "data"`, give every sample the same scalar data keys and types and add a validating case in [readStory](../src/runtime.js). Calculate captions and geometry from the same inputs. Test missing values, zero, boundaries and an invalid update. The build derives TypeScript keys from sample zero. Nested inputs require deliberate expansion of that contract.
3. Run `npm run build`, `npm test` and the [browser checks](../README.md#verification). Inspect the gallery and host example. Update any printed inventory counts or guidance that changed. Commit sources and generated outputs together. Keep rejected sketches outside the catalog.

### Art direction review

- **Distinctiveness.** Name the new idea in one sentence. If only the caption changed, revisit the concept.
- **Recognition.** Check the still at phone width, with reduced motion and without color. Ask a fresh reader what the picture suggests and what the reading means.
- **Fidelity.** Inspect the open, midpoint, resting frame and loop seam. Confirm the unit, totals, geometry and meaning hold. Verify which dots are intentional empty space and which encode vacancies.
- **Restraint.** Remove each effect in turn. Keep only the ones that help. Automated tests catch broken renderers. A person still decides whether the result deserves a place in the system.
