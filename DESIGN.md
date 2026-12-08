---
version: alpha
name: Chunky Pixel
description: Dashboard stories in whole dots and projected 3D.
colors:
  page: "#f1f1ee"
  paper: "#ffffff"
  ink: "#20211e"
  sub: "#656862"
  line: "#e4e5df"
  accent: "#f75a24"
  focus: "#a83811"
  night-paper: "#171e21"
  night-ink: "#fffdfa"
  night-sub: "#bec4c2"
  status-neutral-ink: "#575952"
  status-neutral-tint: "#f1f1ee"
  status-neutral-night-ink: "#bec4c2"
  status-neutral-night-tint: "#374042"
  status-positive-ink: "#23643d"
  status-positive-tint: "#e6f3e9"
  status-positive-night-ink: "#a3e2b7"
  status-positive-night-tint: "#1e392f"
  status-caution-ink: "#805604"
  status-caution-tint: "#fff2d2"
  status-caution-night-ink: "#f5d48a"
  status-caution-night-tint: "#403421"
  status-unknown-ink: "#415f78"
  status-unknown-tint: "#e9eff6"
  status-unknown-night-ink: "#b3cee6"
  status-unknown-night-tint: "#273947"
  status-urgent-ink: "#9a2635"
  status-urgent-tint: "#fce8e8"
  status-urgent-night-ink: "#ffb2b2"
  status-urgent-night-tint: "#46292e"
typography:
  heading:
    fontFamily: "Helvetica Neue"
    fontSize: 60px
    fontWeight: 500
  title:
    fontFamily: "Helvetica Neue"
    fontSize: 36px
    fontWeight: 500
  section:
    fontFamily: "Helvetica Neue"
    fontSize: 24px
    fontWeight: 500
  label:
    fontFamily: "Helvetica Neue"
    fontSize: 17px
    fontWeight: 500
  body:
    fontFamily: "Helvetica Neue"
    fontSize: 16px
    fontWeight: 400
  control:
    fontFamily: "Helvetica Neue"
    fontSize: 14px
    fontWeight: 500
  reading:
    fontFamily: "Helvetica Neue"
    fontSize: 54px
    fontWeight: 500
  caption:
    fontFamily: "Helvetica Neue"
    fontSize: 14px
    fontWeight: 400
rounded:
  card: 24px
  control: 12px
  dialog: 29px
spacing:
  gutter: 18px
  inset: 14px
  pitch: 10px
motion:
  press:
    duration: 90ms
    timingFunction: "cubic-bezier(0.18, 0.75, 0.2, 1)"
  feedback:
    duration: 160ms
    timingFunction: "cubic-bezier(0.18, 0.75, 0.2, 1)"
  hover:
    duration: 200ms
    timingFunction: "cubic-bezier(0.18, 0.75, 0.2, 1)"
  select:
    duration: 240ms
    timingFunction: "cubic-bezier(0.18, 0.75, 0.2, 1)"
  dialog:
    duration: 250ms
    timingFunction: "cubic-bezier(0.18, 0.75, 0.2, 1)"
  exit:
    duration: 140ms
    timingFunction: "cubic-bezier(0.18, 0.75, 0.2, 1)"
components:
  primary-button:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    padding: "8px 16px"
  story-card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "{spacing.inset}"
---

## Overview

Chunky Pixel pairs an exact reading with a recognizable action. A clock sits below the rising sun. A reply follows a message. An arrival rush occupies a fixed span of an arch. These are the three reference cards. See [the full selection guide](docs/design.md) for the 3D studies and analytical tradeoffs.

## Interactive charts

Use [Booking Pace](docs/booking-pace.md) for daily counts that accumulate over time. Move the date to separate the running total from later growth. Keep dates, exact counts and the daily ledger accessible. For two periods, use [ranked comparisons](docs/ranked-comparison.md) to compare volume, relative change or movement in rank. Keep row IDs stable across updates. Discover chart contracts with `node scripts/find.mjs --charts`.

## Text-first findings

Use the [finding patterns](docs/findings.md) for a lead, a short observation or a coverage notice. Write the claim first and support it with counts, period and denominator. Withhold rankings when coverage is incomplete. Pair neutral, positive, caution, unknown and urgent colors with explicit text and the matching surface tokens.

