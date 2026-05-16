// Neon Light Trails — glowing particles with HDR bloom (Tron aesthetic).
// Port of v3 NeonLightTrails.ts. Bloom capped to avoid the per-particle
// shadow performance cliff. Mouse-trail "ripple" removed (v3 effect was
// noisy and rarely useful).

class NeonLightTrails extends BaseEffect {
  constructor() {
    super({
      id: "neonLightTrails",
      name: "Neon Trails",
      description: "Glowing trails with HDR bloom — Tron aesthetic",
      category: "flow",
    });
    this.particles = [];
    this.t = 0;
    this._lastCount = 0;
    this._lastPathStyle = "";
  }

  onInit() {
    this.particles = [];
    this.t = 0;
  }

  onResize() { this.particles = []; }

  // Lightweight pseudo-noise (deterministic, fast). Not real Perlin but
  // good enough for organic-looking force perturbation.
  _noise(x, y) {
    const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
    return s - Math.floor(s);
  }

  _initParticles(p) {
    this.particles = [];
    const count = Math.min(p.particleCount, 200);
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        size: Math.random() * 3 + 2,
        intensity: Math.random() * 0.5 + 0.5,
        trail: [],
        useSecondary: i % 2 === 1,
      });
    }
  }

  render(ctx, p, dt) {
    const w = this.width, h = this.height;
    if (w <= 0 || h <= 0) return;
    if (p.particleCount === 0 || p.particleSize === 0 || p.particleOpacity === 0) {
      this.particles = [];
      ctx.clearRect(0, 0, w, h);
      return;
    }

    if (this.particles.length !== Math.min(p.particleCount, 200)) {
      this._initParticles(p);
      this._lastCount = p.particleCount;
    }

    this.t += dt * p.animationSpeed;
    ctx.clearRect(0, 0, w, h);

    this._update(p);

    // 'lighter' compositing gives the HDR neon glow — colors add together
    // where particles overlap, producing white-hot peaks.
    ctx.globalCompositeOperation = "lighter";
    this._draw(ctx, p);
    ctx.globalCompositeOperation = "source-over";
  }

  _update(p) {
    const speed = p.animationSpeed * p.particleNetworkSpeed * 0.5;
    const cplxFactor = p.pathComplexity * 2;
    for (let i = 0; i < this.particles.length; i++) {
      const pt = this.particles[i];

      // Path-style force perturbation
      if (p.pathComplexity > 0) {
        let fx = 0, fy = 0;
        switch (p.pathStyle) {
          case "spiral": {
            const a = this.t * 0.3 + i * 0.4;
            fx = Math.cos(a) * cplxFactor * 0.5;
            fy = Math.sin(a) * cplxFactor * 0.5;
            break;
          }
          case "angular": {
            // Sharp ±1 swings, changing direction abruptly
            fx = (Math.sin(this.t * 0.05 + i) > 0 ? 1 : -1) * cplxFactor * 0.5;
            fy = (Math.cos(this.t * 0.05 + i) > 0 ? 1 : -1) * cplxFactor * 0.5;
            break;
          }
          case "random": {
            fx = (Math.random() - 0.5) * cplxFactor;
            fy = (Math.random() - 0.5) * cplxFactor;
            break;
          }
          default: { // 'smooth' / perlin-style
            const nx = this._noise(pt.x * 0.05 + this.t * 0.3, pt.y * 0.05);
            const ny = this._noise(pt.x * 0.05, pt.y * 0.05 + this.t * 0.3);
            fx = (nx - 0.5) * cplxFactor;
            fy = (ny - 0.5) * cplxFactor;
          }
        }
        pt.vx += fx;
        pt.vy += fy;
      }

      // Energy pulse — modulate intensity rhythmically
      if (p.energyPulse > 0) {
        const pulse = Math.sin(this.t * 0.05 + i * 0.5) * p.energyPulse;
        pt.intensity = Math.max(0.1, Math.min(2.5, 0.7 + pulse));
      }

      pt.x += pt.vx * speed;
      pt.y += pt.vy * speed;

      // Damping (more for complex paths)
      const damp = 0.98 - p.pathComplexity * 0.02;
      pt.vx *= damp;
      pt.vy *= damp;

      // Determine current trail-point colour
      let color;
      if (p.multiColorMode) {
        const hue = (i * 137.5) % 360;
        color = `hsl(${hue},100%,55%)`;
      } else if (p.neonColorCycleSpeed > 0) {
        const hue = (this.t * p.neonColorCycleSpeed * 50 + i * 30) % 360;
        color = `hsl(${hue},100%,55%)`;
      } else {
        color = pt.useSecondary ? p.secondaryColor : p.primaryColor;
      }

      // Add new trail point if particle moved enough (avoids over-dense trails)
      const last = pt.trail[0];
      const spacing = Math.max(1, 3 - p.pathComplexity);
      if (!last || Math.abs(pt.x - last.x) > spacing || Math.abs(pt.y - last.y) > spacing) {
        pt.trail.unshift({
          x: pt.x, y: pt.y,
          color,
          age: 0,
          maxAge: Math.max(5, 25 - p.pathComplexity * 5),
        });
      }
      // Age + cull
      for (let j = pt.trail.length - 1; j >= 0; j--) {
        pt.trail[j].age++;
        if (pt.trail[j].age >= pt.trail[j].maxAge) pt.trail.splice(j, 1);
      }

      // Wrap or bounce
      if (p.pathComplexity > 1.0) {
        if (pt.x < 0) pt.x = this.width;
        else if (pt.x > this.width) pt.x = 0;
        if (pt.y < 0) pt.y = this.height;
        else if (pt.y > this.height) pt.y = 0;
      } else {
        if (pt.x < 0 || pt.x > this.width) pt.vx *= -1;
        if (pt.y < 0 || pt.y > this.height) pt.vy *= -1;
        pt.x = this.clamp(pt.x, 0, this.width);
        pt.y = this.clamp(pt.y, 0, this.height);
      }
    }
  }

  _draw(ctx, p) {
    // Pre-compute capped bloom values once per frame. shadowBlur is
    // expensive; cap at 25 (visual ceiling — beyond that bloom mush
    // blends together) and skip glow on tiny low-intensity points.
    const trailBloom = (p.bloomIntensity > 0 && p.bloomRadius > 0)
      ? Math.min(25, p.bloomRadius * p.bloomIntensity)
      : 0;
    const headBloom = (p.bloomIntensity > 0 && p.bloomRadius > 0)
      ? Math.min(35, p.bloomRadius * p.bloomIntensity * 1.5)
      : 0;

    for (const pt of this.particles) {
      // Trail
      if (p.trailIntensity > 0) {
        for (let i = 0; i < pt.trail.length; i++) {
          const tp = pt.trail[i];
          const fade = 1 - i / Math.max(pt.trail.length, 1);
          const ageFade = 1 - tp.age / tp.maxAge;
          const alpha = p.particleOpacity * p.trailIntensity * fade * ageFade;
          if (alpha < 0.05) continue;
          const size = p.particleSize * (1 - i / (pt.trail.length * 2));
          if (size <= 0.5) continue;
          ctx.globalAlpha = alpha;
          ctx.fillStyle = tp.color;
          if (trailBloom > 0) {
            ctx.shadowColor = tp.color;
            ctx.shadowBlur = trailBloom;
          } else {
            ctx.shadowBlur = 0;
          }
          ctx.beginPath();
          ctx.arc(tp.x, tp.y, size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Head particle (always brightest)
      const headColor = p.multiColorMode
        ? `hsl(${(this.particles.indexOf(pt) * 137.5) % 360},100%,55%)`
        : (pt.useSecondary ? p.secondaryColor : p.primaryColor);

      ctx.globalAlpha = Math.min(1, pt.intensity * p.particleOpacity);
      ctx.fillStyle = headColor;
      if (headBloom > 0) {
        ctx.shadowColor = headColor;
        ctx.shadowBlur = headBloom;
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, p.particleSize, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }
}

window.NeonLightTrails = NeonLightTrails;
