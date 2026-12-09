# Power Sankey Card

Ett kompakt sankey-kort för Home Assistant som visar **energi (kWh)** eller **effekt (W/kW)**.
Kortet läser källor (elnät, sol, batteri) och enheter direkt från Home Assistants **energipanel**,
så normalt behövs ingen konfiguration.

Kortet är inspirerat av [davet2001/energy-sankey](https://github.com/davet2001/energy-sankey) men är omskrivet från grunden:

- **Smalare flödesyta** så att namnen får plats. Bredden går att ställa in (`flow_width`).
- Långa namn **kortas med "…"** (fullständigt namn visas när du håller musen över) eller **radbryts** (`wrap_names`).
- **Ett kort, två lägen**: `mode: energy` (kWh) eller `mode: power` (W/kW).
- Små poster kan slås ihop till "Övrigt", och ej mätt förbrukning visas som "Ej mätt".
- Klicka på en etikett för att öppna sensorn.
- Ren JavaScript utan byggsteg: filen `dist/power-sankey-card.js` är hela kortet.

## Installation via HACS (rekommenderas)

1. HACS → menyn uppe till höger (⋮) → **Anpassade arkiv** (Custom repositories).
2. Arkiv: `https://github.com/cjalmstrom/HA_power_dashboard`, Typ: **Dashboard**.
3. Sök efter **Power Sankey Card** i HACS och klicka **Ladda ner**.
4. Ladda om webbläsaren.

När en ny version publiceras (som en GitHub-release) visar HACS en uppdatering som du installerar med ett klick.

### Manuell installation

Kopiera `dist/power-sankey-card.js` till `/config/www/` och lägg till den som resurs
(Inställningar → Kontrollpaneler → ⋮ → Resurser): URL `/local/power-sankey-card.js`, typ *JavaScript-modul*.

## Konfiguration

Kortet kan ställas in i den visuella redigeraren. Exempel i YAML:

```yaml
type: custom:power-sankey-card
mode: energy        # energy (kWh) eller power (W/kW)
period: today
```

```yaml
type: custom:power-sankey-card
mode: power
title: Effektflöde
unit: auto          # auto, W eller kW
min_value: 20       # poster under 20 W hamnar i "Övrigt"
```

| Inställning | Standard | Beskrivning |
|---|---|---|
| `mode` | `energy` | `energy` (kWh från statistik) eller `power` (aktuella effektsensorer) |
| `title` | Energiförbrukning / Effektflöde | Rubrik. Sätt `""` för att dölja |
| `icon` | — | Ikon framför rubriken |
| `period` | `today` | Energiläge: `today`, `yesterday`, `this_week`, `this_month`, `this_year`, `energy_dashboard` (följer energipanelens datumväljare om den finns på samma vy) |
| `unit` | `auto` | Effektläge: `auto`, `W` eller `kW` |
| `decimals` | automatiskt | Antal decimaler |
| `min_value` | `0` | Enheter under detta värde (W eller kWh) slås ihop till "Övrigt" |
| `max_devices` | `0` | Max antal enheter som visas (0 = alla). Resten blir "Övrigt" |
| `show_untracked` | `true` | Visa "Ej mätt" (total förbrukning minus mätta enheter) |
| `show_nested` | `false` | Visa även enheter som ingår i en annan enhet |
| `sort` | `true` | Sortera enheter efter storlek |
| `wrap_names` | `false` | Radbryt långa namn på två rader i stället för att korta dem |
| `flow_width` | `110` | Max bredd (px) på flödesytan mellan vänster och höger. Mindre värde ger mer plats åt namnen |
| `label_width` | automatiskt | Fast bredd (px) för högra etiketterna |
| `left_label_width` | `64` | Bredd (px) för vänstra etiketterna |
| `bar_height` | automatiskt | Höjd (px) på mittstapeln |
| `refresh_interval` | `60` | Hur ofta energidata hämtas (sekunder) |
| `devices` | från energipanelen | Egen lista med enheter, se nedan |
| `grid_power_entity` | från energipanelen | Effektsensor för elnätet (positiv = köp, negativ = export) |
| `solar_power_entity` | från energipanelen | Effektsensor för solceller |
| `battery_power_entity` | från energipanelen | Effektsensor för batteri (positiv = urladdning, negativ = laddning) |
| `invert_grid` / `invert_battery` | `false` | Vänd tecknet på respektive sensor |
| `color_grid`, `color_solar`, `color_export`, `color_battery_out`, `color_battery_in` | HA:s energifärger | Egna färger |

### Effektläge: varifrån kommer sensorerna?

Från och med HA 2025.12 kan man ange effektsensorer i energipanelen, och kortet använder dem.
För enheter utan effektsensor där letar kortet efter en effektsensor på **samma enhet (device)** som energisensorn.
Det som inte går att hitta räknas in i "Ej mätt". Saknas en effektsensor för elnätet i energipanelen,
ange den med `grid_power_entity`.

### Egen lista med enheter

```yaml
type: custom:power-sankey-card
mode: power
grid_power_entity: sensor.grid_power
devices:
  - sensor.golvvarme_entre_power
  - entity: sensor.avfuktare_garage_power
    name: Avfuktare garage
```

## Ny version

1. Ändra `CARD_VERSION` överst i `dist/power-sankey-card.js`.
2. Skapa en release på GitHub (Releases → *Draft a new release*) med en ny tagg, t.ex. `v0.2.0`.
3. HACS visar uppdateringen i Home Assistant.

## Licens

Apache-2.0. Inspirerat av [energy-sankey](https://github.com/davet2001/energy-sankey) av Dave Thompson.
