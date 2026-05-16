// Text Particle Reveal — text rendered to an off-screen canvas, then
// every text pixel becomes a particle that animates in from a scattered
// position. Port of v3 TextParticleReveal.ts, drastically slimmed:
// dropped Google Fonts loading drama, custom-font tab UI, and preset
// overrides. System fonts only — much simpler, much more reliable.

class TextParticleReveal extends BaseEffect {
  constructor() {
    super({
      id: "textParticleReveal",
      name: "Text Reveal",
      description: "Text revealed through scattered particles converging into form",
      category: "text",
    });
    this.particles = [];
    this.t = 0;
    this.progress = 0;
    this.tempCanvas = null;
    this.tempCtx = null;
    this._lastSig = "";
  }

  onInit() {
    this.particles = [];
    this.t = 0;
    this.progress = 0;
    this.tempCanvas = document.createElement("canvas");
    this.tempCtx = this.tempCanvas.getContext("2d", { willReadFrequently: true });
  }
  onDestroy() {
    this.particles = [];
    this.tempCanvas = null;
    this.tempCtx = null;
  }
  onResize() { this._lastSig = ""; /* triggers re-rasterise on next render */ }

  _signature(p) {
    return [
      p.textContent, p.fontFamily, p.fontWeight, p.textSize,
      p.letterSpacing, p.revealMode, p.scatterDistance,
      this.width, this.height,
    ].join("|");
  }

