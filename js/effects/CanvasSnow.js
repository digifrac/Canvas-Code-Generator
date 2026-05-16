// Canvas Snow — falling snowflakes with wind, sway, sparkle and depth.
// Port of v3 CanvasSnow.ts. The "preset" param now ONLY chooses snowflake
// type(s) — it no longer silently overrides slider values (v3 behaviour
// confused users who tweaked sliders, then changed preset, then wondered
// why their settings vanished).

class CanvasSnow extends BaseEffect {
  constructor() {
    super({
      id: "canvasSnow",
      name: "Snow",
      description: "Falling snowflakes with wind, sway, sparkle and depth layers",
      category: "atmosphere",
    });
    this.flakes = [];
    this.t = 0;
    this.mouse = { x: -9999, y: -9999, active: false };
    this._mouseHandlers = null;
    this._lastCount = 0;
    this._lastPreset = "";
  }

  onInit() {
    this.flakes = [];
    this.t = 0;
    this._attachMouse();
  }

  onDestroy() {
    if (this._mouseHandlers) this._mouseHandlers.detach();
    this.flakes = [];
  }

  onResize() { /* flakes get repositioned on next render */ }

  _attachMouse() {
    if (!this.canvas) return;
    const move = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = (e.clientX - rect.left) * (this.canvas.width / rect.width);
      this.mouse.y = (e.clientY - rect.top) * (this.canvas.height / rect.height);
      this.mouse.active = true;
    };
    const leave = () => {
      this.mouse.active = false;
      this.mouse.x = -9999; this.mouse.y = -9999;
    };
    this.canvas.addEventListener("mousemove", move);
    this.canvas.addEventListener("mouseleave", leave);
    this._mouseHandlers = {
      detach: () => {
        this.canvas.removeEventListener("mousemove", move);
        this.canvas.removeEventListener("mouseleave", leave);
      },
    };
  }

  _typeForPreset(preset, idx) {
    switch (preset) {
      case "circles":  return "circle";
      case "flakes":   return "flake";
      case "crystals": return "crystal";
      case "stars":    return "star";
      default:         return ["circle","flake","crystal","star"][idx % 4];
    }
  }

  _initFlakes(p, count) {
    this.flakes = [];
    for (let i = 0; i < count; i++) {
      this.flakes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: 0,
        vy: 1 + Math.random(),
        // sizeRandom is a stable 0..1 per-flake roll — actual draw size is
        // computed live from p.snowflakeSize × p.sizeVariation so both
        // sliders take effect instantly without re-spawning flakes.
        sizeRandom: Math.random(),
        rotation: Math.random() * Math.PI * 2,
        // rotRandom is a stable -0.5..0.5 per-flake roll. Live rotation
        // velocity = rotRandom × p.rotationSpeed + rotPerturbation
        // (perturbation is the mouse-interaction spike that decays).
        rotRandom: Math.random() - 0.5,
        rotPerturbation: 0,
        opacity: 0.5 + Math.random() * 0.5,
        type: this._typeForPreset(p.snowflakePreset, i),
        windOffset: Math.random() * Math.PI * 2,
        fallSpeed: 1 + Math.random(),
      });
    }
  }

  render(ctx, p, dt) {
    const w = this.width, h = this.height;
    if (w <= 0 || h <= 0) return;

    const effectiveCount = Math.round(p.snowflakeCount * p.density);
    if (effectiveCount === 0 || p.opacity === 0) {
      this.flakes = [];
      ctx.clearRect(0, 0, w, h);
      return;
    }

    if (
      this.flakes.length !== effectiveCount ||
      this._lastPreset !== p.snowflakePreset
    ) {
      this._initFlakes(p, effectiveCount);
      this._lastCount = effectiveCount;
      this._lastPreset = p.snowflakePreset;
    }

    this.t += dt * p.animationSpeed;
    ctx.clearRect(0, 0, w, h);

    this._updateFlakes(p, dt);

    // Glow + blur are global — applied here, reset at end
    if (p.glowIntensity > 0) {
      ctx.shadowBlur = p.glowIntensity * 15;
      ctx.shadowColor = p.primaryColor;
    } else {
      ctx.shadowBlur = 0;
    }
    if (p.blur > 0) ctx.filter = `blur(${p.blur}px)`;

    this._drawFlakes(ctx, p);

    ctx.shadowBlur = 0;
    ctx.filter = "none";
  }

  _updateFlakes(p, dt) {
    for (const f of this.flakes) {
      f.vy = p.animationSpeed * f.fallSpeed;
      const wind  = Math.sin(this.t * 0.001 + f.windOffset)     * p.windStrength;
      const turb  = (Math.random() - 0.5)                       * p.turbulence;
      const sway  = Math.sin(this.t * 0.002 + f.windOffset * 2) * p.swayAmount;
      f.vx = (wind + turb + sway) * p.horizontalDrift;

      // Mouse repulsion
      if (p.enableMouseInteraction && this.mouse.active && p.mouseInfluence > 0) {
        const dx = this.mouse.x - f.x, dy = this.mouse.y - f.y;
        const dist = Math.hypot(dx, dy);
        const radius = 150;
        if (dist > 0 && dist < radius) {
          const force = (1 - dist / radius) * p.mouseInfluence;
          f.vx -= (dx / dist) * force * 2;
          f.vy -= (dy / dist) * force * 1.5;
          f.rotPerturbation += force * 0.5;
        }
      }

      f.vx *= 0.98;
      f.vy *= 0.99;
      f.x += f.vx * p.animationSpeed * dt;
      f.y += f.vy * p.animationSpeed * dt;
      // Live rotation: base from slider × per-flake roll, plus decaying
      // mouse perturbation. Slider drives spin continuously.
      const baseRot = f.rotRandom * p.rotationSpeed;
      f.rotation += (baseRot + f.rotPerturbation) * p.animationSpeed * 0.01;
      f.rotPerturbation *= 0.985;

      // Recycle off-screen
      if (f.y > this.height + 50) {
        f.y = -50;
        f.x = Math.random() * this.width;
      }
      if (f.x < -50) f.x = this.width + 50;
      else if (f.x > this.width + 50) f.x = -50;
    }
  }

  _drawFlakes(ctx, p) {
    const layers = Math.max(1, Math.min(5, p.depthLayers));
    const rgbA = this.hexToRgb(p.primaryColor);
    const rgbB = this.hexToRgb(p.secondaryColor);

    for (let i = 0; i < this.flakes.length; i++) {
      const f = this.flakes[i];
      const layer = (i % layers) + 1;
      const layerScale = layer / layers;
      // Live size: slider × per-flake variance × depth scale.
      // (1 - sizeVariation*0.5 + sizeRandom*sizeVariation) gives a flake
      // a stable position within the variance band — moving the
      // sizeVariation slider widens/narrows the band immediately.
      const flakeBase = 1 - p.sizeVariation * 0.5 + f.sizeRandom * p.sizeVariation;
      const size = p.snowflakeSize * flakeBase * layerScale;

      // Edge fade
      let fade = 1;
      if (p.fadeDistance > 0) {
        const ed = Math.min(f.x, this.width - f.x, f.y, this.height - f.y);
        fade = Math.min(1, ed / p.fadeDistance);
      }
      // Sparkle
      const sparkle = p.sparkleIntensity > 0
        ? 1 + Math.sin(this.t * 0.01 + i * 137) * p.sparkleIntensity * 0.5
        : 1;

      const rgb = (i % 2 === 0) ? rgbA : rgbB;
      const alpha = Math.max(0, p.opacity * f.opacity * layerScale * fade * sparkle);

      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rotation);
      ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha})`;
      ctx.strokeStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha * 0.5})`;
      ctx.lineWidth = 1;

      ctx.beginPath();
      switch (f.type) {
        case "circle":
          ctx.arc(0, 0, size, 0, Math.PI * 2);
          ctx.fill();
          break;
        case "flake":
          for (let k = 0; k < 6; k++) {
            const a = (k * Math.PI) / 3;
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(a) * size, Math.sin(a) * size);
          }
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 0, size * 0.2, 0, Math.PI * 2);
          ctx.fill();
          break;
        case "crystal":
          ctx.moveTo(-size, 0);  ctx.lineTo(size, 0);
          ctx.moveTo(0, -size);  ctx.lineTo(0, size);
          ctx.moveTo(-size * 0.7, -size * 0.7); ctx.lineTo(size * 0.7,  size * 0.7);
          ctx.moveTo(-size * 0.7,  size * 0.7); ctx.lineTo(size * 0.7, -size * 0.7);
          ctx.stroke();
          break;
        case "star":
          for (let k = 0; k < 5; k++) {
            const oA = (k * 2 * Math.PI) / 5;
            const iA = ((k + 0.5) * 2 * Math.PI) / 5;
            const ox = Math.cos(oA) * size,        oy = Math.sin(oA) * size;
            const ix = Math.cos(iA) * size * 0.5,  iy = Math.sin(iA) * size * 0.5;
            if (k === 0) ctx.moveTo(ox, oy); else ctx.lineTo(ox, oy);
            ctx.lineTo(ix, iy);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          break;
      }
      ctx.restore();
    }
  }
}

window.CanvasSnow = CanvasSnow;
