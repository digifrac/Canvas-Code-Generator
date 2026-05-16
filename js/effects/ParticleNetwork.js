// Particle Network — drifting dots with proximity connections.
// Port of v3 ParticleNetwork.ts. All 6 connection patterns preserved
// (standard / star / mesh / ring / tree / random).

class ParticleNetwork extends BaseEffect {
  constructor() {
    super({
      id: "particleNetwork",
      name: "Particle Network",
      description: "Connected drifting particles — interactive network visualization",
      category: "network",
    });
    this.particles = [];
    this.connections = [];
    this.colorPalette = [];
    this.mouse = { x: 0, y: 0, active: false };
    this._mouseHandlers = null;
    this._lastCount = 0;
    this._lastMulti = null;
    this._lastVariation = null;
    this._lastPrimary = null;
  }

  onInit() {
    this.particles = [];
    this.connections = [];
    this._attachMouse();
  }

  onDestroy() {
    if (this._mouseHandlers) this._mouseHandlers.detach();
    this.particles = [];
    this.connections = [];
  }

  onResize() {
    // Rescatter particles into new bounds
    if (this.particles.length === 0) return;
    for (const pt of this.particles) {
      if (pt.x > this.width)  pt.x = Math.random() * this.width;
      if (pt.y > this.height) pt.y = Math.random() * this.height;
    }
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

  _buildPalette(p) {
    if (!p.multiColorMode) return [p.primaryColor];
    // 30-colour rainbow base, sampled down to colorVariation count
    const rainbow = [
      "#FF0000","#FF4500","#FF7F00","#FFA500","#FFFF00","#ADFF2F","#00FF00",
      "#00FA9A","#00CED1","#00BFFF","#0000FF","#4169E1","#8A2BE2","#9400D3",
      "#FF00FF","#FF1493","#DC143C","#FF69B4","#BA55D3","#7FFF00","#32CD32",
      "#20B2AA","#48D1CC","#9370DB","#EE82EE","#FFC0CB","#FFB6C1","#FFA07A",
      "#FF6347","#FF8C00",
    ];
    const n = Math.max(2, Math.min(rainbow.length, p.colorVariation | 0));
    const step = Math.max(1, Math.floor(rainbow.length / n));
    const out = [];
    for (let i = 0; i < n; i++) out.push(rainbow[(i * step) % rainbow.length]);
    return out;
  }

  _initParticles(p) {
    this.colorPalette = this._buildPalette(p);
    this.particles = [];
    for (let i = 0; i < p.particleCount; i++) {
      const color = this.colorPalette[(Math.random() * this.colorPalette.length) | 0];
      // Heading-based drift: each particle has a heading angle and a
      // baseline drift speed. Each frame the heading curves by a tiny
      // amount (no abrupt direction changes), and velocity smoothly
      // chases cos/sin of the current heading. Speed is high enough that
      // motion is above the canvas sub-pixel shimmer threshold.
      const ang0 = Math.random() * Math.PI * 2;
      const speed0 = 0.6 + Math.random() * 0.6;
      this.particles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: Math.cos(ang0) * speed0,
        vy: Math.sin(ang0) * speed0,
        heading: ang0,
        driftSpeed: speed0,
        size: Math.random() * 2 + 1,
        opacity: Math.random() * 0.5 + 0.5,
        color,
        baseColor: color,
        intensity: Math.random() * 0.5 + 0.5,
        trail: [],
        fadePhase: Math.random() * Math.PI * 2,
        // Breathing lifecycle (used when fade mode is off): each particle
        // has its own staggered cycle so the canvas as a whole "breathes"
        // organically rather than pulsing in unison.
        life: Math.random() * 1000,
        maxLife: 1000 + Math.random() * 2000,
      });
    }
  }

  _recolorParticles(p) {
    this.colorPalette = this._buildPalette(p);
    for (const pt of this.particles) {
      const c = this.colorPalette[(Math.random() * this.colorPalette.length) | 0];
      pt.color = c;
      pt.baseColor = c;
    }
  }

  render(ctx, p, dt) {
    const w = this.width, h = this.height;
    if (w <= 0 || h <= 0) return;
    if (p.particleCount === 0) {
      this.particles = [];
      ctx.clearRect(0, 0, w, h);
      return;
    }

    // (Re-)init on count change
    if (this.particles.length !== p.particleCount) {
      this._initParticles(p);
      this._lastCount = p.particleCount;
    }
    // Recolour on color-mode change without dropping particles
    const colorChanged =
      p.multiColorMode !== this._lastMulti ||
      (p.multiColorMode && p.colorVariation !== this._lastVariation) ||
      (!p.multiColorMode && p.primaryColor !== this._lastPrimary);
    if (colorChanged) {
      this._recolorParticles(p);
      this._lastMulti = p.multiColorMode;
      this._lastVariation = p.colorVariation;
      this._lastPrimary = p.primaryColor;
    }

    ctx.clearRect(0, 0, w, h);

    this._updateParticles(p, dt);
    if (p.particleConnection) this._buildConnections(p);
    else this.connections.length = 0;

    if (p.particleConnection) this._drawConnections(ctx, p);
    this._drawParticles(ctx, p);
    ctx.shadowBlur = 0;
  }

  _updateParticles(p, dt) {
    // Heading curves continuously by a tiny amount each frame — no
    // abrupt direction changes, no per-frame Brownian jitter. Variance
    // controls how aggressively the heading curves: 0 = ballistic
    // straight lines forever, higher = wider arcs.
    const headingDrift = 0.01 * p.particleSpeedVariance;
    const trailMax = Math.max(0, Math.floor(p.trailLength * 3));

    for (const pt of this.particles) {
      // Trail
      if (trailMax > 0) {
        pt.trail.unshift({ x: pt.x, y: pt.y });
        if (pt.trail.length > trailMax) pt.trail.pop();
      } else {
        pt.trail.length = 0;
      }

      // Smooth heading perturbation: angle drifts by small ±delta each
      // frame. Particles trace gentle curves through space instead of
      // jumping between random directions.
      if (headingDrift > 0) {
        pt.heading += (Math.random() - 0.5) * headingDrift;
      }
      // Velocity gently chases cos/sin of the heading. Fast enough
      // smoothing that mouse pokes recover quickly, slow enough that
      // visible motion is fluid.
      const targetVx = Math.cos(pt.heading) * pt.driftSpeed;
      const targetVy = Math.sin(pt.heading) * pt.driftSpeed;
      pt.vx += (targetVx - pt.vx) * 0.04;
      pt.vy += (targetVy - pt.vy) * 0.04;

      // Mouse attraction
      if (p.enableMouseInteraction && this.mouse.active) {
        const dx = this.mouse.x - pt.x, dy = this.mouse.y - pt.y;
        const dist = Math.hypot(dx, dy);
        const max = 200 * p.mouseInfluence;
        if (dist > 0 && dist < max) {
          const nd = dist / max;
          const force = Math.pow(1 - nd, 2) * p.mouseInfluence * 4;
          pt.vx += (dx / dist) * force;
          pt.vy += (dy / dist) * force;
          pt.intensity = Math.min(2.5, pt.intensity + (1 - nd) * p.mouseInfluence);
          if (nd < 0.3) pt.opacity = Math.min(1, pt.opacity + (1 - nd) * 0.5);
        }
      }

      pt.x += pt.vx * p.animationSpeed * dt;
      pt.y += pt.vy * p.animationSpeed * dt;

      // Wrap
      if (pt.x < 0) pt.x = this.width;
      else if (pt.x > this.width) pt.x = 0;
      if (pt.y < 0) pt.y = this.height;
      else if (pt.y > this.height) pt.y = 0;

      // Fade mode: pulse opacity sinusoidally between min/max
      if (p.particleFadeMode) {
        pt.fadePhase += dt * p.fadeSpeed * 0.05 * p.animationSpeed;
        const f = (Math.sin(pt.fadePhase) + 1) / 2;
        pt.opacity = p.fadeMinOpacity + (p.fadeMaxOpacity - p.fadeMinOpacity) * f;
      } else {
        // Organic "breathing" — particle opacity rises and falls across
        // its life cycle. When life exceeds maxLife, it resets and
        // intensity rerolls. Each particle's cycle is offset, so the
        // canvas pulses organically rather than in lockstep.
        pt.life += dt * 60 * p.animationSpeed;
        if (pt.life > pt.maxLife) {
          pt.life = 0;
          pt.intensity = Math.random() * 0.5 + 0.5;
        }
        const lifeRatio = pt.life / pt.maxLife;
        pt.opacity = (Math.sin(lifeRatio * Math.PI) * 0.7 + 0.3) * (0.8 + pt.intensity * 0.4);
      }

      pt.intensity = Math.max(0.5, pt.intensity * 0.995);
    }
  }

  _buildConnections(p) {
    this.connections.length = 0;
    const baseDist = p.connectionDistance;
    const mouseBoost = this.mouse.active ? 1 + p.mouseInfluence * 1.2 : 1;
    const maxDist = baseDist * (0.7 + p.mouseInfluence * 0.5) * mouseBoost;
    switch (p.networkPattern) {
      case "star":     this._patternStar(maxDist, p);     break;
      case "mesh":     this._patternMesh(maxDist, p);     break;
      case "ring":     this._patternRing(p);              break;
      case "tree":     this._patternTree(p);              break;
      case "random":   this._patternRandom(maxDist, p);   break;
      default:         this._patternStandard(maxDist, p); break;
    }
  }

  _patternStandard(maxDist, p) {
    const range = maxDist * 0.7;
    const perParticle = Math.max(1, Math.floor(p.networkDensity * 3));
    for (let i = 0; i < this.particles.length; i++) {
      const a = this.particles[i];
      const near = [];
      for (let j = i + 1; j < this.particles.length; j++) {
        const b = this.particles[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < range) near.push({ b, d });
      }
      near.sort((x, y) => x.d - y.d);
      for (let c = 0; c < Math.min(perParticle, near.length); c++) {
        const op = (1 - near[c].d / range) * Math.pow(p.networkDensity, 1.5) * 0.9;
        this.connections.push({ a, b: near[c].b, opacity: op });
      }
    }
  }

  _patternMesh(maxDist, p) {
    const range = maxDist * 1.2;
    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const a = this.particles[i], b = this.particles[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < range) {
          const op = (1 - d / range) * Math.pow(p.networkDensity, 1.2) * 0.8;
          this.connections.push({ a, b, opacity: Math.max(0.1, op) });
        }
      }
    }
  }

  _patternStar(_maxDist, p) {
    if (this.particles.length === 0) return;
    const cx = this.width / 2, cy = this.height / 2;
    let center = this.particles[0], best = Infinity;
    for (const pt of this.particles) {
      const d = Math.hypot(pt.x - cx, pt.y - cy);
      if (d < best) { best = d; center = pt; }
    }
    const op = Math.pow(p.networkDensity, 1.5) * 0.8;
    for (const pt of this.particles) {
      if (pt === center) continue;
      this.connections.push({ a: center, b: pt, opacity: op });
    }
  }

  _patternRing(p) {
    if (this.particles.length < 2) return;
    const cx = this.width / 2, cy = this.height / 2;
    const sorted = [...this.particles].sort(
      (a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx)
    );
    const op = Math.pow(p.networkDensity, 1.5) * 0.9;
    for (let i = 0; i < sorted.length; i++) {
      this.connections.push({ a: sorted[i], b: sorted[(i + 1) % sorted.length], opacity: op });
    }
  }

  _patternTree(p) {
    if (this.particles.length === 0) return;
    const connected = new Set([0]);
    while (connected.size < this.particles.length) {
      let best = null;
      for (let i = 0; i < this.particles.length; i++) {
        if (connected.has(i)) continue;
        for (const ci of connected) {
          const a = this.particles[ci], b = this.particles[i];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (!best || d < best.d) best = { from: ci, to: i, d };
        }
      }
      if (!best) break;
      connected.add(best.to);
      this.connections.push({
        a: this.particles[best.from],
        b: this.particles[best.to],
        opacity: Math.pow(p.networkDensity, 1.5) * 1.2,
      });
    }
  }

  _patternRandom(maxDist, p) {
    const perParticle = Math.max(1, Math.floor(p.networkDensity * 2));
    for (let i = 0; i < this.particles.length; i++) {
      const a = this.particles[i];
      const used = new Set();
      const n = ((Math.random() * perParticle) | 0) + 1;
      for (let c = 0; c < n; c++) {
        let attempts = 0, j;
        do { j = (Math.random() * this.particles.length) | 0; attempts++; }
        while ((j === i || used.has(j)) && attempts < 10);
        if (j === i || used.has(j)) continue;
        used.add(j);
        const b = this.particles[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < maxDist * 1.5) {
          this.connections.push({ a, b, opacity: Math.pow(p.networkDensity, 1.5) * 0.7 });
        }
      }
    }
  }

  _drawConnections(ctx, p) {
    const rgb = this.hexToRgb(p.secondaryColor);
    for (const conn of this.connections) {
      let alpha = conn.opacity * Math.pow(p.connectionIntensity, 0.8) * 1.5;
      let lw = p.connectionLineWidth;
      if (p.enableMouseInteraction && this.mouse.active) {
        const mx = (conn.a.x + conn.b.x) / 2, my = (conn.a.y + conn.b.y) / 2;
        const md = Math.hypot(this.mouse.x - mx, this.mouse.y - my);
        const mmax = 150 * p.mouseInfluence;
        if (md < mmax) {
          const f = (1 - md / mmax) * p.mouseInfluence;
          alpha = Math.min(1, alpha + f * 1.5);
          lw = lw * (1 + f * 2);
        }
      }
      ctx.strokeStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha})`;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(conn.a.x, conn.a.y);
      ctx.lineTo(conn.b.x, conn.b.y);
      ctx.stroke();
    }
  }

  _drawParticles(ctx, p) {
    const useGlow = p.glowIntensity > 0 && p.glowRadius > 0;
    for (const pt of this.particles) {
      const rgb = this.hexToRgb(pt.color);

      if (pt.trail.length > 0) {
        ctx.shadowBlur = 0;
        for (let i = 0; i < pt.trail.length; i++) {
          const tp = pt.trail[i];
          const ta = pt.opacity * p.particleOpacity * (1 - i / pt.trail.length) * 0.6;
          const ts = pt.size * p.particleSize * (1 - (i / pt.trail.length) * 0.7);
          ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${ta})`;
          ctx.beginPath();
          ctx.arc(tp.x, tp.y, Math.max(0.5, ts), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (useGlow) {
        ctx.shadowColor = pt.color;
        ctx.shadowBlur = p.glowRadius * p.glowIntensity * 1.5;
      } else {
        ctx.shadowBlur = 0;
      }
      const alpha = pt.opacity * p.particleOpacity;
      const size = pt.size * p.particleSize * (0.8 + pt.intensity * 0.4);
      ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

window.ParticleNetwork = ParticleNetwork;
