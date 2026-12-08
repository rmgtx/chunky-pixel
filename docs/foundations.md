# Interface foundations

Open the [interactive reference](../examples/foundations/index.html) from a checkout. Change a button, copy its HTML, type a long label, test a selection or compare the timing curves. The reference uses the [shipped CSS](../dist/chunky.css). Its Save view action demonstrates local feedback for the current page session.

## Findings and status

Use the [finding guide](findings.md) for lead, brief and notice markup. Switch reporting scenarios in [the playground](../examples/foundations/index.html#findings) to compare a complete set of shows with missing or conflicting counts.

## Hierarchy

Give each group one obvious next action. A dark primary button works for an export. A date picker beside it is secondary. Cancel sits quietly next to Save. Keep persimmon available for illustrated subjects, chosen marks and small cues. Use shape, a label or position to repeat the meaning of a color.

Load `dist/chunky.css` once. The type and control classes are opt-in. Use the appropriate HTML heading level for the document structure, then choose the size by role.

| Class | Default | Use |
| --- | --- | --- |
| `cp-display` | 36–60 px | A gallery or collection name |
| `cp-title` | 36 px | A working dashboard page |
| `cp-section` | 24 px | Panel or dialog title |
| `cp-label` | 17 px | Name of a metric |
| `cp-reading` | 39–54 px | A precise value with tabular figures |
| `cp-body` | 16 px | An explanation or decision |
| `cp-caption` | 14 px | Units, coverage or supporting detail on a light surface |

Use the system sans stack. Keep the negative tracking of display type out of prose. Align values and units on their baselines. Prefer wrapping an explanation or moving a unit to the next line to losing digits. Use 13 px for short peripheral legends. Verify long names and a wide value with the system's fallback fonts.

## Actions and fields

```html
<link rel="stylesheet" href="./dist/chunky.css">
<button type="button" class="cp-button cp-primary">Export CSV</button>
<button type="button" class="cp-button">Change dates</button>
<button type="button" class="cp-button cp-ghost">Cancel</button>
<label>View name <input class="cp-field" required></label>
<label>Include refunds <input class="cp-switch" type="checkbox" role="switch"></label>
<label>Period <select class="cp-select"><option>This week</option></select></label>
```

- **Sizing.** Standard controls have a 42 px minimum height. Add `cp-compact` for 36 px controls in dense desktop tools. Coarse pointers get a 44 px minimum. Give the smaller switch a clickable label and space around its hit area.
- **Icons.** Use a single 18 px stroke icon with an 8 px gap. Mark supporting SVGs `aria-hidden="true"`. Combine `cp-button cp-icon` with an accessible action name for familiar symbols in a compact area. Keep visible words for unfamiliar actions.
- **Focus.** Keep the 3 px rust keyboard outline visible, including on icon actions. A light surround separates it from the ink button. Move focus into dialogs and back to their opener. Maintain a stable target when a date or measure changes.
- **Pending and unavailable.** Use native `disabled` for unavailable buttons. For ongoing work, set `aria-busy="true"`, prevent repeat activation in code and show a specific label such as “Exporting…”. Preserve width and announce the result. Attribute-only disabled links still need activation blocked.
- **Validation.** Keep an explicit label. Set `aria-invalid="true"` and refer to corrective text with `aria-describedby`. Keep what the user entered. A positive or invalid color always has a text equivalent.

## Control artwork

Keep CTAs, dropdown triggers, options and segmented choices free of pixel artwork. Use clear labels, steady widths, a visible focus outline and a restrained background for the active choice. An ordinary Lucide glyph can help identify a familiar utility. Use `icon('sort', 16)` in a table, `icon('download')` beside a label or `icon('audience', 20)` in navigation. Keep the native 2-unit stroke and 24-unit viewBox. [Icon decisions](icon-review.md) explain how to refresh the offline set.

The [working toolbar](../src/foundations/buttons.js) operates on the selected shows. Saved views last until reload. A denied clipboard write opens a manual copy dialog. A CSV acknowledgment confirms preparation only. Reserve a stable space for each text response.

## Data states

[Try the four examples](../examples/foundations/index.html#states) · [Motion preview](../examples/foundations/states.gif) · [Source](../src/foundations/states.js)

Use the smallest scene that answers a question. Put the exact state, scope and action in text. A canvas remains decorative. Keep an illustrated chart readable while someone inspects its measurements. The data marks can sit inside a keyboard-accessible chart target. Use a plain surface or outline for selection.

| Question | Picture and timing | Text and interaction |
| --- | --- | --- |
| How much has arrived? | A scanner crosses a ticket for each pending report. A punched position appears only on receipt. | Count confirmed reports. Changing nights cancels the previous request. Show turnout after all three arrive. Use indeterminate language when there is no known total. |
| Did this filter match anything? | Keep 120 seat positions. A short wave reveals the empty house. Clearing the group-size filter fills 75 positions. | State why the result is empty and offer All orders. A missing feed cannot establish zero matches. |
| Can I trust the previous count? | The drawbridge stays open after failure. Retry lowers both sides. Only a confirmed response joins the deck and sends a packet across. | Retain the last successful count and time. Block duplicate retries. Commit the count and time together. |
| How old is the reading? | The hands show example time. Each lit minute mark spans one minute since verification, up to an hour. A successful refresh clears the elapsed arc. | Show both timestamps. In this example the reading is current through 15 minutes. Choose the real threshold from the feed's update schedule. |

These are separate fictional feeds. Their timers simulate reports. In a product, drive transitions from requests and verified timestamps. Never synthesize progress, replace a failed reading with zero or treat an attempted refresh as verification. Stop drawing offscreen. Reduced motion goes directly to each meaningful pose while the same status text and controls remain available.

## Dropdowns

[Preview the open performance picker](../examples/foundations/picker.png) or try it in [Controls](../examples/foundations/index.html#controls).

Use `enhancePicker` from [the module](../dist/index.js) with a flat single-select list. If you load raw browser scripts, load `src/lucide.js` and `src/icons.js` before `src/picker.js`. The native field remains the form value and change-event source. Leave multi-selects and grouped options native. A picker can show a calendar or clock, a choice label, and a short right-aligned fact. Keep counts out of the value itself.

```html
<label for="night">Show night</label>
<select id="night" class="cp-select" data-icon="calendar">
  <option value="" data-meta="6 shows">All nights</option>
  <option value="fri" data-meta="3 shows">Fri, Dec 12</option>
  <option value="sat" data-meta="3 shows">Sat, Dec 13</option>
</select>
<script type="module">
  import {enhancePicker} from './dist/index.js'
  const night = document.querySelector('#night')
  const dispose = enhancePicker(night)
  // After programmatic changes to night.value, dispatch an ordinary
  // change event or signal a visual sync with new Event('cp-sync').
  // Call dispose() before removing the control.
</script>
```

- A raised menu shows the committed choice in rust with a Lucide check. A quiet background identifies the keyboard candidate. Arrow keys, Home, End and typing move the candidate. Enter or Space commits. Escape, Tab and outside clicks dismiss without changing the value.
- The menu opens above the trigger when space below is short. The trigger retains keyboard focus. Keep dates and counts legible at narrow widths. The [React adapter](../examples/venue/src/studio/Picker.tsx) handles mount, state changes and cleanup.
- When a parent filter changes, remove unavailable choices, reset to a valid scope and recalculate the visible numerator and denominator together. The [interactive dashboard](../examples/foundations/index.html#dashboard) exports only visible rows in their displayed order. Its refresh example uses a separate simulated feed.

## Selection

Choose a segmented group when a handful of mutually exclusive choices update the same view. Use a dropdown for longer lists. Use a link when navigation changes the destination. The [gallery](../src/gallery/gallery.js) demonstrates one Tab stop per group. The optional tracker reads the active button, measures the track and supports arrows, Home and End. Your handler owns the selection and the content change.

```html
<div class="cp-segments" role="group" aria-label="Period">
  <button type="button" aria-pressed="true">Day</button>
  <button type="button" aria-pressed="false" tabindex="-1">Week</button>
</div>
<output id="orders">54 orders</output>
<script type="module">
  import {trackSelection} from './dist/index.js'
  const group = document.querySelector('.cp-segments')
  const buttons = [...group.children]
  buttons.forEach((button, i) => button.onclick = () => {
    buttons.forEach(other => {
      other.setAttribute('aria-pressed', String(other === button))
      other.tabIndex = other === button ? 0 : -1
    })
    document.querySelector('#orders').textContent = ['54 orders', '428 orders'][i]
  })
  const dispose = trackSelection(group)
  // Call dispose() before unmounting the group.
</script>
```

The ES module requires a server or bundler. The bundled Foundations page works offline. With CSS alone the selected surface updates immediately. The optional helper tracks direct child buttons. It slides only between choices on the same row, and remeasures on resize. For a wrapping group, give every label enough space to remain legible.

## Interaction rhythm

| Role | Time | Response |
| --- | --- | --- |
| `motion.press` | 90 ms | A 1 px step on contact |
| `motion.feedback` | 160 ms | Color and shadow feedback, including release |
| `motion.hover` | 200 ms | Lift a card only when it opens something |
| `motion.select` | 240 ms | Carry the active surface to its destination |
| `motion.dialog` | 250 ms | Reveal details without delaying focus |
| `motion.exit` | 140 ms | Budget for transient surfaces that need a dismissal transition |

Read the curves left to right in the [motion reference](../examples/foundations/index.html#motion). Each panel uses the same time axis. Height shows response progress, or horizontal position for a selection. Orange marks cover the transition and the remaining marks show the hold. Readings and accessible state update immediately. Honor reduced motion by resolving to the end state without travel. Keep story animation on its own clock. Never add playback controls.

Edit [tokens](../tokens/chunky.tokens.json), [control CSS](../src/ui.css) and [selection behavior](../src/segments.js) at their source. Run the [verification steps](../README.md#verification), including the venue rebuild. Check keyboard, touch, 320 px, long content, reduced motion and the actual product where the control appears.
