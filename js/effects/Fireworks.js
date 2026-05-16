// Faithful port of apps/canvas/src/core/effects/classes/Fireworks.ts
// — same params, patterns and physics, no React / no NextJS deps.

class Fireworks extends BaseEffect {
  constructor() {
    super({
      id: "fireworks",
      name: "Fireworks",
      description: "Spectacular fireworks display with colorful explosions and trails",
      category: "particle",
    });

    this.fireworks = [];
    this.lastFireworkTime = 0;
    this.burstCooldown = 0;
    this.mouse = { x: 0, y: 0, active: false };
    this._mouseHandlers = null;
  }

  onInit() {
    this.fireworks = [];
    this.time = 0;
    this.lastFireworkTime = 0;
    this.burstCooldown = 0;
    this._attachMouse();
  }

  onDestroy() {
    if (this._mouseHandlers) this._mouseHandlers.detach();
    this.fireworks = [];
  }

  _attachMouse() {
    if (!this.canvas) return;
    const move = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) * (this.canvas.width / rect.width);
      const y = (e.clientY - rect.top) * (this.canvas.height / rect.height);
      this.mouse.x = x;
      this.mouse.y = y;
      this.mouse.active = true;
    };
    const leave = () => { this.mouse.active = false; };
    const touch = (e) => {
      if (!e.touches[0]) return;
      e.preventDefault();
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = (e.touches[0].clientX - rect.left) * (this.canvas.width / rect.width);
      this.mouse.y = (e.touches[0].clientY - rect.top) * (this.canvas.height / rect.height);
      this.mouse.active = true;
    };
    this.canvas.addEventListener("mousemove", move);
    this.canvas.addEventListener("mouseleave", leave);
    this.canvas.addEventListener("touchmove", touch, { passive: false });
    this._mouseHandlers = {
      detach: () => {
        this.canvas.removeEventListener("mousemove", move);
        this.canvas.removeEventListener("mouseleave", leave);
        this.canvas.removeEventListener("touchmove", touch);
      },
    };
  }

  render(ctx, p, dt) {
    const w = this.width, h = this.height;
    if (w <= 0 || h <= 0) return;

    const speed = p.animationSpeed ?? 1;
    this.time += dt * speed;

    // off switches (parity with v3)
    if (p.launchQuantity === 0 || p.particlesPerExplosion === 0) {
      this.fireworks = [];
      ctx.clearRect(0, 0, w, h);
      return;
    }

    ctx.clearRect(0, 0, w, h);

    // initial seed
    if (this.fireworks.length === 0 && this.time > 0) {
      const n = Math.min(p.launchQuantity, 4);
      for (let i = 0; i < n; i++) this._launch(p);
    }

    this._physics(p, speed);

    // launch cadence
    if (p.burstMode) {
      if (this.burstCooldown <= 0) {
        const n = Math.min(p.launchQuantity, 6);
        for (let i = 0; i < n; i++) {
          setTimeout(() => this._launch(p), i * 50);
        }
        this.burstCooldown = Math.max(1000, 2000 / p.launchRate);
      }
      this.burstCooldown -= 16 * speed;
    } else {
      // Continuous mode: each interval we launch p.launchQuantity rockets.
      // (v3 only ever launched one per tick — that's why the slider felt dead.)
      const interval = Math.max(100, 1000 / p.launchRate);
      if (this.time - this.lastFireworkTime > interval) {
        const n = Math.max(1, Math.min(p.launchQuantity, 8));
        for (let i = 0; i < n; i++) this._launch(p);
        this.lastFireworkTime = this.time;
      }
    }

    if (p.glowIntensity > 0) {
      ctx.shadowBlur = p.glowRadius * p.glowIntensity;
    }

    this._draw(ctx, p);

    ctx.shadowBlur = 0;
  }

  // ---- helpers ----
  _pickColor(p) {
    if (p.multiColorMode) {
      const hue = (Math.random() * 360) | 0;
      const sat = 70 + ((Math.random() * 30) | 0);
      const lit = 50 + ((Math.random() * 30) | 0);
      return `hsl(${hue}, ${sat}%, ${lit}%)`;
    }
    const base = [p.primaryColor, p.secondaryColor];
    if (p.colorVariation > 0) {
      const c = base[(Math.random() * base.length) | 0];
      return this._varyColor(c, p.colorVariation);
    }
    return base[(Math.random() * base.length) | 0];
  }

  _varyColor(hex, amount) {
    const rgb = this.hexToRgb(hex);
    const v = amount * 255;
    const r = this.clamp(rgb[0] + (Math.random() - 0.5) * v, 0, 255);
    const g = this.clamp(rgb[1] + (Math.random() - 0.5) * v, 0, 255);
    const b = this.clamp(rgb[2] + (Math.random() - 0.5) * v, 0, 255);
    return `#${[r, g, b].map(x => Math.round(x).toString(16).padStart(2, "0")).join("")}`;
  }

  _launch(p) {
    this.fireworks.push({
      x: Math.random() * this.width * 0.8 + this.width * 0.1,
      y: this.height,
      targetY: Math.random() * this.height * 0.4 + this.height * 0.1,
      vx: (Math.random() - 0.5) * 2,
      vy: -(8 + Math.random() * p.velocity),
      color: this._pickColor(p),
      exploded: false,
      particles: [],
      life: 0,
    });
  }

  _physics(p, speed) {
    this.fireworks = this.fireworks.filter(fw => {
      fw.life += speed;

      if (!fw.exploded) {
        fw.x += fw.vx * speed;
        fw.y += fw.vy * speed;
        fw.vy += p.gravity * 0.1 * speed;
        if (fw.y <= fw.targetY || fw.vy > -2) this._explode(fw, p);
      } else {
        fw.particles = fw.particles.filter(pt => {
          if (p.trailLength > 0) {
            pt.trail.unshift({ x: pt.x, y: pt.y, opacity: pt.opacity });
            if (pt.trail.length > p.trailLength) pt.trail.pop();
          }
          if (p.enableMouseInteraction && this.mouse.active && p.mouseInfluence > 0) {
            const dx = this.mouse.x - pt.x, dy = this.mouse.y - pt.y;
            const dist = Math.hypot(dx, dy);
            const max = 150 * p.mouseInfluence;
            if (dist < max && dist > 0) {
              const f = ((max - dist) / max) * p.mouseInfluence * 0.5;
              pt.vx += (dx / dist) * f;
              pt.vy += (dy / dist) * f;
            }
          }
          // particle spin (from registry param)
          if (p.particleSpin > 0) {
            const ang = p.particleSpin * 0.05 * speed;
            const cs = Math.cos(ang), sn = Math.sin(ang);
            const nx = pt.vx * cs - pt.vy * sn;
            const ny = pt.vx * sn + pt.vy * cs;
            pt.vx = nx; pt.vy = ny;
          }
          pt.x += pt.vx * speed;
          pt.y += pt.vy * speed;
          pt.vy += p.gravity * 0.3 * speed;
          pt.vx *= 0.99; pt.vy *= 0.99;
          pt.life += speed * (2 / p.fadeDuration);
          pt.opacity = Math.max(0, 1 - pt.life / pt.maxLife);
          return pt.opacity > 0.05;
        });
      }
      return fw.particles.length > 0 || (!fw.exploded && fw.life < 300);
    });
  }

  _explode(fw, p) {
    fw.exploded = true;
    fw.particles = [];
    const count = Math.min(p.particlesPerExplosion, 25);
    const intensity = p.explosionIntensity ?? 1;
    // explosionSpread is degrees of arc the radial patterns fill (90–360).
    // Centred upward so partial spreads bloom up from the burst point.
    const arc = (p.explosionSpread / 360) * Math.PI * 2;
    const arcStart = -Math.PI / 2 - arc / 2;

    for (let i = 0; i < count; i++) {
      let angle, speed;
      switch (p.patternType) {
        case "star": {
          // shape-defined — spread doesn't apply
          const point = i % 5;
          angle = (point * 72 * Math.PI) / 180 + (Math.random() - 0.5) * 0.3;
          speed = (p.explosionSize * 0.15) + (i % 2 === 0 ? 2 : 1);
          break;
        }
        case "heart": {
          // shape-defined — spread doesn't apply
          const t = (i / count) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          angle = Math.atan2(hy, hx);
          speed = p.explosionSize * 0.08 + Math.random() * 2;
          break;
        }
        case "ring":
          angle = arcStart + (i / count) * arc;
          speed = p.explosionSize * 0.12 + (Math.random() - 0.5) * 0.5;
          break;
        case "double":
          angle = arcStart + (i / count) * arc;
          speed = p.explosionSize * 0.1 * (i % 2 === 0 ? 1 : 0.6);
          break;
        case "spiral":
          angle = arcStart + (i / count) * arc * 2 + i * 0.1;
          speed = p.explosionSize * 0.05 + (i / count) * 3;
          break;
        default: // circular
          angle = arcStart + (i / count) * arc;
          speed = p.explosionSize * 0.1 + Math.random() * 3;
      }
      speed *= intensity;

      let color = fw.color;
      if (p.colorVariation > 0 && Math.random() < 0.7) color = this._varyColor(fw.color, p.colorVariation);

      fw.particles.push({
        x: fw.x, y: fw.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * p.particleSizeRange + 1,
        opacity: 1,
        color,
        life: 0,
        maxLife: (60 + Math.random() * 40) * p.fadeDuration,
        trail: [],
      });
    }
  }

  _draw(ctx, p) {
    const glow = p.glowIntensity > 0;
    for (const fw of this.fireworks) {
      if (!fw.exploded) {
        const rgb = this.hexToRgb(fw.color);
        ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},1)`;
        if (glow) ctx.shadowColor = fw.color;
        ctx.beginPath();
        ctx.arc(fw.x, fw.y, 3, 0, Math.PI * 2);
        ctx.fill();

        if (p.sparkTrail) {
          for (let i = 0; i < 3; i++) {
            const sx = fw.x + (Math.random() - 0.5) * 10;
            const sy = fw.y + Math.random() * 20;
            ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${Math.random() * 0.8})`;
            ctx.beginPath();
            ctx.arc(sx, sy, Math.random() * 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else {
        for (const pt of fw.particles) {
          const rgb = this.hexToRgb(pt.color);
          if (p.trailLength > 0 && pt.trail.length > 0) {
            for (let i = 0; i < pt.trail.length; i++) {
              const tp = pt.trail[i];
              const op = tp.opacity * (1 - i / pt.trail.length) * 0.5;
              ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${op})`;
              ctx.beginPath();
              ctx.arc(tp.x, tp.y, pt.size * 0.5, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${pt.opacity})`;
          if (glow) ctx.shadowColor = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
          ctx.fill();

          if (p.secondaryExplosion && pt.life > pt.maxLife * 0.7 && pt.life < pt.maxLife * 0.8 && Math.random() < 0.01) {
            for (let j = 0; j < 4; j++) {
              const ang = (j / 4) * Math.PI * 2 + Math.random() * 0.5;
              const sp = 1 + Math.random() * 2;
              fw.particles.push({
                x: pt.x, y: pt.y,
                vx: Math.cos(ang) * sp,
                vy: Math.sin(ang) * sp,
                size: Math.random() * 1.5 + 0.5,
                opacity: 0.8,
                color: pt.color,
                life: 0,
                maxLife: 30 + Math.random() * 20,
                trail: [],
              });
            }
          }
        }
      }
    }
  }
}

window.Fireworks = Fireworks;
