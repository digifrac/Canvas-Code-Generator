// Animated Noise Texture — per-pixel noise rendering at low resolution
// then scaled up. 9 distinct noise patterns. Port of v3
// AnimatedNoiseTexture.ts.
//
// Coordinate convention: noise functions receive BOTH raw pixel coords
// (px,py in 0..rw, 0..rh) AND normalised coords (nx,ny in 0..1). Noise
// sampling uses px * noiseScale * freqMult; spatial-aware patterns
// (wood centre, fire vertical fade) use the normalised coords. v3 mixed
// these and the wood/fire patterns silently broke when coordinates were
// pre-scaled — that's why everything looked dead.
//
// Per-pixel rendering is expensive; we cap imageData at ~25K pixels
// (~160×160) and scale up smoothly with imageSmoothing.

class AnimatedNoiseTexture extends BaseEffect {
  constructor() {
    super({
      id: "animatedNoiseTexture",
      name: "Animated Noise",
      description: "Animated noise textures (perlin, fbm, marble, fire and more)",
      category: "noise",
    });
    this.t = 0;
    this.tempCanvas = null;
    this.tempCtx = null;
  }

  onInit() {
    this.t = 0;
    this.tempCanvas = document.createElement("canvas");
    this.tempCtx = this.tempCanvas.getContext("2d");
  }
  onDestroy() {
    this.tempCanvas = null;
    this.tempCtx = null;
  }

