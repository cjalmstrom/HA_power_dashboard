/**
 * Power Sankey Card for Home Assistant
 *
 * A compact sankey card showing energy (kWh) or power (W/kW) flows, based on
 * the configuration of the Home Assistant energy dashboard.
 *
 * Inspired by https://github.com/davet2001/energy-sankey (Apache-2.0).
 * No build step, no external dependencies.
 */

const CARD_VERSION = "0.1.0";
const CARD_TAG = "power-sankey-card";

console.info(
  `%c POWER-SANKEY-CARD %c v${CARD_VERSION} `,
  "color:#fff;background:#488fc2;font-weight:700",
  "color:#488fc2;background:#fff;font-weight:700"
);

// ---------------------------------------------------------------------------
// Translations
// ---------------------------------------------------------------------------

const STRINGS = {
  en: {
    grid: "Grid",
    solar: "Solar",
    battery: "Battery",
    export: "Export to grid",
    battery_charge: "Battery charging",
    untracked: "Untracked",
    other: "Other",
    total: "Total",
    loading: "Loading…",
    no_data: "No data for the selected period",
    no_energy_prefs: "The energy dashboard is not configured in Home Assistant.",
    error: "Error",
    title_energy: "Energy consumption",
    title_power: "Power flow",
    // editor
    f_title: "Title",
    f_icon: "Icon",
    f_mode: "Mode",
    f_mode_energy: "Energy (kWh)",
    f_mode_power: "Power (W / kW)",
    f_period: "Period (energy mode)",
    f_period_today: "Today",
    f_period_yesterday: "Yesterday",
    f_period_this_week: "This week",
    f_period_this_month: "This month",
    f_period_this_year: "This year",
    f_period_energy_dashboard: "Follow energy date picker",
    f_unit: "Power unit",
    f_unit_auto: "Automatic",
    f_decimals: "Decimals (empty = automatic)",
    f_min_value: "Group items smaller than (W or kWh) into 'Other'",
    f_max_devices: "Max number of devices (0 = all)",
    f_show_untracked: "Show untracked consumption",
    f_show_nested: "Show sub-devices (included in another device)",
    f_wrap_names: "Wrap long names over two lines",
    f_flow_width: "Width of the flow area (px)",
    f_label_width: "Fixed width of the right labels (px, empty = automatic)",
    f_left_label_width: "Width of the left labels (px)",
    f_refresh_interval: "Refresh interval in energy mode (s)",
    f_grid_power_entity: "Grid power sensor (override)",
    f_solar_power_entity: "Solar power sensor (override)",
    f_battery_power_entity: "Battery power sensor (override)",
    f_invert_grid: "Invert grid power sensor",
    f_invert_battery: "Invert battery power sensor",
    f_devices: "Devices (override, empty = from energy dashboard)",
    f_sort: "Sort devices by size",
    f_layout: "Layout",
    f_power_sources: "Power sensors (power mode)",
  },
  sv: {
    grid: "Elnät",
    solar: "Sol",
    battery: "Batteri",
    export: "Export till nät",
    battery_charge: "Batteriladdning",
    untracked: "Ej mätt",
    other: "Övrigt",
    total: "Totalt",
    loading: "Laddar…",
    no_data: "Ingen data för vald period",
    no_energy_prefs: "Energipanelen är inte konfigurerad i Home Assistant.",
    error: "Fel",
    title_energy: "Energiförbrukning",
    title_power: "Effektflöde",
    f_title: "Titel",
    f_icon: "Ikon",
    f_mode: "Läge",
    f_mode_energy: "Energi (kWh)",
    f_mode_power: "Effekt (W / kW)",
    f_period: "Period (energiläge)",
    f_period_today: "Idag",
    f_period_yesterday: "Igår",
    f_period_this_week: "Denna vecka",
    f_period_this_month: "Denna månad",
    f_period_this_year: "Detta år",
    f_period_energy_dashboard: "Följ energipanelens datumväljare",
    f_unit: "Effektenhet",
    f_unit_auto: "Automatisk",
    f_decimals: "Decimaler (tomt = automatiskt)",
    f_min_value: "Slå ihop poster mindre än (W eller kWh) till 'Övrigt'",
    f_max_devices: "Max antal enheter (0 = alla)",
    f_show_untracked: "Visa ej mätt förbrukning",
    f_show_nested: "Visa underenheter (ingår i annan enhet)",
    f_wrap_names: "Radbryt långa namn på två rader",
    f_flow_width: "Bredd på flödesytan (px)",
    f_label_width: "Fast bredd på högra etiketter (px, tomt = automatiskt)",
    f_left_label_width: "Bredd på vänstra etiketter (px)",
    f_refresh_interval: "Uppdateringsintervall i energiläge (s)",
    f_grid_power_entity: "Effektsensor elnät (åsidosätt)",
    f_solar_power_entity: "Effektsensor sol (åsidosätt)",
    f_battery_power_entity: "Effektsensor batteri (åsidosätt)",
    f_invert_grid: "Invertera elnätets effektsensor",
    f_invert_battery: "Invertera batteriets effektsensor",
    f_devices: "Enheter (åsidosätt, tomt = från energipanelen)",
    f_sort: "Sortera enheter efter storlek",
    f_layout: "Layout",
    f_power_sources: "Effektsensorer (effektläge)",
  },
};

