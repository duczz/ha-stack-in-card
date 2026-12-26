<div align="center">

# Stack In Card

### A modern stack card for Home Assistant Lovelace UI

[![HACS][hacs-badge]][hacs-url]
[![Home Assistant][ha-badge]][ha-url]
[![Version][version-badge]][release-url]

[![Open your Home Assistant instance and open a repository inside the Home Assistant Community Store.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=duczz&repository=ha-stack-in-card&category=plugin)

</div>

---

Group several Lovelace cards into one seamless card, without inner borders,
shadows or gaps. Comes with a **visual editor** and **custom CSS per card**.

<p align="center">🚀 <a href="#installation">Installation</a> · ⚙️ <a href="https://github.com/duczz/ha-stack-in-card/blob/master/docs/configuration.md">Configuration</a> · 🧩 <a href="https://github.com/duczz/ha-stack-in-card/blob/master/docs/examples.md">Examples</a> · 🎨 <a href="https://github.com/duczz/ha-stack-in-card/blob/master/docs/theming.md">Theming</a> · 📜 <a href="https://github.com/duczz/ha-stack-in-card/blob/master/CHANGELOG.md">Changelog</a></p>

![Six tiles in a vertical-stack and in a stack-in-card](https://raw.githubusercontent.com/duczz/ha-stack-in-card/master/assets/comparison-tiles.png)

![Heating control in a vertical-stack and in a stack-in-card](https://raw.githubusercontent.com/duczz/ha-stack-in-card/master/assets/comparison-heating.png)

<p align="center">The YAML for both is in the <a href="https://github.com/duczz/ha-stack-in-card/blob/master/docs/examples.md">examples</a>.</p>

---

<a id="about-this-fork"></a>
## 🛠️ About this fork

This project is a complete rewrite of [custom-cards/stack-in-card](https://github.com/custom-cards/stack-in-card), rebuilt for current Home Assistant versions. What it adds:

- **Visual editor**: add, reorder, copy, cut and paste child cards without YAML.
- **Custom CSS**: for the stack itself and for each child card, no `card-mod` needed.
- **No leftover frames**: the gap and the borders Home Assistant now puts around cards are removed too, also on cards that load late.
- **Keep what you want**: background, shadow, radius, border and margin can each be kept.
- **Fills its space**: the card uses the height it is given and disappears while all its children are hidden.

For all changes, see the [CHANGELOG](CHANGELOG.md).

---

<a id="requirements"></a>
## 📦 Requirements

- Home Assistant **2025.1** or newer
- HACS (recommended) or manual install

---

<a id="installation"></a>
## 🚀 Installation

### HACS (recommended)

**One click:** use the button at the top of this page. It opens the repository
in your Home Assistant. Then press **Download**.

Or add it by hand:

1. Open **HACS** in Home Assistant
2. Open the three-dot menu → **Custom repositories**
3. Paste this repository's URL and pick the type **Dashboard**
4. Click **Add**, then search for **Stack In Card** and download it
5. Reload the browser (hard refresh: <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>R</kbd>)

### Manual

1. Download `stack-in-card.js` from the [latest release][release-url] and place it in `config/www/`.
2. Add it to your dashboard resources:

```yaml
resources:
  - url: /local/stack-in-card.js?v=1
    type: module
```

---

<a id="configuration"></a>
## ⚙️ Configuration

Open a dashboard in edit mode, add a card and pick **Stack In Card**. Everything
can be set in the visual editor. In YAML, you only need `type` and `cards`:

```yaml
type: custom:stack-in-card
cards:
  - type: tile
    entity: light.living_room
  - type: entities
    entities:
      - sensor.temperature
      - sensor.humidity
```

Two cards side by side, with a title:

```yaml
type: custom:stack-in-card
title: Living room
mode: horizontal
cards:
  - type: tile
    entity: light.ceiling
  - type: tile
    entity: light.floor_lamp
```

---

## 📚 Documentation

| Guide | What's in it |
| ----- | ------------ |
| **[Configuration](docs/configuration.md)** | All options, what `keep` preserves, height, hidden children, nested stacks, the visual editor |
| **[Examples](docs/examples.md)** | Ready-to-paste configs |
| **[Theming](docs/theming.md)** | Custom CSS for the stack and for each child card |
| **[Changelog](CHANGELOG.md)** | What changed, release by release |

---

<a id="migration"></a>
## 🔄 Migration from the original `stack-in-card`

Your `0.2.x` YAML stays valid. These things look or behave differently:

- **Child cards lose their border and the gap between them.** Set `keep.border: true` or `keep.margin: true` to keep them.
- **The card fills the height it is given**, for example next to a taller card. See [Height](docs/configuration.md#height).
- **The card hides itself** while all its children are hidden by their `visibility` conditions.
- **A stack-in-card inside another one** loses its own frame. See [Nested stacks](docs/configuration.md#nested-stacks).

---

<a id="development"></a>
## 🧰 Development

```bash
npm install
npm run dev        # rollup watch
npm run build      # production build → dist/stack-in-card.js
npm run typecheck
npm test           # vitest (jsdom)
```

Build output is a single ES module at `dist/stack-in-card.js` (~63 KB minified).

---

[hacs-badge]: https://img.shields.io/badge/HACS-Custom-orange.svg?style=for-the-badge
[hacs-url]: https://hacs.xyz
[ha-badge]: https://img.shields.io/badge/Home%20Assistant-2025.1%2B-blue?style=for-the-badge&logo=home-assistant
[ha-url]: https://www.home-assistant.io/
[version-badge]: https://img.shields.io/github/v/release/duczz/ha-stack-in-card.svg?style=for-the-badge
[release-url]: https://github.com/duczz/ha-stack-in-card/releases