## Creative latitude

Invent freely inside the visual language. Take the principle behind a reference card into a new setting. Subject, viewpoint, silhouette, negative space, geometry and choreography are open. Preserve an honest reading, whole marks, visible grid traces and meaningful action. A still frame can tell the whole story. Use [the original artwork workflow](docs/create.md) to try a new idea before adding it to the catalog.

## Colors

Use paper on a fog-colored page. Set readings in ink and supporting text in secondary ink. Persimmon marks a selection or the subject of a scene. Use a label, position or shape as a second cue. Reserve night paper for settings where light describes a space, such as a stage. Orange on white is an accent, unsuitable for small text.

## Typography

Use Helvetica Neue with system sans fallbacks. Align tabular figures on the baseline. Put the label over the answer and the denominator or unit beside it. Allow a wrap before shortening an exact value. Dotted numerals belong to distinctive readings such as the solar clock.

## Layout

Compose an overview from complementary questions. Put the most important reading first. Use at most three gallery columns, two at 800 px and one at 520 px. Keep captions aligned and clear of artwork. Pair overviews with accessible details and a table whenever a decision needs exact comparisons.

## Elevation & Depth

White cards have a short contact shadow and a broad, faint shadow. Give a physical subject a projection, shared camera, foreshortening and occlusion. Keep dim dots along the edge of a shadow or receding ground. A hollow seat is data. A small point in the surrounding grid is texture.

## Shapes

Follow the [dot alignment guide](docs/dot-alignment.md) for every visualization. Use one grid for the fill, upper edge and unused traces of a stacked chart. Round heights to whole rows and show exact values in text. A line chart can place points at exact coordinates. Leave enough room around each point for its largest animated size and omit connectors that would touch it.

Keep every dot whole, including the last mark in a count. Flat artwork uses a 360 × 194 canvas, about 8.6 px foreground dots at a 10 px pitch, and 2.7 px background dots. Fine points belong to projected surfaces, background texture and secondary details. Preserve breathing room at the largest animated radius.

## Interface controls

Keep buttons, dropdowns, menu choices and selection indicators free of pixel artwork. Prefer a clear text label. Use Lucide only when a familiar utility symbol helps. Use 16 px in dense rows, 18 px for actions and 20 px for navigation.

In [Data states](examples/foundations/index.html#states), a scanner reads reports, a seating chart explains an empty filter, a bridge reconnects and a clock measures age. Tie each change to a real event. Keep the last verified reading and time visible during recovery. Show zero only when a measurement confirms it.

Use ink for a primary action, a paper outline for a peer action and a quiet button for a secondary escape. Default to 42 px controls, 36 px in a compact desktop toolbar and 44 px targets on touch screens. Keep labels stable, focus visible and the selected surface aligned with its choice. Follow [the implementation guide](docs/foundations.md) and [working examples](examples/foundations/index.html).

The full field must have an obvious meaning at rest. Keep unused positions visible. A 100% field represents the entire stated denominator, including when the view is filtered. Name the unit and show the precise value beside a rounded picture.

## Components

The story card is a figure with a canvas and a visible caption. Use the [catalog](stories.json) to choose by question and inspect the binding. Use [the starter](examples/starter/index.html) to wire shared input. The gallery wraps each preview in a button that opens a keyboard-accessible comparison. Only interactive cards lift on hover.

## Motion

Name the action before animating it. Loop an unfolding scene or a measured period. Guide the eye once to a destination. Emphasize only the difference on change. Do not add playback controls or generic orbiting highlights. Keep the resolved picture readable with reduced motion and suspend offscreen work. Preserve count, denominator and threshold through every frame.

## Do's and Don'ts

- Show the unfilled grid where it helps complete a silhouette. Leave the caption quiet.
- Never clip a row of dots to give a bar a flat edge. Keep the exact quantity in type.
- Never turn an unknown value into zero or a fixture into an apparent live reading.
- Use a precise comparison chart when dot rounding would hide a meaningful difference.
- Edit [the token source](tokens/chunky.tokens.json) and [this design guidance](src/design.md), then run `npm run build`. The front matter is generated from the [resolved values](tokens/resolved.json).