function lang(hass) {
  const l = (hass && (hass.locale?.language || hass.language)) || "en";
  return l.toLowerCase().startsWith("sv") ? "sv" : "en";
}
function t(hass, key) {
  return STRINGS[lang(hass)][key] ?? STRINGS.en[key] ?? key;
}

// ---------------------------------------------------------------------------
// Defaults & helpers
// ---------------------------------------------------------------------------

const DEFAULTS = {
  mode: "energy",
  period: "today",
  unit: "auto",
  min_value: 0,
  max_devices: 0,
  show_untracked: true,
  show_nested: false,
  wrap_names: false,
  sort: true,
  flow_width: 110,
  left_label_width: 64,
  refresh_interval: 60,
  invert_grid: false,
  invert_battery: false,
};

const COLORS = {
  grid: ["--energy-grid-consumption-color", "#488fc2"],
  export: ["--energy-grid-return-color", "#8353d1"],
  solar: ["--energy-solar-color", "#ff9800"],
  battery_out: ["--energy-battery-out-color", "#4db6ac"],
  battery_in: ["--energy-battery-in-color", "#f06292"],
  unknown: ["--disabled-text-color", "#9e9e9e"],
};

const ICONS = {
  grid: "mdi:transmission-tower",
  solar: "mdi:solar-power",
  battery: "mdi:battery-high",
  unknown: "mdi:flash",
};

