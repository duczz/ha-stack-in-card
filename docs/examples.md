# Examples

[← Back to the README](../README.md)

- [Lights and sensors in one card](#lights-and-sensors-in-one-card)
- [Heating control](#heating-control)
- [Sunset card](#sunset-card)
- [Glassmorphism](#glassmorphism)

To keep the background of a `button-card`, see [Theming](theming.md#keep-the-background-of-one-specific-child).

## Lights and sensors in one card

![Six tiles in a vertical-stack and in a stack-in-card](https://raw.githubusercontent.com/duczz/ha-stack-in-card/master/assets/comparison-tiles.png)

```yaml
type: custom:stack-in-card
cards:
  - type: horizontal-stack
    cards:
      - type: tile
        entity: light.ceiling
      - type: tile
        entity: light.floor_lamp
  - type: horizontal-stack
    cards:
      - type: tile
        entity: sensor.temperature
      - type: tile
        entity: sensor.humidity
  - type: horizontal-stack
    cards:
      - type: tile
        entity: switch.fan
      - type: tile
        entity: sensor.power
```

## Heating control

![Heating control in a vertical-stack and in a stack-in-card](https://raw.githubusercontent.com/duczz/ha-stack-in-card/master/assets/comparison-heating.png)

A whole room in one card, built from several custom cards. You need
[Simple Thermostat](https://github.com/duczz/ha-simple-thermostat),
[Mushroom](https://github.com/piitaya/lovelace-mushroom),
[mini-graph-card](https://github.com/kalkih/mini-graph-card) and
[card-mod](https://github.com/thomasloven/lovelace-card-mod). Replace the
entities with your own. Room name, status, icons and colors are fixed texts here;
the Mushroom template card and chips also take templates.

<details>
<summary>Show the YAML</summary>

```yaml
type: custom:stack-in-card
cards:
  - type: grid
    square: false
    columns: 2
    cards:
      - type: custom:mushroom-legacy-template-card
        entity: climate.living_room
        primary: Living room
        secondary: Comfort
        icon: mdi:fire
        icon_color: red
        tap_action:
          action: more-info
        card_mod:
          style: |
            ha-card {
              width: 120%;
            }
      - type: vertical-stack
        cards:
          - type: custom:simple-thermostat
            card_mod:
              style: |
                ha-card {
                  --st-spacing: 0px;
                  --st-font-size-xl: 32px;
                  --st-setpoint-align: right;
                  padding-top: 4px;
                  padding-bottom: 0px !important;
                }
                ha-card .thermostat-trigger {
                  color: #9e9e9e;
                }
            entity: climate.living_room
            header:
              name: false
              icon: false
            fallback: 'Off'
            hide:
              temperature: true
              state: true
            layout:
              mode:
                names: false
                icons: false
                headings: false
              step: row
            control: false
  - type: custom:mushroom-chips-card
    card_mod:
      style: |
        ha-card {
          --chip-box-shadow: none;
          --chip-background: none;
          --chip-border-width: 0px !important;
          --chip-spacing: 0px;
          --chip-padding: 0 0.25em;
          margin-top: -10px;
          margin-bottom: -5px;
        }
    chips:
      - type: template
        entity: input_boolean.schedule
        icon: mdi:home-clock
        icon_color: blue
        content: Schedule
        tap_action:
          action: more-info
        card_mod:
          style: |
            ha-card {
              border: none;
              --chip-height: 36px;
            }
      - type: template
        entity: input_boolean.manual
        icon: mdi:robot
        icon_color: green
        content: Automatic
        tap_action:
          action: toggle
        hold_action:
          action: more-info
        card_mod:
          style: |
            ha-card {
              border: none;
              --chip-height: 36px;
            }
      - type: template
        entity: input_boolean.guests
        icon: mdi:account-group
        icon_color: grey
        content: Guests
        tap_action:
          action: toggle
        hold_action:
          action: more-info
        card_mod:
          style: |
            ha-card {
              border: none;
              --chip-height: 36px;
            }
      - type: template
        entity: input_boolean.season
        icon: mdi:radiator
        icon_color: green
        content: Heating season
        tap_action:
          action: toggle
        hold_action:
          action: more-info
        card_mod:
          style: |
            ha-card {
              border: none;
              --chip-height: 36px;
            }
  - type: custom:simple-thermostat
    card_mod:
      style: |
        ha-card {
          --st-font-size-toggle-label: 6px;
          --st-spacing: 0px;
          --st-mode-background: var(--ha-card-background);
          margin-left: 12px;
          margin-right: 12px;
        }
        ha-card .mode-item.active.heat {
          background: rgba(255, 129, 0, 0.2);
          color: #f44336;
        }
        ha-card .mode-item.active.off {
          background: rgba(138, 138, 138, 0.2);
          color: #cc0000;
        }
        ha-card .mode-item:hover {
          background: #363636;
          color: #9e9e9e;
        }
        ha-card .mode-item {
          --st-spacing: 4px;
          border-radius: 10px;
        }
        ha-card .modes {
          grid-gap: 12px;
        }
    entity: climate.living_room
    header: false
    setpoints: false
    hide:
      temperature: true
      state: true
    layout:
      mode:
        headings: false
        icons: true
        names: false
      step: row
    control:
      hvac: true
  - type: grid
    square: false
    columns: 1
    cards:
      - type: horizontal-stack
        cards:
          - type: vertical-stack
            cards:
              - type: custom:mini-graph-card
                entities:
                  - entity: sensor.living_room_outside
                    name: Outside
                    unit: °C
                    color: rgba(33, 150, 243, 0.8)
                    y_axis: secondary
                hours_to_show: 24
                points_per_hour: 3
                line_width: 3
                font_size: 50
                height: 190
                animate: true
                align_state: right
                show:
                  name: false
                  icon: false
                  state: false
                  legend: false
                card_mod:
                  style: |
                    ha-card {
                      border-radius: 10px !important;
                      padding-top: 2px !important;
                      margin-left: 5px;
                    }
                    ha-card:after {
                      content: "";
                      position: absolute;
                      width: 50%;
                      height: 100%;
                      background: linear-gradient(to right, var(--card-background-color) 20%, transparent);
                    }
              - type: custom:mushroom-entity-card
                entity: sensor.living_room_outside
                primary_info: state
                secondary_info: name
                name: Outside
                icon_color: blue
                card_mod:
                  style: |
                    ha-card {
                      width: 120px;
                      margin-top: -56px !important;
                    }
          - type: vertical-stack
            cards:
              - type: custom:mini-graph-card
                entities:
                  - entity: sensor.living_room_inside
                    name: Inside
                    unit: °C
                    color: rgba(76, 175, 80, 0.8)
                    y_axis: secondary
                hours_to_show: 24
                points_per_hour: 3
                line_width: 3
                font_size: 50
                height: 190
                animate: true
                align_state: right
                show:
                  name: false
                  icon: false
                  state: false
                  legend: false
                card_mod:
                  style: |
                    ha-card {
                      border-radius: 10px !important;
                      padding-top: 2px !important;
                    }
                    ha-card:after {
                      content: "";
                      position: absolute;
                      width: 50%;
                      height: 100%;
                      background: linear-gradient(to right, var(--card-background-color) 20%, transparent);
                    }
              - type: custom:mushroom-entity-card
                primary_info: state
                secondary_info: name
                icon_color: green
                name: Inside
                entity: sensor.living_room_inside
                card_mod:
                  style: |
                    ha-card {
                      width: 120px;
                      margin-top: -56px !important;
                    }
          - type: vertical-stack
            cards:
              - type: custom:mini-graph-card
                entities:
                  - entity: sensor.living_room_thermostat
                    name: Valve
                    unit: °C
                    color: rgba(255, 0, 0, 0.8)
                    y_axis: secondary
                hours_to_show: 24
                points_per_hour: 3
                line_width: 3
                font_size: 50
                height: 190
                animate: true
                align_state: right
                show:
                  name: false
                  icon: false
                  state: false
                  legend: false
                card_mod:
                  style: |
                    ha-card {
                      border-radius: 10px !important;
                      padding-top: 2px !important;
                    }
                    ha-card:after {
                      content: "";
                      position: absolute;
                      width: 50%;
                      height: 100%;
                      background: linear-gradient(to right, var(--card-background-color) 20%, transparent);
                    }
              - type: custom:mushroom-entity-card
                primary_info: state
                secondary_info: name
                icon_color: red
                name: Valve
                entity: sensor.living_room_thermostat
                card_mod:
                  style: |
                    ha-card {
                      width: 131px;
                      margin-top: -56px !important;
                    }
          - type: vertical-stack
            cards:
              - type: custom:mini-graph-card
                entities:
                  - entity: sensor.living_room_battery
                    name: Battery
                    unit: '%'
                    color: rgba(128, 128, 128, 0.8)
                    y_axis: secondary
                hours_to_show: 24
                points_per_hour: 3
                line_width: 3
                font_size: 50
                height: 190
                animate: true
                align_state: right
                lower_bound_secondary: 0
                upper_bound_secondary: 100
                show:
                  name: false
                  icon: false
                  state: false
                  legend: false
                card_mod:
                  style: |
                    ha-card {
                      border-radius: 10px !important;
                      padding-top: 2px !important;
                      margin-right: 5px;
                    }
                    ha-card:after {
                      content: "";
                      position: absolute;
                      width: 50%;
                      height: 100%;
                      background: linear-gradient(to right, var(--card-background-color) 20%, transparent);
                    }
              - type: custom:mushroom-entity-card
                primary_info: state
                secondary_info: name
                icon_color: grey
                name: Battery
                entity: sensor.living_room_battery
                card_mod:
                  style: |
                    ha-card {
                      width: 115px;
                      margin-top: -56px !important;
                    }
stack_in_card_styles: |-
  ha-card {
    --stack-card-gap: 2px !important;
  }
```

</details>

## Sunset card

```yaml
type: custom:stack-in-card
mode: vertical
stack_in_card_styles: |
  ha-card {
    border-radius: 20px;
    box-shadow: 0 8px 24px rgba(255, 94, 98, 0.4);
  }
cards:
  - type: entities
    entities:
      - sun.sun
    stack_in_card_styles: |
      ha-card {
        background: linear-gradient(135deg, #ff9966 0%, #ff5e62 100%) !important;
        color: white !important;
      }
```

## Glassmorphism

```yaml
type: custom:stack-in-card
stack_in_card_styles: |
  ha-card {
    background: rgba(255, 255, 255, 0.08) !important;
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border: 1px solid rgba(255, 255, 255, 0.15) !important;
    border-radius: 16px;
  }
cards:
  - type: entities
    entities:
      - sun.sun
```