  // ---- noise primitives ----
  // Integer bitwise hash — ~5× faster than sin-based equivalents.
  // Per-pixel cost is the bottleneck; perlin runs 16 _hash() calls per
  // pixel per frame so this saves serious work.
  _hash(x, y) {
    let xi = Math.floor(x), yi = Math.floor(y);
    let h = (xi * 374761393) ^ (yi * 668265263);
    h = (h ^ (h >> 13)) * 1274126177;
    h = h ^ (h >> 16);
    return ((h >>> 0) % 1000000) / 1000000;
  }
  _vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);
    // Inline lerp + hash for the inner loop — function call overhead
    // matters when this runs millions of times per frame.
    const a = this._hash(xi, yi);
    const b = this._hash(xi + 1, yi);
    const c = this._hash(xi, yi + 1);
    const d = this._hash(xi + 1, yi + 1);
    const ab = a + (b - a) * u;
    const cd = c + (d - c) * u;
    return ab + (cd - ab) * v;
  }

  // All noise functions take (px, py, nx, ny, t, opts) and return [0,1].
  // px/py = pixel coords (small range, ~0..160)
  // nx/ny = normalised coords (0..1)
  // The functions decide internally how to use them.

  _perlin(px, py, t, opts) {
    const { noiseScale, freqMult, octaves, persistence } = opts;
    // Hoist scale × freqMult out of the octave loop (was recomputed
    // every iteration per pixel — pointless waste).
    const baseScale = noiseScale * freqMult;
    const sx = px * baseScale, sy = py * baseScale;
    let v = 0, amp = 1, freq = 1, max = 0;
    for (let i = 0; i < octaves; i++) {
      v += this._vnoise(sx * freq + t, sy * freq + t) * amp;
      max += amp;
      amp *= persistence;
      freq *= 2;
    }
    return max > 0 ? v / max : 0;
  }

  _fbm(px, py, t, opts) {
    // FBM = perlin with higher persistence emphasis. Distinct visual:
    // billowy / cloud-like with rougher detail.
    return this._perlin(px, py, t, { ...opts, persistence: Math.min(0.85, opts.persistence + 0.3) });
  }

  _ridged(px, py, t, opts) {
    const { noiseScale, freqMult, octaves, persistence } = opts;
    const baseScale = noiseScale * freqMult;
    const sx = px * baseScale, sy = py * baseScale;
    let v = 0, amp = 1, freq = 1, max = 0;
    for (let i = 0; i < octaves; i++) {
      const n = this._vnoise(sx * freq + t, sy * freq + t) * 2 - 1;
      v += (1 - (n < 0 ? -n : n)) * amp;
      max += amp;
      amp *= persistence;                             // was hardcoded 0.5
      freq *= 2;
    }
    if (max <= 0) return 0;
    const r = v / max;
    return r * r;
  }

  _cellular(px, py, t, opts) {
    const { noiseScale, freqMult, octaves, persistence, turbulence } = opts;
    const x = px * noiseScale * freqMult * 4;
    const y = py * noiseScale * freqMult * 4;
    const xi = Math.floor(x), yi = Math.floor(y);
    // Squared distances (no Math.hypot — ~10× slower in tight loops).
    let minSq = Infinity;
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const sx = xi + dx, sy = yi + dy;
        const ox = sx + this._hash(sx + t, sy);
        const oy = sy + this._hash(sx, sy + t);
        const ex = x - ox, ey = y - oy;
        const d = ex * ex + ey * ey;
        if (d < minSq) minSq = d;
      }
    }
    let v = Math.min(1, Math.sqrt(minSq));

    // Octaves blend in finer noise detail on top of cells
    if (octaves > 1) {
      let extra = 0, amp = persistence, max = 0;
      for (let i = 1; i < octaves; i++) {
        extra += this._vnoise(x * (i + 1) + t, y * (i + 1) + t) * amp;
        max += amp;
        amp *= persistence;
      }
      if (max > 0) v = v * 0.7 + (extra / max) * 0.3;
    }
    // Turbulence chaotically shifts the cell value
    if (turbulence > 0) {
      v = v * (1 - turbulence * 0.4) + this._vnoise(x * 2 + t, y * 2 + t) * turbulence * 0.4;
    }
    return v < 0 ? 0 : (v > 1 ? 1 : v);
  }

  _marble(px, py, t, opts) {
    const { noiseScale, freqMult, octaves, persistence, turbulence } = opts;
    const sx = px * noiseScale * freqMult;
    const sy = py * noiseScale * freqMult;
    // Octave-summed perlin perturbation — controls the wobble in the veins
    let pert = 0, amp = 1, freq = 1, max = 0;
    for (let i = 0; i < octaves; i++) {
      pert += this._vnoise(sx * 4 * freq + t * 0.5, sy * 4 * freq + t * 0.3) * amp;
      max += amp;
      amp *= persistence;
      freq *= 2;
    }
    if (max > 0) pert /= max;
    const veining = Math.sin((sx * 6 + sy * 2 + pert * 8 + t * 0.3) * Math.PI);
    const base = veining * 0.5 + 0.5;
    return base * (1 - turbulence * 0.3) + pert * turbulence * 0.3;
  }

  _fire(px, py, nx, ny, t, opts) {
    const { noiseScale, freqMult, octaves, persistence, turbulence } = opts;
    const fade = Math.max(0, 1 - ny);                 // bottom = 1, top = 0
    const sx = px * noiseScale * freqMult * 3;
    const sy = py * noiseScale * freqMult * 3;
    // Octave-stacked flame layers
    let flame = 0, amp = 1, freq = 1, max = 0;
    for (let i = 0; i < octaves; i++) {
      flame += this._vnoise(sx * freq + t * (4 + i * 1.5), sy * freq + t * (6 + i * 1.5)) * amp;
      max += amp;
      amp *= persistence;
      freq *= 1.7;
    }
    if (max > 0) flame /= max;
    // Pseudo-random flicker via hash (deterministic + faster than Math.random).
    const flicker = (this._hash(px + t * 100, py) - 0.5) * turbulence * 0.2;
    const v = flame * fade * (1 + ny * 0.3) + flicker;
    return v < 0 ? 0 : (v > 1 ? 1 : v);
  }

  _clouds(px, py, t, opts) {
    // Soft, low-frequency perlin — uses user's persistence and octaves
    // so those sliders actually do something here too.
    return this._perlin(px, py, t * 0.5, { ...opts, noiseScale: opts.noiseScale * 0.6 });
  }

  _electric(px, py, t, opts) {
    const { noiseScale, freqMult, octaves, persistence, turbulence } = opts;
    const sx = px * noiseScale * freqMult;
    const sy = py * noiseScale * freqMult;
    // Octave-stacked branching bands — each octave adds finer-grained
    // electric branches at lower amplitude
    let v = 0, amp = 1, freq = 12, max = 0;
    for (let i = 0; i < octaves; i++) {
      const a = Math.abs(Math.sin(sx * freq + t * (6 + i))) > 0.92 ? 1 : 0;
      const b = Math.abs(Math.sin(sy * freq + t * (8 + i))) > 0.93 ? 1 : 0;
      const c = Math.abs(Math.sin((sx + sy) * freq * 0.6 + t * (10 + i))) > 0.94 ? 1 : 0;
      v += Math.max(a, b, c) * amp;
      max += amp;
      amp *= persistence;
      freq *= 1.5;
    }
    if (max > 0) v /= max;
    const energy = Math.sin(sx * 5 + t * 12) * Math.cos(sy * 5 + t * 10) * turbulence * 0.4;
    const out = v + Math.abs(energy);
    return out < 0 ? 0 : (out > 1 ? 1 : out);
  }

  _wood(px, py, nx, ny, t, opts) {
    const { noiseScale, freqMult, octaves, persistence, turbulence } = opts;
    // Drifting ring centre (normalised — always on canvas)
    const cx = 0.5 + Math.sin(t * 0.5) * 0.3;
    const cy = 0.5 + Math.cos(t * 0.4) * 0.3;

    // Turbulence warps the ring shape via vnoise displacement
    let dx = nx - cx, dy = ny - cy;
    if (turbulence > 0) {
      const ws = noiseScale * freqMult * 8;
      dx += (this._vnoise(px * ws + t, py * ws) - 0.5) * turbulence * 0.2;
      dy += (this._vnoise(px * ws, py * ws + t) - 0.5) * turbulence * 0.2;
    }
    const dist = Math.sqrt(dx * dx + dy * dy);

    // noiseScale drives ring tightness — small scale = many close rings
    const ringFreq = (1 / Math.max(0.01, noiseScale)) * 0.4 * freqMult;
    let rings = Math.sin(dist * ringFreq + t * 1.5) * 0.5 + 0.5;

    // Octaves add finer-detail ring harmonics modulated by persistence
    if (octaves > 1) {
      let detail = 0, amp = 0.5, max = 0;
      for (let i = 2; i <= octaves; i++) {
        detail += Math.sin(dist * ringFreq * i + t * (0.5 + i * 0.2)) * amp;
        max += amp;
        amp *= persistence;
      }
      if (max > 0) rings = rings * (1 - 0.3) + (0.5 + detail / max * 0.5) * 0.3;
    }
    return rings < 0 ? 0 : (rings > 1 ? 1 : rings);
  }

  _calc(px, py, nx, ny, t, type, opts) {
    switch (type) {
      case "perlin":   return this._perlin(px, py, t, opts);
      case "fbm":      return this._fbm(px, py, t, opts);
      case "ridged":   return this._ridged(px, py, t, opts);
      case "cellular": return this._cellular(px, py, t, opts);
      case "marble":   return this._marble(px, py, t, opts);
      case "fire":     return this._fire(px, py, nx, ny, t, opts);
      case "clouds":   return this._clouds(px, py, t, opts);
      case "electric": return this._electric(px, py, t, opts);
      case "wood":     return this._wood(px, py, nx, ny, t, opts);
      default:         return this._perlin(px, py, t, opts);
    }
  }

  render(ctx, p, dt) {
    const w = this.width, h = this.height;
    if (w <= 0 || h <= 0 || p.noiseIntensity === 0) {
      ctx.clearRect(0, 0, w, h);
      return;
    }

    this.t += dt * p.animationSpeed * p.noiseSpeed * 0.05;

    // Render at limited resolution. After the perf wins (integer hash,
    // squared distance in cellular, hoisted constants) we can afford 18K
    // pixels (~155×115 at 16:9) — sharp enough that high-octave detail
    // and small noiseScale features actually survive the upscale.
    const maxPx = 18000;
    let rw = w, rh = h;
    if (w * h > maxPx) {
      const f = Math.sqrt(maxPx / (w * h));
      rw = Math.max(2, Math.floor(w * f));
      rh = Math.max(2, Math.floor(h * f));
    }
    if (this.tempCanvas.width !== rw || this.tempCanvas.height !== rh) {
      this.tempCanvas.width = rw;
      this.tempCanvas.height = rh;
    }
    const img = this.tempCtx.createImageData(rw, rh);
    const data = img.data;
    const rgbA = this.hexToRgb(p.primaryColor);
    const rgbB = this.hexToRgb(p.secondaryColor);

    const opts = {
      noiseScale: p.noiseScale,
      freqMult: p.frequencyMultiplier,
      octaves: Math.max(1, Math.min(6, p.octaves | 0)),
      persistence: p.persistence,
      turbulence: p.turbulence,
    };
    const alphaByte = Math.round(255 * p.noiseIntensity);

    // Hoist contrast / brightness out of the inner loop. These are
    // constant per frame — recomputing per pixel was needless work.
    const invContrast = 1 / Math.max(0.1, p.contrast);
    const brightness = p.brightness;
    const noiseType = p.noiseType;
    const t = this.t;

    for (let y = 0; y < rh; y++) {
      const ny = y / (rh - 1);
      const rowBase = y * rw * 4;
      for (let x = 0; x < rw; x++) {
        const nx = x / (rw - 1);
        let v = this._calc(x, y, nx, ny, t, noiseType, opts);
        // Manual clamp + pow + brightness (Math.max/min calls were measurable).
        if (v < 0) v = 0; else if (v > 1) v = 1;
        v = Math.pow(v, invContrast) * brightness;
        if (v < 0) v = 0; else if (v > 1) v = 1;
        const inv = 1 - v;
        const idx = rowBase + x * 4;
        data[idx]     = (rgbA[0] * v + rgbB[0] * inv) | 0;
        data[idx + 1] = (rgbA[1] * v + rgbB[1] * inv) | 0;
        data[idx + 2] = (rgbA[2] * v + rgbB[2] * inv) | 0;
        data[idx + 3] = alphaByte;
      }
    }

    this.tempCtx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(this.tempCanvas, 0, 0, rw, rh, 0, 0, w, h);
  }
}

window.AnimatedNoiseTexture = AnimatedNoiseTexture;
