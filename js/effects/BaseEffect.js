// Slim base for canvas effects.
// Only what effects actually need — no perlin stub, no metric harness, no
// parameter-change reflection. Subclasses implement render(ctx, params, dt).

class BaseEffect {
  constructor(metadata) {
    this.metadata = metadata;
    this.canvas = null;
    this.ctx = null;
    this.width = 0;
    this.height = 0;
    this.time = 0;
  }

  init(canvas, params) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.width = canvas.width;
    this.height = canvas.height;
    this.time = 0;
    if (typeof this.onInit === "function") this.onInit(params);
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
    if (typeof this.onResize === "function") this.onResize(width, height);
  }

  destroy() {
    if (typeof this.onDestroy === "function") this.onDestroy();
    this.canvas = null;
    this.ctx = null;
  }

  // ---- helpers ----
  hexToRgb(hex) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (m) return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
    const hsl = hex.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/);
    if (hsl) {
      const h = +hsl[1] / 360, s = +hsl[2] / 100, l = +hsl[3] / 100;
      const k = n => (n + h * 12) % 12;
      const a = s * Math.min(l, 1 - l);
      const f = n => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))));
      return [f(0), f(8), f(4)];
    }
    return [255, 255, 255];
  }

  clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  lerp(a, b, t) { return a + (b - a) * t; }
}

// expose
window.BaseEffect = BaseEffect;