function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function parseColor(str) {
  str = (str || "").trim();
  let m = str.match(/^#([0-9a-f]{3})$/i);
  if (m) {
    const h = m[1];
    return [0, 1, 2].map((i) => parseInt(h[i] + h[i], 16));
  }
  m = str.match(/^#([0-9a-f]{6})/i);
  if (m) {
    const h = m[1];
    return [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16));
  }
  m = str.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
  if (m) return [+m[1], +m[2], +m[3]];
  return null;
}

function rgbToCss(rgb) {
  return `rgb(${rgb.map((v) => Math.round(v)).join(",")})`;
}

/** Convert a power state to W. */
function powerInWatts(stateObj, invert = false) {
  if (!stateObj) return null;
  let v = parseFloat(stateObj.state);
  if (!isFinite(v)) return null;
  const uom = (stateObj.attributes?.unit_of_measurement || "W").trim();
  if (uom === "kW") v *= 1000;
  else if (uom === "MW") v *= 1e6;
  else if (uom === "mW") v /= 1000;
  return invert ? -v : v;
}

function startOfDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function periodRange(period) {
  const now = new Date();
  const today = startOfDay(now);
  switch (period) {
    case "yesterday": {
      const s = new Date(today);
      s.setDate(s.getDate() - 1);
      return { start: s, end: today };
    }
    case "this_week": {
      const s = new Date(today);
      const dow = (s.getDay() + 6) % 7; // monday = 0
      s.setDate(s.getDate() - dow);
      return { start: s, end: null };
    }
    case "this_month":
      return { start: new Date(today.getFullYear(), today.getMonth(), 1), end: null };
    case "this_year":
      return { start: new Date(today.getFullYear(), 0, 1), end: null };
    case "today":
    default:
      return { start: today, end: null };
  }
}

// ---------------------------------------------------------------------------
// Card
// ---------------------------------------------------------------------------

class PowerSankeyCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = null;
    this._hass = null;
    this._prefs = null;
    this._prefsPromise = null;
    this._energyValues = null; // { stat_id: kWh }
    this._error = null;
    this._width = 0;
    this._lastSignature = null;
    this._timer = null;
    this._dashUnsub = null;
    this._dashRange = null;
    this._fetchSeq = 0;
  }

  // ---- Lovelace API -------------------------------------------------------

  static getStubConfig() {
    return { mode: "energy", period: "today" };
  }

  static getConfigForm() {
    const hass = document.querySelector("home-assistant")?.hass;
    const L = (k) => t(hass, k);
    return {
      schema: [
        {
          type: "grid",
          name: "",
          schema: [
            { name: "title", selector: { text: {} } },
            { name: "icon", selector: { icon: {} } },
          ],
        },
        {
          name: "mode",
          required: true,
          selector: {
            select: {
              mode: "dropdown",
              options: [
                { value: "energy", label: L("f_mode_energy") },
                { value: "power", label: L("f_mode_power") },
              ],
            },
          },
        },
        {
          name: "period",
          selector: {
            select: {
              mode: "dropdown",
              options: [
                "today",
                "yesterday",
                "this_week",
                "this_month",
                "this_year",
                "energy_dashboard",
              ].map((v) => ({ value: v, label: L("f_period_" + v) })),
            },
          },
        },
        {
          name: "unit",
          selector: {
            select: {
              mode: "dropdown",
              options: [
                { value: "auto", label: L("f_unit_auto") },
                { value: "W", label: "W" },
                { value: "kW", label: "kW" },
              ],
            },
          },
        },
        {
          type: "grid",
          name: "",
          schema: [
            { name: "decimals", selector: { number: { min: 0, max: 3, mode: "box" } } },
            { name: "min_value", selector: { number: { min: 0, step: "any", mode: "box" } } },
            { name: "max_devices", selector: { number: { min: 0, max: 50, mode: "box" } } },
            {
              name: "refresh_interval",
              selector: { number: { min: 10, max: 3600, mode: "box", unit_of_measurement: "s" } },
            },
          ],
        },
        {
          type: "expandable",
          name: "",
          title: L("f_layout"),
          schema: [
            {
              name: "flow_width",
              selector: { number: { min: 40, max: 400, mode: "slider", unit_of_measurement: "px" } },
            },
            {
              name: "left_label_width",
              selector: { number: { min: 30, max: 200, mode: "box", unit_of_measurement: "px" } },
            },
            {
              name: "label_width",
              selector: { number: { min: 40, max: 600, mode: "box", unit_of_measurement: "px" } },
            },
            {
              type: "grid",
              name: "",
              schema: [
                { name: "show_untracked", selector: { boolean: {} } },
                { name: "show_nested", selector: { boolean: {} } },
                { name: "wrap_names", selector: { boolean: {} } },
                { name: "sort", selector: { boolean: {} } },
              ],
            },
          ],
        },
        {
          type: "expandable",
          name: "",
          title: L("f_power_sources"),
          schema: [
            { name: "devices", selector: { entity: { multiple: true } } },
            { name: "grid_power_entity", selector: { entity: { domain: "sensor" } } },
            { name: "solar_power_entity", selector: { entity: { domain: "sensor" } } },
            { name: "battery_power_entity", selector: { entity: { domain: "sensor" } } },
            {
              type: "grid",
              name: "",
              schema: [
                { name: "invert_grid", selector: { boolean: {} } },
                { name: "invert_battery", selector: { boolean: {} } },
              ],
            },
          ],
        },
      ],
      computeLabel: (schema) => L("f_" + schema.name),
    };
  }

  setConfig(config) {
    if (!config) throw new Error("Invalid configuration");
    if (config.mode && !["energy", "power"].includes(config.mode)) {
      throw new Error("mode must be 'energy' or 'power'");
    }
    const old = this._config;
    this._config = { ...DEFAULTS, ...config };
    if (
      old &&
      (old.mode !== this._config.mode ||
        old.period !== this._config.period ||
        JSON.stringify(old.devices) !== JSON.stringify(this._config.devices))
    ) {
      this._energyValues = null;
      this._teardownDashboardSub();
    }
    this._lastSignature = null;
    this._buildSkeleton();
    if (this.isConnected && this._hass) this._start();
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (!this._config) return;
    if (first) this._start();
    this._scheduleRender();
  }

  get hass() {
    return this._hass;
  }

  getCardSize() {
    return 5;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 4, rows: "auto" };
  }

  connectedCallback() {
    if (this._config && this._hass) this._start();
    if (this._content && !this._ro) this._observe();
  }

  disconnectedCallback() {
    if (this._timer) clearInterval(this._timer);
    this._timer = null;
    this._teardownDashboardSub();
    if (this._ro) {
      this._ro.disconnect();
      this._ro = null;
    }
  }

  // ---- Setup --------------------------------------------------------------

  _buildSkeleton() {
    const root = this.shadowRoot;
    root.innerHTML = `
      <style>${STYLE}</style>
      <ha-card>
        <div class="header">
          <ha-icon class="hicon"></ha-icon>
          <span class="title"></span>
          <span class="line"></span>
          <span class="total"></span>
        </div>
        <div class="content">
          <div class="chart"></div>
        </div>
      </ha-card>`;
    this._content = root.querySelector(".content");
    this._chart = root.querySelector(".chart");
    this._chart.addEventListener("click", (ev) => {
      const el = ev.target.closest("[data-entity]");
      if (!el) return;
      const e = new Event("hass-more-info", { bubbles: true, composed: true });
      e.detail = { entityId: el.dataset.entity };
      this.dispatchEvent(e);
    });
    if (this._ro) this._ro.disconnect();
    this._ro = null;
    this._observe();
  }

  _observe() {
    if (!window.ResizeObserver) return;
    this._ro = new ResizeObserver((entries) => {
      const w = Math.floor(entries[0].contentRect.width);
      if (w && w !== this._width) {
        this._width = w;
        this._lastSignature = null;
        this._scheduleRender();
      }
    });
    this._ro.observe(this._content);
  }

  async _start() {
    if (!this._hass || !this._config) return;
    try {
      await this._loadPrefs();
    } catch (e) {
      this._error = e;
      this._scheduleRender();
      return;
    }
    if (this._config.mode === "energy") {
      if (this._config.period === "energy_dashboard") this._setupDashboardSub();
      if (!this._energyValues) this._fetchEnergy();
      if (!this._timer) {
        const s = Math.max(10, Number(this._config.refresh_interval) || 60);
        this._timer = setInterval(() => this._fetchEnergy(), s * 1000);
      }
    }
    this._scheduleRender();
  }

  _loadPrefs() {
    if (this._prefs) return Promise.resolve(this._prefs);
    if (!this._prefsPromise) {
      this._prefsPromise = this._hass
        .callWS({ type: "energy/get_prefs" })
        .then((p) => {
          this._prefs = p;
          this._error = null;
          return p;
        })
        .catch((err) => {
          this._prefsPromise = null;
          // Not configured: we can still work with overrides
          this._prefs = { energy_sources: [], device_consumption: [] };
          if (!this._hasOverrides()) {
            throw new Error(t(this._hass, "no_energy_prefs"));
          }
          return this._prefs;
        });
    }
    return this._prefsPromise;
  }

  _hasOverrides() {
    const c = this._config;
    return !!(
      (c.devices && c.devices.length) ||
      c.grid_power_entity ||
      c.solar_power_entity ||
      c.battery_power_entity
    );
  }

  _setupDashboardSub() {
    if (this._dashUnsub) return;
    const coll = this._hass?.connection?._energy;
    if (!coll || typeof coll.subscribe !== "function") return;
    try {
      this._dashUnsub = coll.subscribe((data) => {
        if (!data || !data.start) return;
        const s = new Date(data.start);
        const e = data.end ? new Date(data.end) : null;
        const prev = this._dashRange;
        if (prev && +prev.start === +s && +(prev.end || 0) === +(e || 0)) return;
        this._dashRange = { start: s, end: e };
        this._fetchEnergy();
      });
    } catch (e) {
      this._dashUnsub = null;
    }
  }

  _teardownDashboardSub() {
    if (this._dashUnsub) {
      try {
        this._dashUnsub();
      } catch (e) {
        /* ignore */
      }
    }
    this._dashUnsub = null;
    this._dashRange = null;
  }

  // ---- Source/device discovery -------------------------------------------

  /** Returns a normalized description of everything we want to show. */
  _discover() {
    const prefs = this._prefs || { energy_sources: [], device_consumption: [] };
    const c = this._config;
    const out = {
      grid: [], // {from, to, power}
      solar: [], // {energy, power}
      battery: [], // {from, to, power}
      devices: [], // {energy, power, name, nested}
    };
    for (const src of prefs.energy_sources || []) {
      if (src.type === "grid") {
        // New flat format (HA 2025.11+)
        if ("stat_energy_from" in src || "stat_energy_to" in src || "stat_rate" in src) {
          out.grid.push({
            from: src.stat_energy_from || null,
            to: src.stat_energy_to || null,
            power: src.stat_rate || null,
          });
        }
        // Legacy format
        for (const f of src.flow_from || []) out.grid.push({ from: f.stat_energy_from, to: null, power: null });
        for (const f of src.flow_to || []) out.grid.push({ from: null, to: f.stat_energy_to, power: null });
      } else if (src.type === "solar") {
        out.solar.push({ energy: src.stat_energy_from, power: src.stat_rate || null });
      } else if (src.type === "battery") {
        out.battery.push({ from: src.stat_energy_from, to: src.stat_energy_to, power: src.stat_rate || null });
      }
    }

    if (c.devices && c.devices.length) {
      for (const d of c.devices) {
        const ent = typeof d === "string" ? d : d.entity;
        if (!ent) continue;
        const name = typeof d === "object" && d.name ? d.name : null;
        const isPower = this._isPowerEntity(ent);
        out.devices.push({
          energy: isPower ? null : ent,
          power: isPower ? ent : (typeof d === "object" && d.power_entity) || null,
          name,
          nested: false,
        });
      }
    } else {
      for (const d of prefs.device_consumption || []) {
        out.devices.push({
          energy: d.stat_consumption,
          power: d.stat_rate || null,
          name: d.name || null,
          nested: !!d.included_in_stat,
        });
      }
    }

    // Overrides for power sensors
    if (c.grid_power_entity) {
      if (!out.grid.length) out.grid.push({ from: null, to: null, power: null });
      out.grid.forEach((g, i) => (g.power = i === 0 ? c.grid_power_entity : null));
    }
    if (c.solar_power_entity) {
      if (!out.solar.length) out.solar.push({ energy: null, power: null });
      out.solar.forEach((s, i) => (s.power = i === 0 ? c.solar_power_entity : null));
    }
    if (c.battery_power_entity) {
      if (!out.battery.length) out.battery.push({ from: null, to: null, power: null });
      out.battery.forEach((b, i) => (b.power = i === 0 ? c.battery_power_entity : null));
    }
    return out;
  }

  _isPowerEntity(entityId) {
    const st = this._hass?.states?.[entityId];
    if (!st) return false;
    const dc = st.attributes?.device_class;
    const uom = st.attributes?.unit_of_measurement;
    return dc === "power" || ["W", "kW", "MW"].includes(uom);
  }

  /** Find a power sensor on the same device as the given energy sensor. */
  _findPowerForEnergy(energyId) {
    if (!energyId) return null;
    const hass = this._hass;
    this._powerCache = this._powerCache || {};
    if (energyId in this._powerCache) return this._powerCache[energyId];
    let found = null;
    const ent = hass.entities?.[energyId];
    if (ent && ent.device_id) {
      for (const [id, e] of Object.entries(hass.entities)) {
        if (e.device_id !== ent.device_id || id === energyId) continue;
        const st = hass.states[id];
        if (st && st.attributes?.device_class === "power") {
          found = id;
          break;
        }
      }
    }
    this._powerCache[energyId] = found;
    return found;
  }

  _nameFor(entityId, fallback) {
    const st = entityId && this._hass?.states?.[entityId];
    return (st && st.attributes?.friendly_name) || fallback || entityId || "?";
  }

  // ---- Energy statistics --------------------------------------------------

  _energyStatIds(disc) {
    const ids = new Set();
    disc.grid.forEach((g) => {
      if (g.from) ids.add(g.from);
      if (g.to) ids.add(g.to);
    });
    disc.solar.forEach((s) => s.energy && ids.add(s.energy));
    disc.battery.forEach((b) => {
      if (b.from) ids.add(b.from);
      if (b.to) ids.add(b.to);
    });
    disc.devices.forEach((d) => d.energy && ids.add(d.energy));
    return [...ids];
  }

  async _fetchEnergy() {
    if (!this._hass || !this._prefs || this._config.mode !== "energy") return;
    const seq = ++this._fetchSeq;
    const disc = this._discover();
    const ids = this._energyStatIds(disc);
    if (!ids.length) {
      this._energyValues = {};
      this._scheduleRender();
      return;
    }
    let range;
    if (this._config.period === "energy_dashboard" && this._dashRange) range = this._dashRange;
    else range = periodRange(this._config.period === "energy_dashboard" ? "today" : this._config.period);

    const now = new Date();
    const end = range.end && range.end < now ? range.end : now;
    const days = (end - range.start) / 86400000;
    const period = days > 35 ? "month" : days > 2 ? "day" : "hour";

    try {
      const base = {
        type: "recorder/statistics_during_period",
        statistic_ids: ids,
        types: ["change"],
        units: { energy: "kWh" },
      };
      const longTerm = await this._hass.callWS({
        ...base,
        start_time: range.start.toISOString(),
        end_time: end.toISOString(),
        period,
      });
      const values = {};
      const add = (res) => {
        for (const [id, rows] of Object.entries(res || {})) {
          for (const r of rows) {
            if (typeof r.change === "number") values[id] = (values[id] || 0) + r.change;
          }
        }
      };
      add(longTerm);

      // Long term statistics only cover completed hours. Add the 5-minute
      // statistics for the current, not yet completed hour.
      if (end >= now) {
        const hourStart = new Date(now);
        hourStart.setMinutes(0, 0, 0);
        if (hourStart > range.start) {
          try {
            const short = await this._hass.callWS({
              ...base,
              start_time: hourStart.toISOString(),
              end_time: now.toISOString(),
              period: "5minute",
            });
            add(short);
          } catch (e) {
            /* short term statistics are optional */
          }
        }
      }
      if (seq !== this._fetchSeq) return;
      this._energyValues = values;
      this._error = null;
    } catch (e) {
      if (seq !== this._fetchSeq) return;
      this._error = e;
    }
    this._lastSignature = null;
    this._scheduleRender();
  }

  // ---- Model --------------------------------------------------------------

  /**
   * Build the model:
   *  sources: [{key, label, value, color, icon, entity}]
   *  outputs: [{key, label, value, color, entity}]
   */
  _buildModel() {
    const hass = this._hass;
    const c = this._config;
    const disc = this._discover();
    const isPower = c.mode === "power";
    const sources = [];
    const outputs = [];

    let gridIn = 0,
      gridOut = 0,
      solar = 0,
      batOut = 0,
      batIn = 0;
    let gridEnt = null,
      solarEnt = null,
      batEnt = null,
      exportEnt = null;
    let haveSources = false;

    if (isPower) {
      for (const g of disc.grid) {
        const v = powerInWatts(hass.states[g.power], c.invert_grid);
        if (v === null) continue;
        haveSources = true;
        if (v >= 0) gridIn += v;
        else gridOut += -v;
        gridEnt = gridEnt || g.power;
        exportEnt = exportEnt || g.power;
      }
      for (const s of disc.solar) {
        const v = powerInWatts(hass.states[s.power || this._findPowerForEnergy(s.energy)]);
        if (v === null) continue;
        haveSources = true;
        solar += Math.max(0, v);
        solarEnt = solarEnt || s.power;
      }
      for (const b of disc.battery) {
        const v = powerInWatts(hass.states[b.power], c.invert_battery);
        if (v === null) continue;
        haveSources = true;
        if (v >= 0) batOut += v;
        else batIn += -v;
        batEnt = batEnt || b.power;
      }
    } else {
      const ev = this._energyValues || {};
      const val = (id) => (id && ev[id] ? Math.max(0, ev[id]) : 0);
      for (const g of disc.grid) {
        if (g.from) {
          gridIn += val(g.from);
          gridEnt = gridEnt || g.from;
          haveSources = true;
        }
        if (g.to) {
          gridOut += val(g.to);
          exportEnt = exportEnt || g.to;
          haveSources = true;
        }
      }
      for (const s of disc.solar) {
        if (!s.energy) continue;
        solar += val(s.energy);
        solarEnt = solarEnt || s.energy;
        haveSources = true;
      }
      for (const b of disc.battery) {
        batOut += val(b.from);
        batIn += val(b.to);
        batEnt = batEnt || b.from;
        haveSources = true;
      }
    }

    // Devices
    let devices = [];
    for (const d of disc.devices) {
      if (d.nested && !c.show_nested) continue;
      let v;
      let ent;
      if (isPower) {
        ent = d.power || this._findPowerForEnergy(d.energy);
        v = powerInWatts(hass.states[ent]);
      } else {
        ent = d.energy;
        v = this._energyValues ? this._energyValues[ent] ?? 0 : null;
      }
      if (v === null || v === undefined) continue;
      devices.push({
        key: "dev:" + (ent || d.name),
        label: d.name || this._nameFor(d.energy || ent),
        value: Math.max(0, v),
        entity: ent,
        nested: d.nested,
      });
    }

    const trackedSum = devices.filter((d) => !d.nested).reduce((a, d) => a + d.value, 0);
    let consumption = gridIn + solar + batOut - gridOut - batIn;
    if (!haveSources) consumption = trackedSum;
    if (consumption < 0) consumption = 0;

    if (c.sort) devices.sort((a, b) => b.value - a.value);

    // Group small / excess devices into "other"
    const minV = Number(c.min_value) || 0;
    const maxN = Number(c.max_devices) || 0;
    let other = 0;
    const kept = [];
    for (const d of devices) {
      if (d.value <= 0) continue;
      if (d.value < minV || (maxN && kept.length >= maxN)) {
        if (!d.nested) other += d.value;
      } else kept.push(d);
    }
    devices = kept;

    // Sources
    const col = (k) => this._color(k);
    if (gridIn > 0 || (haveSources && disc.grid.length && solar <= 0 && batOut <= 0))
      sources.push({ key: "grid", label: t(hass, "grid"), value: gridIn, color: col("grid"), icon: ICONS.grid, entity: gridEnt });
    if (solar > 0)
      sources.push({ key: "solar", label: t(hass, "solar"), value: solar, color: col("solar"), icon: ICONS.solar, entity: solarEnt });
    if (batOut > 0)
      sources.push({ key: "battery", label: t(hass, "battery"), value: batOut, color: col("battery_out"), icon: ICONS.battery, entity: batEnt });
    if (!haveSources && trackedSum > 0)
      sources.push({ key: "unknown", label: t(hass, "total"), value: trackedSum, color: col("unknown"), icon: ICONS.unknown, entity: null });

    // Mix color of consumption
    const srcTotal = sources.reduce((a, s) => a + s.value, 0);
    let mix = col("grid");
    if (srcTotal > 0) {
      const acc = [0, 0, 0];
      for (const s of sources) {
        const rgb = parseColor(s.color) || [128, 128, 128];
        for (let i = 0; i < 3; i++) acc[i] += (rgb[i] * s.value) / srcTotal;
      }
      mix = rgbToCss(acc);
    }

    for (const d of devices) outputs.push({ ...d, color: mix });
    if (other > 0) outputs.push({ key: "other", label: t(hass, "other"), value: other, color: mix, entity: null });
    const untracked = Math.max(0, consumption - trackedSum);
    if (c.show_untracked && untracked > 0 && haveSources)
      outputs.push({ key: "untracked", label: t(hass, "untracked"), value: untracked, color: mix, entity: null, dim: true });
    if (batIn > 0)
      outputs.push({ key: "battery_in", label: t(hass, "battery_charge"), value: batIn, color: col("battery_in"), entity: batEnt });
    if (gridOut > 0)
      outputs.push({ key: "export", label: t(hass, "export"), value: gridOut, color: col("export"), entity: exportEnt });

    return { sources, outputs, consumption, mix };
  }

  _color(key) {
    const [v, fb] = COLORS[key] || COLORS.unknown;
    const css = this._config[`color_${key}`];
    if (css) return css;
    const val = getComputedStyle(this).getPropertyValue(v).trim();
    return parseColor(val) ? val : fb;
  }

  // ---- Formatting ---------------------------------------------------------

  _fmt(value) {
    const c = this._config;
    const loc = this._hass?.locale?.language || this._hass?.language || "en";
    const nf = (v, d) =>
      new Intl.NumberFormat(loc, { minimumFractionDigits: d, maximumFractionDigits: d }).format(v);
    const dec = c.decimals === undefined || c.decimals === null || c.decimals === "" ? null : Number(c.decimals);
    if (c.mode === "power") {
      const useKw = c.unit === "kW" || (c.unit !== "W" && Math.abs(value) >= 1000);
      if (useKw) return `${nf(value / 1000, dec ?? 2)} kW`;
      return `${nf(value, dec ?? 0)} W`;
    }
    if (Math.abs(value) >= 10000 && dec === null) return `${nf(value / 1000, 2)} MWh`;
    return `${nf(value, dec ?? (Math.abs(value) < 10 ? 2 : 1))} kWh`;
  }

  // ---- Rendering ----------------------------------------------------------

  _scheduleRender() {
    if (this._raf) return;
    this._raf = requestAnimationFrame(() => {
      this._raf = null;
      this._render();
    });
  }

  _render() {
    if (!this._config || !this._chart) return;
    const hass = this._hass;
    const c = this._config;
    const root = this.shadowRoot;

    const title = c.title ?? t(hass, c.mode === "power" ? "title_power" : "title_energy");
    const icon = c.icon ?? (c.mode === "power" ? "mdi:transmission-tower" : "mdi:lightning-bolt");
    root.querySelector(".title").textContent = title;
    const hi = root.querySelector(".hicon");
    if (icon) {
      hi.setAttribute("icon", icon);
      hi.style.display = "";
    } else hi.style.display = "none";
    root.querySelector(".header").style.display = title || icon ? "" : "none";

    if (!hass) return;
    if (this._error) {
      this._setChart(
        `msg:${this._error.message || this._error}`,
        `<div class="msg">${escapeHtml(t(hass, "error"))}: ${escapeHtml(this._error.message || this._error)}</div>`
      );
      return;
    }
    if (!this._prefs || (c.mode === "energy" && !this._energyValues)) {
      this._setChart("loading", `<div class="msg">${escapeHtml(t(hass, "loading"))}</div>`);
      return;
    }

    const model = this._buildModel();
    root.querySelector(".total").textContent = model.consumption > 0 ? this._fmt(model.consumption) : "";

    const width = this._width || this._content.clientWidth || 360;
    const sig = JSON.stringify([width, model, this._config]);
    if (sig === this._lastSignature) return;

    if (!model.outputs.length && !model.sources.length) {
      this._setChart("nodata", `<div class="msg">${escapeHtml(t(hass, "no_data"))}</div>`);
      this._lastSignature = sig;
      return;
    }
    this._lastSignature = sig;
    this._chart.innerHTML = this._renderSankey(model, width);
    this._chart.style.height = "";
  }

  _setChart(sig, html) {
    if (this._lastSignature === sig) return;
    this._lastSignature = sig;
    this._chart.innerHTML = html;
  }

  _renderSankey(model, W) {
    const c = this._config;
    const { sources, outputs } = model;
    const hasLeft = sources.length > 0;

    const nodeW = 8;
    const pad = 6;
    const leftLabelW = hasLeft ? Number(c.left_label_width) || 64 : 0;
    const avail = W - leftLabelW - nodeW * (hasLeft ? 3 : 2) - pad;

    let rightLabelW;
    let flowTotal;
    if (c.label_width) {
      rightLabelW = Math.min(Number(c.label_width), avail - 40);
      flowTotal = avail - rightLabelW;
    } else {
      const minLabel = Math.min(140, Math.max(70, avail * 0.45));
      flowTotal = Math.max(40, Math.min(Number(c.flow_width) || 110, avail - minLabel));
      rightLabelW = avail - flowTotal;
    }
    const g1 = hasLeft ? Math.round(flowTotal * 0.38) : 0;
    const g2 = flowTotal - g1;

    const xSrc = leftLabelW;
    const xNode = hasLeft ? xSrc + nodeW + g1 : 0;
    const xOut = xNode + nodeW + g2;
    const xLabel = xOut + nodeW + pad;

    // Vertical layout
    const labelH = c.wrap_names ? 46 : 34;
    const srcLabelH = 36;
    const gap = 4;
    const lTot = sources.reduce((a, s) => a + s.value, 0);
    const rTot = outputs.reduce((a, s) => a + s.value, 0);
    const maxTot = Math.max(lTot, rTot) || 1;
    const nodeH = Number(c.bar_height) || Math.max(50, Math.min(220, Math.max(outputs.length, sources.length) * 24));
    const k = nodeH / maxTot;
    const barH = (v) => (v > 0 ? Math.max(1.5, v * k) : 0);

    const stack = (items, minH) => {
      let y = 0;
      return items.map((it, i) => {
        const h = barH(it.value);
        const slot = Math.max(h, minH);
        const r = { ...it, h, slotTop: y, slot, barTop: y + (slot - h) / 2 };
        y += slot + (i < items.length - 1 ? gap : 0);
        return r;
      });
    };
    const R = stack(outputs, labelH);
    const L = stack(sources, srcLabelH);
    const RH = R.length ? R[R.length - 1].slotTop + R[R.length - 1].slot : 0;
    const LH = L.length ? L[L.length - 1].slotTop + L[L.length - 1].slot : 0;
    const H = Math.ceil(Math.max(RH, LH, nodeH)) + 4;
    const offR = (H - RH) / 2;
    const offL = (H - LH) / 2;
    R.forEach((r) => {
      r.slotTop += offR;
      r.barTop += offR;
    });
    L.forEach((r) => {
      r.slotTop += offL;
      r.barTop += offL;
    });
    const nodeTop = (H - nodeH) / 2;

    const band = (x0, y0a, y0b, x1, y1a, y1b) => {
      const xm = (x0 + x1) / 2;
      return (
        `M${x0},${y0a} C${xm},${y0a} ${xm},${y1a} ${x1},${y1a} ` +
        `L${x1},${y1b} C${xm},${y1b} ${xm},${y0b} ${x0},${y0b} Z`
      );
    };

    let svg = "";
    let defs = "";
    // Left: sources -> node
    let yIn = nodeTop + (nodeH - lTot * k) / 2;
    L.forEach((s, i) => {
      svg += `<rect x="${xSrc}" y="${s.barTop}" width="${nodeW}" height="${s.h}" fill="${s.color}"/>`;
      const id = `gl${i}`;
      defs += `<linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${s.color}"/><stop offset="1" stop-color="${model.mix}"/></linearGradient>`;
      svg += `<path class="flow" d="${band(xSrc + nodeW, s.barTop, s.barTop + s.h, xNode, yIn, yIn + s.h)}" fill="url(#${id})"/>`;
      yIn += s.h;
    });
    // Node
    svg += `<rect x="${xNode}" y="${nodeTop}" width="${nodeW}" height="${nodeH}" fill="${model.mix}"/>`;
    // Right: node -> outputs
    let yOut = nodeTop + (nodeH - rTot * k) / 2;
    R.forEach((o, i) => {
      const op = o.dim ? 0.55 : 0.85;
      if (o.color !== model.mix) {
        const id = `gr${i}`;
        defs += `<linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${model.mix}"/><stop offset="1" stop-color="${o.color}"/></linearGradient>`;
        svg += `<path class="flow" d="${band(xNode + nodeW, yOut, yOut + o.h, xOut, o.barTop, o.barTop + o.h)}" fill="url(#${id})" opacity="${op}"/>`;
      } else {
        svg += `<path class="flow" d="${band(xNode + nodeW, yOut, yOut + o.h, xOut, o.barTop, o.barTop + o.h)}" fill="${o.color}" opacity="${op}"/>`;
      }
      svg += `<rect x="${xOut}" y="${o.barTop}" width="${nodeW}" height="${o.h}" fill="${o.color}" opacity="${o.dim ? 0.7 : 1}"/>`;
      yOut += o.h;
    });

    // Labels (HTML so long names can be ellipsized / wrapped)
    let labels = "";
    L.forEach((s) => {
      const top = s.slotTop + s.slot / 2;
      const ent = s.entity ? ` data-entity="${escapeHtml(s.entity)}"` : "";
      labels += `<div class="lbl left${s.entity ? " click" : ""}"${ent} title="${escapeHtml(s.label)}: ${escapeHtml(this._fmt(s.value))}"
        style="top:${top}px;left:0;width:${leftLabelW - pad}px">
          <ha-icon icon="${s.icon}" style="color:${s.color}"></ha-icon>
          <span class="val">${escapeHtml(this._fmt(s.value))}</span>
        </div>`;
    });
    R.forEach((o) => {
      const top = o.slotTop + o.slot / 2;
      const ent = o.entity ? ` data-entity="${escapeHtml(o.entity)}"` : "";
      labels += `<div class="lbl right${o.entity ? " click" : ""}${c.wrap_names ? " wrap" : ""}"${ent}
        title="${escapeHtml(o.label)}: ${escapeHtml(this._fmt(o.value))}"
        style="top:${top}px;left:${xLabel}px;width:${Math.max(30, W - xLabel)}px">
          <span class="name">${escapeHtml(o.label)}</span>
          <span class="val">${escapeHtml(this._fmt(o.value))}</span>
        </div>`;
    });

    return `<div class="wrap" style="height:${H}px">
        <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${defs}</defs>${svg}</svg>
        ${labels}
      </div>`;
  }
}

