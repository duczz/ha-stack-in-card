# Theming

[← Back to the README](../README.md)

Custom CSS works on two levels, both through the field `stack_in_card_styles`:

- [Stack-card CSS](#stack-card-css) styles the outer card
- [Per-child CSS](#per-child-css) styles a single child card
- [Tips](#tips)
- [Keep the background of one specific child](#keep-the-background-of-one-specific-child)

## Stack-card CSS

Lives at the top level of the config as `stack_in_card_styles`. Applied to the outer `<ha-card>` wrapper itself.

```yaml
type: custom:stack-in-card
stack_in_card_styles: |
  ha-card {
    border-radius: 16px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  }
cards:
  - type: entities
    entities: [sun.sun]
```

## Per-child CSS

Lives on each child's own config as `stack_in_card_styles`. Injected into that child's shadow DOM.

> **Scope, precisely.** The CSS is written into every shadow root inside that child, so it reaches the card's own `ha-card` wherever it mounts — and stays inside that card. Shadow DOM does the isolating, not the selector.
>
> One exception: a card that keeps its `ha-card` *outside* any shadow DOM. There is nowhere private to put the CSS, so it goes into the scope the child shares with its siblings — and then it can affect them, whatever the selector, `ha-card { }` included. Almost every card has a shadow DOM, so this is rare, but it is why per-child CSS cannot promise isolation unconditionally.
>
> A card that renders neither a shadow DOM nor an `ha-card` receives no per-child CSS at all. If you hit this, please open an issue naming the card.
>
> A child that is itself a `custom:stack-in-card` is special: the field on it is *that card's* own stack CSS, applied to its `ha-card` alone. To style the cards inside it, use their own `stack_in_card_styles`.

```yaml
type: custom:stack-in-card
cards:
  - type: button
    entity: sun.sun
    stack_in_card_styles: |
      ha-card {
        background: linear-gradient(135deg, #ff9966 0%, #ff5e62 100%) !important;
      }
  - type: button
    entity: sun.sun
    stack_in_card_styles: |
      ha-card {
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%) !important;
      }
```

Because per-child CSS lives on the child config, it travels with the card across reorder / copy / paste.

> 💡 **Why the long name?** A plain `styles:` would clash with cards like `bubble-card` and `button-card` that use the same key for their own styling system. The namespaced `stack_in_card_styles:` is unmistakably ours and lets both systems coexist on the same child.

## Tips

- **Putting back what the card strips needs `!important`.** `background`, `box-shadow`, `border` and `border-radius` are removed from child cards with inline styles, and an inline style outranks a normal rule:

  ```css
  ha-card {
    border-radius: 12px !important;
  }
  ```

- **Theme variables such as `--ha-card-border-radius`** have no effect on a property the card strips. Keep the property with the matching [`keep` option](configuration.md#keep-object) and the variable works again, for all child cards or for a single one in its own CSS.
- **The spacing between cards** is set through Home Assistant's own `--stack-card-gap`. To choose your own, put `ha-card { --stack-card-gap: 2px !important }` in the stack card's CSS box.
- Prefer Home Assistant's CSS variables (`--primary-color`, `--card-background-color`, etc.) so your stack follows the active theme.
- The CSS boxes in the visual editor use YAML highlighting, because Home Assistant's code editor has no CSS mode. The colors can look off, the CSS still works.
- Copying or cutting a child card in the editor takes its `stack_in_card_styles` along. If you paste it outside a stack-in-card and the target card complains about the extra key, delete that key.

## Keep the background of one specific child

Useful for `button-card`, which colours its own `ha-card`:

```yaml
type: custom:stack-in-card
mode: vertical
cards:
  - type: custom:button-card
    entity: sun.sun
    color_type: card
    styles:
      card:
        - --keep-background: 'true'
```

The quotes belong to `button-card`'s YAML list; in a `stack_in_card_styles` box write `--keep-background: true;`. The variable is read by the stack itself before deciding whether to strip the child's background. Alternatively, you can set `data-keep-background="true"` directly on the `ha-card` element.
