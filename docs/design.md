# Choosing a story card

Use the [dot alignment guide](dot-alignment.md) for every visualization. Place filled edges and traces on one grid. Reserve space around exact data points before adding connectors or motion.

For a new image or visualization, start with the [original artwork guide](create.md).

Start with the question someone will answer. Keep the exact reading in a predictable place beneath the image. A sun can rise behind a hill, a message can receive a reply and a globe can turn toward a site. The clock, share or energy reading stays legible throughout.

[Browse all 21 cards](../examples/gallery/index.html) · [Explore solar output](../examples/solar/index.html) · [Explore the venue dashboard](../examples/venue/index.html) · [Use the tokens](tokens.md)

All example readings are fictional. Open the HTML files in a browser to try the interactions.

## Specify the reading first

1. Name the decision, the reader and the question. “How many people were inside by curtain-up?” calls for a different display than “When should we staff the doors?”
2. Define the unit, aggregation, population, time window, time zone, comparison, coverage and last update. Keep the calculation at full precision. Round only for display.
3. Write the exact answer as a short label, value and supporting line. Name the denominator. For 612 check-ins, 840 tickets and 1,000 seats, the ticket arrival rate is 72.9% and the occupied share of the house is 61.2%.
4. Choose what each mark means and what action explains it. A reader should reach the same conclusion from a still frame.
5. Supply exact values in text or a table. Keep filters, units and selection consistent when switching views.

### Check the still frame

Cover the animation and turn off hover. Can someone say what fills the last position, what is being counted and which value is higher? For a share, keep the full field visible at 100% across comparisons and filters. Use the same denominator for the artwork, ranking, caption and accessible name. For a target, show its value and unit. If the scale is relative to a maximum, name that maximum in the card. Leave room to distinguish a measured zero from an unavailable reading.

### One dot, three jobs

| Job | What the reader can infer | Design constraint |
| --- | --- | --- |
| Illustrate | A speech bubble identifies word of mouth. The caption states the share. | Use a recognizable silhouette. The pixels forming it have no numerical weight. |
| Count | Each seat stands for one reservation, or each dot stands for one percentage point. | State the unit. Round the number of whole marks and leave a partial row when needed. Never slice the last dot to make a straight edge. |
| Measure | A point's location records an hourly measurement. | Keep position and scale stable. Separate interpolated connectors from observed samples by size or treatment. |

Use a finer scale when rounding erases a decision boundary. For example, a 100-dot ring can obscure meaningful differences around a 99.5% reliability target. Show exact values and a continuous scale with a threshold marker.

## Pick the story, then its timing

The gallery offers independent filters for story, motion, style and topic. Start with the story.

| Story | Question | Useful action | Hold steady |
| --- | --- | --- | --- |
| Scene | What happens here? | The sun rises, a message receives a reply or a stamp lands on each ticket. | Time, share or order size |
| Path | What comes first and where does it lead? | Follow arrivals through an arch or trace a traffic source through a crossing. | Route and group boundaries |
| Place | Where is it, or where is it coming from? | Turn toward a site or follow wind inward from a bearing. | Location and frequency |
| Count | How many, or how close to a goal? | Reveal a hidden layer or highlight the change between readings. | Unit, denominator and scale |

Finish the sentence “When ___ moves, I understand ___.” Remove motion that can move to a different card without losing meaning.

- **Still** lets a strong image stand on its own when motion would obscure the reading.
- **Loop** an action worth seeing again, such as a conversation or a rotating blade. Give narrative loops a clear resting pose. When a period represents a quantity, use elapsed time and preserve its actual duration.
- **Once** guides the eye toward a destination, such as a peak, a section or a location. Hold the resolved frame.
- **On change** emphasizes the difference after a selection or update. A target ring can highlight just the dots gained or lost. Let it rest between comparisons.

Honor the device's reduced-motion preference by drawing the resolved state immediately. Keep the interface free of play, pause, replay and motion controls. Suspend animation when a card is offscreen or the document is hidden. A static rendition is a good default when a loop would get in the way of reading.

## Choose the rendering style

**Flat artwork uses visibly chunky marks.** On a 360 × 194 drawing surface, begin with 8–10 px dots on a 10–12 px pitch. Preserve air between the marks at the largest point in their motion. Let a recognizable subject occupy most of the picture. A ghost grid of roughly 2–3 px dots gives the negative space a structure. Keep it out of the caption.

**3D artwork uses real projected geometry.** Fine dots earn their scale by describing depth. Project the subject and its selected marks with the same camera. Use foreshortening, occlusion and depth-dependent spacing to describe the surface. A quiet field can become a ground plane or continue around the unlit side of a sphere.

**Separate texture from data.** A pale point in the sky adds texture. A hollow seat in the seating bowl represents a vacancy. Keep those marks distinct in size, shape and placement. Preserve an exact total when rotation can hide a portion of the model.

