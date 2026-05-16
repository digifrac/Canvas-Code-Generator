// Noise Gradient Flow — animated gradient with noise-driven color stops.
// Port of v3 NoiseGradientFlow.ts. Linear/radial gradient with multiple
// noise pattern types, optional pulse, optional glow.

class NoiseGradientFlow extends BaseEffect {
  constructor() {
    super({
      id: "noiseGradientFlow",
      name: "Noise Gradient Flow",
      description: "Animated gradient with flowing noise patterns",
      category: "flow",
    });
    this.t = 0;
    this.mouse = { x: 0, y: 0, active: false };
    this._mouseHandlers = null;
  }

  onInit() {
    this.t = 0;
    this._attachMouse();
  }
  onDestroy() {
    if (this._mouseHandlers) this._mouseHandlers.detach();
  }
  _attachMouse() {
    if (!this.canvas) return;
    const move = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = (e.clientX - rect.left) * (this.canvas.width / rect.width);
      this.mouse.y = (e.clientY - rect.top) * (this.canvas.height / rect.height);
      this.mouse.active = true;
    };
    const leave = () => { this.mouse.active = false; };
    this.canvas.addEventListener("mousemove", move);
    this.canvas.addEventListener("mouseleave", leave);
    this._mouseHandlers = {
      detach: () => {
        this.canvas.removeEventListener("mousemove", move);
        this.canvas.removeEventListener("mouseleave", leave);
      },
    };
  }

  _saturate(rgb, sat) {
    const gray = rgb[0] * 0.299 + rgb[1] * 0.587 + rgb[2] * 0.114;
    const r = Math.round(gray + (rgb[0] - gray) * sat);
    const g = Math.round(gray + (rgb[1] - gray) * sat);
    const b = Math.round(gray + (rgb[2] - gray) * sat);
    return [this.clamp(r, 0, 255), this.clamp(g, 0, 255), this.clamp(b, 0, 255)];
  }

  render(ctx, p, dt) {
    const w = this.width, h = this.height;
    if (w <= 0 || h <= 0 || p.opacity === 0) {
      ctx.clearRect(0, 0, w, h);
      return;
    }

    // Time multiplier was 0.016 in v3 — designed for animSpeed=1 default,
    // and even then a full color cycle took minutes. Bumped to 0.05 here
    // so animation is visible at the project-wide animSpeed=0.5 default.
    if (p.animationSpeed > 0) this.t += p.animationSpeed * 0.05 * dt;
    if (this.t > 1000) this.t = this.t % 1000;

    let pulse = 1;
    if (p.pulseEffect && p.pulseSpeed > 0) {
      pulse = 0.8 + Math.sin(this.t * p.pulseSpeed * 0.5) * 0.2;
    }

    let mox = 0, moy = 0;
    if (p.enableMouseInteraction && this.mouse.active && p.mouseInfluence > 0) {
      const nx = (this.mouse.x / w - 0.5) * 2;
      const ny = (this.mouse.y / h - 0.5) * 2;
      mox = nx * p.mouseInfluence * w * 0.1;
      moy = ny * p.mouseInfluence * h * 0.1;
    }

    let grad;
    if (p.gradientDirection === "horizontal") {
      const off = p.gradientOffset * w * 0.5;
      grad = ctx.createLinearGradient(off + mox, 0, w + off + mox, 0);
    } else if (p.gradientDirection === "vertical") {
      const off = p.gradientOffset * h * 0.5;
      grad = ctx.createLinearGradient(0, off + moy, 0, h + off + moy);
    } else {
      const ar = (p.gradientAngle / 180) * Math.PI;
      const ox = p.gradientOffset * w * 0.3;
      const oy = p.gradientOffset * h * 0.3;
      const offsetMag = p.gradientAngle === 0 ? 0 : 0.2;
      const cx = w / 2 + Math.cos(ar) * (w * offsetMag) + ox + mox;
      const cy = h / 2 + Math.sin(ar) * (h * offsetMag) + oy + moy;
      grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, (Math.max(w, h) / 2) * pulse);
    }

    // noiseScale=0 truly stops noise animation now (v3 silently fell back
    // to 0.001 which kept things crawling — slider didn't mean what it said).
    const scaledT = this.t * p.noiseScale;
    let noise = 0;
    switch (p.noisePattern) {
      case "simplex":
        noise = (Math.sin(scaledT * p.waveFrequency * 0.7) +
                 Math.cos(scaledT * p.waveFrequency * 0.3)) * 0.5 * p.noiseIntensity;
        break;
      case "fractal":
        noise = (Math.sin(scaledT * p.waveFrequency * 0.5) +
                 Math.sin(scaledT * p.waveFrequency * 1.5) * 0.5 +
                 Math.sin(scaledT * p.waveFrequency * 3.0) * 0.25) * p.noiseIntensity * 0.6;
        break;
      case "turbulent":
        noise = Math.abs(Math.sin(scaledT * p.waveFrequency * 0.5)) * p.noiseIntensity * p.turbulence;
        break;
      default: // perlin
        noise = Math.sin(scaledT * p.waveFrequency * 0.5) * p.noiseIntensity;
    }
    const offset = p.colorBlend > 0 ? noise * (p.colorBlend / 2) * 0.8 : 0;

    const baseA = p.reverseDirection ? p.secondaryColor : p.primaryColor;
    const baseB = p.reverseDirection ? p.primaryColor : p.secondaryColor;
    const cA = this._saturate(this.hexToRgb(baseA), p.colorSaturation);
    const cB = this._saturate(this.hexToRgb(baseB), p.colorSaturation);
    const colA = `rgb(${cA[0]},${cA[1]},${cA[2]})`;
    const colB = `rgb(${cB[0]},${cB[1]},${cB[2]})`;

    const stops = p.gradientComplexity === 0 ? 2 : Math.floor(p.gradientComplexity);
    if (stops === 2) {
      grad.addColorStop(0, colA);
      grad.addColorStop(1, colB);
    } else {
      const isLinear = p.gradientDirection === "horizontal" || p.gradientDirection === "vertical";
      for (let i = 0; i < stops; i++) {
        const pos = i / (stops - 1);
        const sp = p.gradientSpread > 0
          ? (isLinear
              ? pos * p.gradientSpread + (1 - p.gradientSpread) / 2
              : pos * p.gradientSpread)
          : pos;
        const animAmt = (!isLinear && pos === 0) ? 0 : offset * (isLinear ? 0.8 : 0.6);
        const ap = Math.max(0, Math.min(1, sp + animAmt));
        grad.addColorStop(ap, i % 2 === 0 ? colA : colB);
      }
      if (!isLinear && p.gradientSpread < 1) grad.addColorStop(1, colA);
    }

    if (p.blurAmount > 0) ctx.filter = `blur(${p.blurAmount}px)`;
    if (p.glowEffect && p.glowIntensity > 0) {
      ctx.shadowBlur = 20 * p.glowIntensity;
      ctx.shadowColor = colA;
    }
    ctx.globalAlpha = p.opacity;
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.filter = "none";
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }
}

window.NoiseGradientFlow = NoiseGradientFlow;