  _initFromText(p) {
    const w = this.width, h = this.height;
    if (w <= 0 || h <= 0) return;

    this.tempCanvas.width = w;
    this.tempCanvas.height = h;
    const tctx = this.tempCtx;
    tctx.clearRect(0, 0, w, h);

    const text = (p.textContent || "Canvas Code").slice(0, 100);
    const lines = text.split(/\\n|\n/).filter(l => l.length > 0);
    const fontSize = Math.max(8, p.textSize | 0);
    tctx.font = `${p.fontWeight} ${fontSize}px ${p.fontFamily}`;
    tctx.textAlign = "center";
    tctx.textBaseline = "middle";
    tctx.fillStyle = "#ffffff";

    const lineHeight = fontSize * 1.2;
    const startY = h / 2 - ((lines.length - 1) / 2) * lineHeight;
    const ls = p.letterSpacing | 0;
    for (let li = 0; li < lines.length; li++) {
      const y = startY + li * lineHeight;
      if (ls === 0) {
        tctx.fillText(lines[li], w / 2, y);
      } else {
        // Manual letter spacing
        const chars = [...lines[li]];
        let totalW = 0;
        for (const c of chars) totalW += tctx.measureText(c).width;
        totalW += (chars.length - 1) * ls;
        let x = w / 2 - totalW / 2;
        for (const c of chars) {
          tctx.fillText(c, x + tctx.measureText(c).width / 2, y);
          x += tctx.measureText(c).width + ls;
        }
      }
    }

    // Sample text pixels via alpha
    const data = tctx.getImageData(0, 0, w, h).data;
    this.particles = [];
    const maxParticles = Math.min(p.particleCount, 4000);
    // Find bounds first to optimise sampling
    let minX = w, maxX = 0, minY = h, maxY = 0;
    for (let y = 0; y < h; y += 4) {
      for (let x = 0; x < w; x += 4) {
        if (data[(y * w + x) * 4 + 3] > 50) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (minX > maxX) return;

    // Step size adapts so we hit roughly maxParticles
    const area = (maxX - minX) * (maxY - minY);
    const step = Math.max(2, Math.floor(Math.sqrt(area / maxParticles)));

    for (let y = minY; y <= maxY && this.particles.length < maxParticles; y += step) {
      for (let x = minX; x <= maxX && this.particles.length < maxParticles; x += step) {
        if (data[(y * w + x) * 4 + 3] > 50) {
          const startPos = this._initialPos(x, y, w, h, p.revealMode, p.scatterDistance);
          this.particles.push({
            x: startPos[0], y: startPos[1],
            tx: x, ty: y,
            delay: this._delay(x, y, w, p.revealMode, p.formationDelay),
            alpha: 0,
            vx: 0, vy: 0,
            indexHue: (x + y) / 100,
          });
        }
      }
    }
  }

  _initialPos(tx, ty, w, h, mode, scatter) {
    switch (mode) {
      case "explosion":
        return [w / 2 + (Math.random() - 0.5) * scatter * 0.5,
                h / 2 + (Math.random() - 0.5) * scatter * 0.5];
      case "typewriter":
        return [-scatter, ty + (Math.random() - 0.5) * scatter * 0.2];
      case "wave":
        return [tx + (Math.random() - 0.5) * scatter,
                ty + Math.sin(tx * 0.02) * scatter];
      case "scatter":
        return [tx + (Math.random() - 0.5) * scatter * 3,
                ty + (Math.random() - 0.5) * scatter * 3];
      case "pulse":
        return [tx + Math.sin(tx * 0.05) * scatter,
                ty + Math.cos(ty * 0.05) * scatter];
      default: // converge
        return [w / 2 + (Math.random() - 0.5) * scatter * 4,
                h / 2 + (Math.random() - 0.5) * scatter * 4];
    }
  }

  _delay(tx, ty, w, mode, formationDelay) {
    switch (mode) {
      case "typewriter": return (tx / w) * formationDelay * 25;
      case "wave":       return (Math.sin(tx * 0.02) * 0.5 + 0.5) * formationDelay * 18;
      case "pulse":      return (Math.sin(tx * 0.05) * 0.5 + 0.5) * formationDelay * 15;
      case "explosion":  return Math.random() * formationDelay * 4;
      default:           return Math.random() * formationDelay * 12;
    }
  }

  render(ctx, p, dt) {
    const w = this.width, h = this.height;
    if (w <= 0 || h <= 0 || p.particleCount === 0) {
      ctx.clearRect(0, 0, w, h);
      return;
    }

    const sig = this._signature(p);
    if (sig !== this._lastSig) {
      this._lastSig = sig;
      this.progress = 0;
      this._initFromText(p);
    }

    this.t += dt * p.animationSpeed * 0.016;
    this.progress += dt * p.animationSpeed * p.revealSpeed;

    // Auto-loop after particleLife seconds at the formed state
    if (this.progress > 1 + p.particleLife) {
      this.progress = 0;
      // Reroll initial positions for variety
      for (const pt of this.particles) {
        const startPos = this._initialPos(pt.tx, pt.ty, w, h, p.revealMode, p.scatterDistance);
        pt.x = startPos[0];
        pt.y = startPos[1];
        pt.alpha = 0;
      }
    }

    ctx.clearRect(0, 0, w, h);
    const rgbA = this.hexToRgb(p.primaryColor);
    const rgbB = this.hexToRgb(p.secondaryColor);

    if (p.glowIntensity > 0) {
      ctx.shadowBlur = Math.min(20, p.glowIntensity * 6);
    } else {
      ctx.shadowBlur = 0;
    }

    for (const pt of this.particles) {
      const local = Math.max(0, this.progress * 50 - pt.delay);

      if (local < 1) {
        // Reveal phase — ease toward target
        const ease = 1 - Math.pow(1 - local, 3);
        const dx = pt.tx - pt.x, dy = pt.ty - pt.y;
        pt.x += dx * 0.15 * p.animationSpeed;
        pt.y += dy * 0.15 * p.animationSpeed;
        if (p.bounceIntensity > 0) {
          const bounce = Math.sin(local * Math.PI) * p.bounceIntensity * 5;
          pt.y += bounce * 0.1;
        }
        pt.alpha = Math.min(1, local * 2);
      } else if (local < 1 + p.particleLife) {
        // Hold at target
        pt.x = pt.tx;
        pt.y = pt.ty;
        pt.alpha = 1;
      } else {
        // Disperse if life finished (only when life < 4 — else permanent)
        if (p.particleLife < 4) {
          const dispProgress = (local - 1 - p.particleLife) * 0.3;
          if (dispProgress < 1) {
            pt.x += (Math.random() - 0.5) * p.animationSpeed;
            pt.y += (Math.random() - 0.5) * p.animationSpeed;
            pt.alpha = Math.max(0, 1 - dispProgress);
          }
        } else {
          pt.alpha = 1;
        }
      }

      if (pt.alpha <= 0) continue;
      // Color blend across particles
      const phase = (this.t * p.colorTransitionSpeed + pt.indexHue) % 1;
      const t = phase < 0.5 ? phase * 2 : (1 - phase) * 2;
      const r = Math.round(rgbA[0] * (1 - t) + rgbB[0] * t);
      const g = Math.round(rgbA[1] * (1 - t) + rgbB[1] * t);
      const b = Math.round(rgbA[2] * (1 - t) + rgbB[2] * t);
      const c = `rgb(${r},${g},${b})`;
      if (p.glowIntensity > 0) ctx.shadowColor = c;
      ctx.fillStyle = `rgba(${r},${g},${b},${pt.alpha})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, p.particleSize, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  }
}

window.TextParticleReveal = TextParticleReveal;