const STYLE = `
  :host { display: block; }
  ha-card { overflow: hidden; height: 100%; box-sizing: border-box; }
  .header {
    display: flex; align-items: center; gap: 10px;
    padding: 14px 16px 4px;
    font-size: 16px; font-weight: 600;
    color: var(--ha-card-header-color, var(--primary-text-color));
  }
  .header .hicon { color: var(--state-icon-color, var(--paper-item-icon-color, #44739e)); --mdc-icon-size: 22px; }
  .header .title { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .header .line { flex: 1; height: 1px; background: var(--divider-color, rgba(127,127,127,.35)); min-width: 10px; }
  .header .total { font-size: 13px; font-weight: 500; color: var(--secondary-text-color); white-space: nowrap; }
  .content { padding: 6px 12px 12px; }
  .wrap { position: relative; width: 100%; }
  svg { display: block; overflow: visible; }
  .msg { padding: 16px 4px; color: var(--secondary-text-color); font-size: 14px; }
  .lbl {
    position: absolute; transform: translateY(-50%);
    display: flex; flex-direction: column; line-height: 1.2;
    font-size: 12px; color: var(--primary-text-color);
    box-sizing: border-box; min-width: 0;
  }
  .lbl.click { cursor: pointer; }
  .lbl.click:hover .name { text-decoration: underline; }
  .lbl .name {
    font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .lbl.wrap .name {
    white-space: normal; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
    word-break: break-word;
  }
  .lbl .val { color: var(--secondary-text-color); white-space: nowrap; font-size: 11.5px; }
  .lbl.left { align-items: flex-end; text-align: right; }
  .lbl.left ha-icon { --mdc-icon-size: 20px; }
  .lbl.left .val { font-size: 11px; }
`;

if (!customElements.get(CARD_TAG)) {
  customElements.define(CARD_TAG, PowerSankeyCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === CARD_TAG)) {
  window.customCards.push({
    type: CARD_TAG,
    name: "Power Sankey Card",
    description:
      "Compact sankey diagram of energy (kWh) or power (W/kW) based on the Home Assistant energy dashboard.",
    preview: false,
    documentationURL: "https://github.com/cjalmstrom/HA_power_dashboard",
  });
}
