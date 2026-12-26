# Configuration

[← Back to the README](../README.md)

- [All options](#all-options)
- [Keep object](#keep-object)
- [Height](#height)
- [Hidden children](#hidden-children)
- [Nested stacks](#nested-stacks)
- [Visual editor](#visual-editor)

## All options

| Name     | Type             | Required | Description                                                              | Default    |
| -------- | ---------------- | -------- | ------------------------------------------------------------------------ | ---------- |
| `type`   | string           | yes      | `custom:stack-in-card`                                                   |            |
| `title`  | string           | no       | Header of the wrapper card                                               |            |
| `mode`   | string           | no       | `vertical` or `horizontal`                                               | `vertical` |
| `cards`  | array            | yes      | Child card configs (each may carry its own `stack_in_card_styles` field) | `[]`       |
| `keep`   | object           | no       | See [keep object](#keep-object)                                          |            |
| `stack_in_card_styles` | string | no   | CSS applied to the outer stack card (the `ha-card` wrapper), see [Theming](theming.md) |            |

## Keep object

By default the card removes these properties from its child cards. Set one to
`true` to keep it.

```yaml
type: custom:stack-in-card
keep:
  margin: true
  border_radius: true
cards:
  - type: tile
    entity: light.living_room
  - type: tile
    entity: light.kitchen
```

| Name            | Type    | Description                                                                                                                                | Default                                       |
| --------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------- |
| `background`    | boolean | Keep the background on **all** child cards. To keep it only on specific ones, see [Keep the background of one specific child](theming.md#keep-the-background-of-one-specific-child). | `false`                                       |
| `box_shadow`    | boolean | Keep the `box-shadow` on **all** child cards.                                                                                              | `false`                                       |
| `margin`        | boolean | Keep the `margin` between **all** child cards.                                                                                             | `false`                                       |
| `outer_padding` | boolean | Add `8px` padding around the inner stack. Works without `margin` too.                                                                              | `true` if `margin` is `true`, otherwise `false` |
| `border_radius` | boolean | Keep the `border-radius` on **all** child cards.                                                                                           | `false`                                       |
| `border`        | boolean | Keep the border of **all** child cards. On a stack-in-card inside another one it also keeps that card's own frame.                          | `false`                                       |

## Height

The card fills the height it is given: the row count set in a section, the row of a `grid` or `horizontal-stack` with a taller neighbor, or the whole view in a panel view. If the rows in a section are too few, the card grows instead of cutting its content off. To set a height yourself, use the stack card's CSS box, for example `ha-card { height: 80px }`. Content that does not fit is cut off.

## Hidden children

When every child is hidden by its `visibility` conditions, the card hides itself too. In the dashboard editor everything stays visible.

## Nested stacks

A stack-in-card inside another one loses its own frame, so both look like one card. Its own CSS still applies, except the `--ha-card-*` variables for background, border, radius and shadow; write the property itself instead. Set `keep.border: true` on the inner card to keep the frame (its children then keep their border too):

```yaml
type: custom:stack-in-card
cards:
  - type: tile
    entity: sun.sun
  - type: custom:stack-in-card
    keep:
      border: true
    cards:
      - type: tile
        entity: sun.sun
```

## Visual editor

Most settings work without YAML:

| Section | What it does |
|---|---|
| **Title** | Optional header text rendered at the top of the stack |
| **Mode** | `vertical` (default) or `horizontal` layout of the child cards |
| **Keep options** | Toggle which visual properties of child cards to preserve (background, box-shadow, border-radius, border, margin between cards, outer padding) |
| **Custom CSS — Stack card** | CSS code editor for the outer `<ha-card>` wrapper |
| **Cards** | Tab strip + add (`+`) button; click `+` to open the embedded card picker |
| **Per-card actions** | GUI/YAML toggle, move before, move after, copy, cut, delete — same as HA's own stack editor |
| **Custom CSS — Card N** | CSS code editor for the currently selected child card (scoped to that child only) |

> **Tip:** Cards copied or cut in any HA editor (this card, HA's built-in stack, etc.) appear as a **Paste from clipboard** entry at the top of the picker, here and in Home Assistant's own "Add card" dialog. The clipboard lasts until you close the browser tab.
