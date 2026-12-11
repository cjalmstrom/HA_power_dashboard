# HA Power Energy Flow

A compact sankey card for Home Assistant that shows **energy (kWh)** or **power (W/kW)** flows.
Sources (grid, solar, battery) and devices are read directly from the Home Assistant **energy dashboard**,
so normally no configuration is needed.

Inspired by [davet2001/energy-sankey](https://github.com/davet2001/energy-sankey), but rewritten from scratch:

- **Narrow flow area** so the names fit. The width is configurable (`flow_width`).
- Long names are **ellipsized** (the full name shows on hover) or **wrapped** over two lines (`wrap_names`).
- **One card, two modes**: `mode: energy` (kWh) or `mode: power` (W/kW).
- Small items can be grouped into "Other", and consumption no device measures is shown as "Untracked".
- Click a label to open the sensor's more-info dialog.
- Plain JavaScript with no build step: `dist/ha-power-energy-flow.js` is the whole card.

## Installation via HACS (recommended)

1. HACS → menu in the top right (⋮) → **Custom repositories**.
2. Repository: `https://github.com/cjalmstrom/HA_power_energy_flow`, Type: **Dashboard**.
3. Search for **HA Power Energy Flow** in HACS and click **Download**.
4. Reload the browser.

When a new version is published (as a GitHub release), HACS shows an update you can install with one click.

### Manual installation

Copy `dist/ha-power-energy-flow.js` to `/config/www/` and add it as a resource
(Settings → Dashboards → ⋮ → Resources): URL `/local/ha-power-energy-flow.js`, type *JavaScript module*.

## Configuration

The card can be configured in the visual editor. YAML examples:

```yaml
type: custom:ha-power-energy-flow
mode: energy        # energy (kWh) or power (W/kW)
period: today
```

```yaml
type: custom:ha-power-energy-flow
mode: power
title: Power flow
unit: auto          # auto, W or kW
min_value: 20       # items below 20 W are grouped into "Other"
```

| Option | Default | Description |
|---|---|---|
| `mode` | `energy` | `energy` (kWh from statistics) or `power` (current power sensors) |
| `title` | Energy consumption / Power flow | Card title. Set `""` to hide |
| `icon` | — | Icon in front of the title |
| `period` | `today` | Energy mode: `today`, `yesterday`, `this_week`, `this_month`, `this_year`, `energy_dashboard` (follows the energy date picker if one is on the same view) |
| `unit` | `auto` | Power mode: `auto`, `W` or `kW` |
| `decimals` | automatic | Number of decimals |
| `hide_below` | `0` | Hide devices below this value (W in power mode, kWh in energy mode), e.g. devices in standby. Also hides "Other", "Untracked", export and battery charging when they are below it |
| `thresholds` | — | Per-entity limits that override `hide_below`, e.g. `sensor.tv_power: 15` (YAML only) |
| `exclude_entities` | — | Entities that are never shown |
| `min_value` | `0` | Devices below this value (W or kWh) are grouped into "Other" |
| `max_devices` | `0` | Max number of devices shown (0 = all). The rest go into "Other" |
| `show_untracked` | `true` | Show "Untracked" (total consumption minus measured devices) |
| `show_nested` | `false` | Also show devices that are included in another device |
| `sort` | `true` | Sort devices by size |
| `wrap_names` | `false` | Wrap long names over two lines instead of ellipsizing them |
| `flow_width` | `110` | Max width (px) of the flow area between left and right. A smaller value gives more room for names |
| `label_width` | automatic | Fixed width (px) of the right-hand labels |
| `left_label_width` | `64` | Width (px) of the left-hand labels |
| `bar_height` | automatic | Height (px) of the middle bar |
| `refresh_interval` | `60` | How often energy data is fetched (seconds) |
| `devices` | from energy dashboard | Custom list of devices, see below |
| `grid_power_entity` | from energy dashboard | Grid power sensor (positive = import, negative = export) |
| `solar_power_entity` | from energy dashboard | Solar power sensor |
| `battery_power_entity` | from energy dashboard | Battery power sensor (positive = discharging, negative = charging) |
| `invert_grid` / `invert_battery` | `false` | Flip the sign of the respective sensor |
| `color_grid`, `color_solar`, `color_export`, `color_battery_out`, `color_battery_in` | HA energy colours | Custom colours |

### Power mode: where do the sensors come from?

Since HA 2025.12 power sensors can be set in the energy dashboard, and the card uses them.
For devices without a power sensor there, the card looks for a power sensor on the **same device** as the energy sensor.
Anything it cannot find is counted as "Untracked". If the energy dashboard has no grid power sensor,
set one with `grid_power_entity`.

### Hiding devices in standby

```yaml
type: custom:ha-power-energy-flow
mode: power
hide_below: 5                 # hide everything below 5 W
thresholds:                   # per-entity limits (power or energy entity id)
  sensor.tv_power: 15
  sensor.dehumidifier_garage_power: 30
exclude_entities:
  - sensor.router_power       # never shown
```

Hidden devices still count as measured, so their consumption is **not** moved into "Untracked".
Use `min_value` instead if you want small items grouped into "Other".

With a custom `devices` list you can also set `hide_below` per device:

```yaml
devices:
  - entity: sensor.tv_power
    name: TV
    hide_below: 15
```

### Custom device list

```yaml
type: custom:ha-power-energy-flow
mode: power
grid_power_entity: sensor.grid_power
devices:
  - sensor.floor_heating_hall_power
  - entity: sensor.dehumidifier_garage_power
    name: Dehumidifier garage
```

## Releasing a new version

1. Update `CARD_VERSION` at the top of `dist/ha-power-energy-flow.js`.
2. Create a release on GitHub (Releases → *Draft a new release*) with a new tag, e.g. `v0.3.0`.
3. HACS shows the update in Home Assistant.

## License

Apache-2.0. Inspired by [energy-sankey](https://github.com/davet2001/energy-sankey) by Dave Thompson.
