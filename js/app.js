// Alpine app: store + animation loop + effect switching + export wiring.

const PREVIEW_OPTIONS = [
  { id: "fill",     label: "Fill window",  hint: "responsive" },
  { id: "hero",     label: "Hero",         hint: "1920×600",  ratio: 1920 / 600 },
  { id: "wide",     label: "Widescreen",   hint: "16:9",      ratio: 16 / 9 },
  { id: "square",   label: "Square",       hint: "1:1",       ratio: 1 / 1 },
  { id: "portrait", label: "Mobile",       hint: "9:16",      ratio: 9 / 16 },
  { id: "card",     label: "Card",         hint: "400×300",   ratio: 400 / 300 },
];

// Canvas background presets — flow into the exported HTML/JS/React/embed
// so the output matches what the user previewed.
const CANVAS_BG_OPTIONS = [
  { id: "dark",  label: "Dark",  color: "#000000" },
  { id: "light", label: "Light", color: "#f3f5f9" },
  { id: "white", label: "White", color: "#ffffff" },
];

function canvasApp() {
  return {
    // Effect catalog (left sidebar)
    catalog: {},
    effectsByCategory: {},
    effectId: "fireworks",

    // Currently-active effect
    registry: {},
    categories: [],
    controlsByCategory: {},
    params: {},
    effect: null,

    canvas: null,
    stageEl: null,
    rafId: null,
    lastTs: 0,

    // preview viewport
    previewMode: "fill",
    previewOptions: PREVIEW_OPTIONS,

    // UI theme (chrome only — independent of canvas BG)
    theme: "dark",
    // Canvas background colour — passed through to all exports
    canvasBg: "dark",
    canvasBgOptions: CANVAS_BG_OPTIONS,

    // export modal
    exportOpen: false,
    exportFormat: "",
    exportTitle: "",
    exportFilename: "",
    exportCode: "",

    init() {
      this.catalog = window.EFFECT_CATALOG;
      this.effectsByCategory = getEffectsByCategory();

      // Restore persisted theme
      const saved = localStorage.getItem("canvas-theme");
      if (saved === "light" || saved === "dark") this.theme = saved;
      document.documentElement.setAttribute("data-theme", this.theme);

      // Restore persisted canvas background
      const savedBg = localStorage.getItem("canvas-bg");
      if (CANVAS_BG_OPTIONS.find((o) => o.id === savedBg)) this.canvasBg = savedBg;
      this._applyCanvasBg();

      this.canvas = document.getElementById("stage");
      this.stageEl = this.canvas.parentElement;
      this._fitCanvas();
      window.addEventListener("resize", () => this._fitCanvas());

      this._loadEffect(this.effectId);

      this._tick = this._tick.bind(this);
      this.rafId = requestAnimationFrame(this._tick);
    },

    // Switch effects: tear down current, swap registry/params/instance,
    // init the new one against the existing canvas+size.
    switchEffect(id) {
      if (id === this.effectId || !this.catalog[id]) return;
      this._loadEffect(id);
    },

    _loadEffect(id) {
      if (this.effect) {
        try { this.effect.destroy(); } catch {}
      }
      this.effectId = id;
      this.registry = EFFECT_CONTROL_REGISTRY[id];
      this.categories = getCategoriesInOrder(id);
      this.controlsByCategory = getControlsByCategory(id);
      this.params = getDefaults(id);

      const Cls = this.catalog[id].cls;
      this.effect = new Cls();
      this.effect.init(this.canvas, this.params);
      this._fitCanvas(); // ensure new effect knows current size
      // clear any leftover pixels from the previous effect
      this.canvas.getContext("2d").clearRect(0, 0, this.canvas.width, this.canvas.height);
    },

    setPreviewMode(mode) {
      this.previewMode = mode;
      this._fitCanvas();
    },

    toggleTheme() {
      this.theme = this.theme === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", this.theme);
      try { localStorage.setItem("canvas-theme", this.theme); } catch {}
    },

    setCanvasBg(id) {
      if (!CANVAS_BG_OPTIONS.find((o) => o.id === id)) return;
      this.canvasBg = id;
      this._applyCanvasBg();
      try { localStorage.setItem("canvas-bg", id); } catch {}
    },

    canvasBgLabel() {
      const opt = CANVAS_BG_OPTIONS.find((o) => o.id === this.canvasBg);
      return opt ? opt.label : "Dark";
    },

    _canvasBgColor() {
      const opt = CANVAS_BG_OPTIONS.find((o) => o.id === this.canvasBg);
      return opt ? opt.color : "#000000";
    },

    _applyCanvasBg() {
      document.documentElement.style.setProperty("--canvas-bg", this._canvasBgColor());
    },

    previewLabel() {
      const opt = PREVIEW_OPTIONS.find((o) => o.id === this.previewMode);
      return opt ? opt.label : "Fill window";
    },

    _fitCanvas() {
      if (!this.stageEl) return;
      const stageRect = this.stageEl.getBoundingClientRect();
      let cssW, cssH;

      const opt = PREVIEW_OPTIONS.find((o) => o.id === this.previewMode);
      if (!opt || opt.id === "fill") {
        cssW = stageRect.width;
        cssH = stageRect.height;
      } else {
        const stageRatio = stageRect.width / stageRect.height;
        if (stageRatio > opt.ratio) {
          cssH = stageRect.height;
          cssW = cssH * opt.ratio;
        } else {
          cssW = stageRect.width;
          cssH = cssW / opt.ratio;
        }
      }
      cssW = Math.max(1, Math.floor(cssW));
      cssH = Math.max(1, Math.floor(cssH));

      this.canvas.style.width  = cssW + "px";
      this.canvas.style.height = cssH + "px";

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(cssW * dpr));
      const h = Math.max(1, Math.round(cssH * dpr));
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
        if (this.effect) this.effect.resize(w, h);
      }
    },

    _tick(ts) {
      const dt = this.lastTs ? Math.min(64, ts - this.lastTs) / 16 : 1;
      this.lastTs = ts;
      if (this.effect) {
        this.effect.render(this.canvas.getContext("2d"), this.params, dt);
      }
      this.rafId = requestAnimationFrame(this._tick);
    },

    resetParams() {
      this.params = getDefaults(this.effectId);
    },

    formatValue(v) {
      if (typeof v === "number") return Number.isInteger(v) ? v : v.toFixed(2);
      return v;
    },

    // ---- Exports — generic, picks the active effect class from catalog ----
    _activeClass() {
      return this.catalog[this.effectId].cls;
    },

    exportHTML() {
      const Cls = this._activeClass();
      this.exportFormat = "html";
      this.exportTitle = `Standalone HTML — ${Cls.name}`;
      this.exportFilename = `${this.effectId}.html`;
      this.exportCode = window.exportHTML(this.effectId, Cls, this.params, { canvasBg: this._canvasBgColor() });
      this.exportOpen = true;
    },
    exportJS() {
      const Cls = this._activeClass();
      this.exportFormat = "js";
      this.exportTitle = `Plain JS module — ${Cls.name}`;
      this.exportFilename = `${this.effectId}-effect.js`;
      this.exportCode = window.exportJS(this.effectId, Cls, this.params, { canvasBg: this._canvasBgColor() });
      this.exportOpen = true;
    },
    exportReact() {
      const Cls = this._activeClass();
      this.exportFormat = "react";
      this.exportTitle = `React component — ${Cls.name}`;
      this.exportFilename = `${Cls.name}Effect.jsx`;
      this.exportCode = window.exportReact(this.effectId, Cls, this.params, { canvasBg: this._canvasBgColor() });
      this.exportOpen = true;
    },
    exportEmbed() {
      const Cls = this._activeClass();
      this.exportFormat = "embed";
      this.exportTitle = `Embed snippet — ${Cls.name}`;
      this.exportFilename = `${this.effectId}-embed.html`;
      this.exportCode = window.exportEmbed(this.effectId, Cls, this.params, { canvasBg: this._canvasBgColor() });
      this.exportOpen = true;
    },
    exportPNG() {
      this.canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${this.effectId}.png`;
        a.click();
        URL.revokeObjectURL(url);
      }, "image/png");
    },

    async copyExport() {
      try {
        await navigator.clipboard.writeText(this.exportCode);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = this.exportCode;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
    },

    downloadExport() {
      const mime =
        this.exportFormat === "js"    ? "text/javascript" :
        this.exportFormat === "react" ? "text/jsx"        :
                                        "text/html";
      const blob = new Blob([this.exportCode], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = this.exportFilename;
      a.click();
      URL.revokeObjectURL(url);
    },
  };
}

window.canvasApp = canvasApp;