### The seven 3D studies

| Card | What depth reveals | How to verify it |
| --- | --- | --- |
| Mountain trail | A slight turn separates ridges as the route climbs. | Subtract trailhead elevation from finish elevation. The result describes net climb, even if the route dips. |
| Seating bowl | The selected section angles toward a stage. | The camera and light may move. Every seat keeps its status. |
| Wind turbine | One marked blade passes in front of the tower. | A revolution takes 60 divided by rpm in seconds. At 12 rpm it takes five seconds. |
| Wave surface | A crest travels across a receding grid. | Time successive crests at a fixed point. Height and direction are illustrative. |
| Storage in use | Each layer lifts to reveal bays hidden by the level above it. | Reconcile occupied and open bays across all levels before and after separation. |
| Moon illumination | The light boundary bends around a sphere. | Check the resolved bright fraction of the visible disk. Transition time is illustrative. |
| Dotted globe | A site is located relative to coastlines. | A selected city comes into view. Keep all sites accessible in a list, including those on the far side. |

## Find a form by topic

| Topic | Question | Gallery forms |
| --- | --- | --- |
| Time | When does it happen, peak or repeat? | Horizon, dotted path, calendar field, wave surface |
| Shares | How full, how concentrated or how close to a goal? | Amphitheater, arrival groups, goal ring, exploded stack, lunar phase |
| Places | Where, in which direction or along which leg? | Dotted globe, compass rose, route diagram, mountain trail, seating bowl |
| Signals | What drives the total or needs attention? | Braided flow, status field, pixel portrait, wind turbine |
| Venue | How intense was the rush, who arrived before showtime and how large were orders? | Arrival arch, curtain up, ticket stubs |

## Compose a dashboard

![Solar dashboard with a dot-matrix sunrise, target ring, hourly output curve and globe](../examples/solar/preview.png)

The [solar study](../examples/solar/index.html) pairs two compact readings with a wide time plot and a tall location view. Choose Lisbon, Austin or Kyoto to see the same selection carry through the dashboard.

- **Sunrise** places the exact local time below the moving scene. Dotted type gives this one reading a distinct voice. Conventional tabular numerals make the other values easy to compare.
- **Daily target** uses 50 clockwise pairs of dots for a single bounded goal. Lisbon generates 64 of 80 kWh, so 80 dots fill and 16 kWh remain. Kyoto generates 39 of 80 kWh. The ring rounds to 49 dots and the center shows 41 kWh left. Compare multiple sites in aligned rows with a common baseline.
- **Daily generation** keeps all 24 observations on a shared 0–10 kWh scale. The large marks encode hours. Smaller dots connect them. The inspection label sits outside the data.
- **All sites** gives location to the globe and magnitude to the ordered rows. The largest reading defines the row scale. A pale unfilled track here could look like a second goal, so these rows stop at their last filled dot.

### Starting dimensions

The solar study uses a soft gray page, paper-white cards, near-black text and persimmon emphasis. At desktop width it uses 16 px gutters, 24 px card insets and 23 px corner radii. On a phone it reduces the inset to 16 px and stacks the larger views. Align captions and give long values room before abbreviating. Start with 46–54 px primary readings, 17 px labels and 14–15 px supporting text. Refer to the [token guide](tokens.md) for reusable values and aliases.

## Handle real data

| Input | Treatment |
| --- | --- |
| Measured zero | Show zero and its unit. Preserve the baseline. |
| Missing observation | Leave a gap and explain why there is no observation. |
| Partial interval | Show coverage and compare equivalent elapsed periods. |
| Stale or disconnected source | Give the last successful timestamp and retain a visible stale state. |
| Missing goal or zero denominator | Show “No target set” or “Rate unavailable” as appropriate. |
| Above target | Cap the fill, report the actual reading and goal in text, and show the surplus inside the ring. |

## Review before shipping

- Inspect the opening, middle and settled frames at the narrowest supported width. Check for clipped marks, disappearing selections and count changes.
- Provide a textual reading for every graphic. Hide purely illustrative canvases from assistive technology. Make comparisons and exact data reachable by keyboard and touch, with visible focus and named controls.
- Check the result with color removed and motion reduced. Use labels, position or shape alongside accent color. Ensure the highlighted group can still be identified.
- Check the exact table against source values, especially after filters change. Label partial lists and account for the remainder.
- Ask someone to identify the subject, period and decision in five seconds. A wrong answer is a reason to revisit the encoding or caption before adding detail.

## Geographic data

The globe in the solar study and the gallery uses a sampled land mask derived from [Natural Earth at 1:110 million scale](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/). Natural Earth publishes its map data in the [public domain](https://www.naturalearthdata.com/about/terms-of-use/). The mask is embedded so both examples work offline.
