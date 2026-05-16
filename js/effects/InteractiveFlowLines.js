// Interactive Flow Lines — mouse-attracted curving trails through a flow
// field. Port of v3 InteractiveFlowLines.ts. Presets removed (they were
// silent slider overrides — confusing UX); sliders are the only knobs
// now, which means every control produces visible change.

class InteractiveFlowLines extends BaseEffect {
  constructor() {
    super({
      id: "interactiveFlowLines",
      name: "Flow Lines",
      description: "Mouse-tracking flow trails through a noise field",
      category: "flow",
    });
    this.trails = [];
    this.t = 0;
    this.mouse = { x: 0, y: 0, lastX: 0, lastY: 0, vx: 0, vy: 0, active: false };
    this._mouseHandlers = null;
    this._lastCount = 0;
    this._lastLength = 0;
  }

  onInit() {
    this.trails = [];
    this.t = 0;
    this._attachMouse();
  }

  onDestroy() {
    if (this._mouseHandlers) this._mouseHandlers.detach();
    this.trails = [];
  }

  onResize() { this.trails = []; }

  _attachMouse() {
    if (!this.canvas) return;
    const move = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const sx = this.canvas.width / rect.width;
      const sy = this.canvas.height / rect.height;
      this.mouse.lastX = this.mouse.x;
      this.mouse.lastY = this.mouse.y;
      this.mouse.x = (e.clientX - rect.left) * sx;
      this.mouse.y = (e.clientY - rect.top) * sy;
      this.mouse.vx = this.mouse.x - this.mouse.lastX;
      this.mouse.vy = this.mouse.y - this.mouse.lastY;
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

  _initTrails(p) {
    this.trails = [];
    const n = Math.min(p.lineCount, 50);
    for (let i = 0; i < n; i++) {
      const angle = Math.random() * Math.PI * 2;
      this.trails.push({
        id: i,
        points: [{
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          alpha: 1,
          age: 0,
          maxAge: 100,
        }],
        vx: Math.cos(angle) * 2,
        vy: Math.sin(angle) * 2,
        maxLength: Math.max(5, Math.min(p.lineLength / 10, 50)),
        useSecondary: i % 2 === 1,
      });
    }
  }

  render(ctx, p, dt) {
    const w = this.width, h = this.height;
    if (w <= 0 || h <= 0) return;
    if (p.lineCount === 0 || p.lineOpacity === 0) {
      this.trails = [];
      ctx.clearRect(0, 0, w, h);
      return;
    }

    if (
      this.trails.length !== Math.min(p.lineCount, 50) ||
      Math.abs(p.lineLength - this._lastLength) > 1
    ) {
      this._initTrails(p);
      this._lastCount = p.lineCount;
      this._lastLength = p.lineLength;
    }

    this.t += dt * p.animationSpeed * 0.016;

    ctx.clearRect(0, 0, w, h);

    if (p.glowIntensity > 0) {
      ctx.shadowBlur = Math.min(20, p.glowIntensity * 8);
      ctx.shadowColor = p.primaryColor;
    } else {
      ctx.shadowBlur = 0;
    }

    this._update(p);
    this._draw(ctx, p);

    ctx.shadowBlur = 0;
  }

  _update(p) {
    const time = this.t * 1000;
    for (let i = this.trails.length - 1; i >= 0; i--) {
      const tr = this.trails[i];
      if (tr.points.length === 0) {
        this.trails.splice(i, 1);
        continue;
      }
      const last = tr.points[tr.points.length - 1];

      let mx = tr.vx * p.flowSpeed * p.animationSpeed + Math.sin(time * 0.001) * p.turbulence;
      let my = tr.vy * p.flowSpeed * p.animationSpeed + Math.cos(time * 0.001) * p.turbulence;

      if (p.flowCurvature > 0) {
        const curl = Math.sin(time * 0.0005 + tr.id) * p.flowCurvature * p.animationSpeed;
        mx += Math.cos(time * 0.001 + tr.id) * curl;
        my += Math.sin(time * 0.001 + tr.id) * curl;
      }

      if (p.enableMouseInteraction && this.mouse.active) {
        const dx = this.mouse.x - last.x, dy = this.mouse.y - last.y;
        const dist = Math.hypot(dx, dy);
        const radius = 300 * p.mouseInfluence;
        if (dist > 0 && dist < radius) {
          const force = (1 - dist / radius) * p.mouseInfluence * 4;
          mx += (dx / dist) * force + this.mouse.vx * 0.2;
          my += (dy / dist) * force + this.mouse.vy * 0.2;
        }
      }

      const nx = last.x + mx, ny = last.y + my;
      // Bounce off edges
      let bx = tr.vx, by = tr.vy;
      let cx = nx, cy = ny;
      if (cx < 0) { cx = 0; bx = -bx; }
      else if (cx > this.width) { cx = this.width; bx = -bx; }
      if (cy < 0) { cy = 0; by = -by; }
      else if (cy > this.height) { cy = this.height; by = -by; }
      tr.vx = bx; tr.vy = by;

      tr.points.push({
        x: cx,
        y: cy,
        alpha: 1,
        age: 0,
        maxAge: Math.max(30, 120 / (p.trailFade * 50)),
      });

      // Age and trim
      for (let j = tr.points.length - 1; j >= 0; j--) {
        const pt = tr.points[j];
        pt.age++;
        if (pt.age > pt.maxAge) tr.points.splice(j, 1);
        else pt.alpha = Math.max(0, 1 - pt.age / pt.maxAge);
      }
      if (tr.points.length > tr.maxLength) {
        tr.points.splice(0, tr.points.length - tr.maxLength);
      }
    }
  }

  _draw(ctx, p) {
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = p.lineWidth;
    const rgbA = this.hexToRgb(p.primaryColor);
    const rgbB = this.hexToRgb(p.secondaryColor);
    for (const tr of this.trails) {
      if (tr.points.length < 2) continue;
      const rgb = tr.useSecondary ? rgbB : rgbA;
      for (let i = 1; i < tr.points.length; i++) {
        const a = tr.points[i - 1], b = tr.points[i];
        if (b.alpha <= 0.1) continue;
        ctx.strokeStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${b.alpha * p.lineOpacity})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }
}

window.InteractiveFlowLines = InteractiveFlowLines;
