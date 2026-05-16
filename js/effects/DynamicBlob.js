// Dynamic Blob — fluid morphing radial-gradient blobs.
// Port of v3 DynamicBlob.ts with all 5 patterns intact.

class DynamicBlob extends BaseEffect {
  constructor() {
    super({
      id: "dynamicBlob",
      name: "Dynamic Blob",
      description: "Fluid morphing gradient blobs",
      category: "blob",
    });
    this.points = [];
    this.t = 0;
    this.mouse = { x: 0, y: 0, active: false };
    this._mouseHandlers = null;
    this._lastCount = 0;
    this._lastPattern = "";
    this._lastSpread = -1;
  }

  onInit() {
    this.points = [];
    this.t = 0;
    this._attachMouse();
  }

  onDestroy() {
    if (this._mouseHandlers) this._mouseHandlers.detach();
    this.points = [];
  }

  onResize() { this.points = []; /* recompute on next render */ }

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

  _initBlobs(p) {
    this.points = [];
    if (p.blobCount === 0) return;
    const cx = this.width / 2, cy = this.height / 2;
    const spread = Math.min(this.width, this.height) * 0.15 * p.blobSpread;

    switch (p.blobPattern) {
      case "random":
        for (let i = 0; i < p.blobCount; i++) {
          const x = (Math.random() * 0.8 + 0.1) * this.width;
          const y = (Math.random() * 0.8 + 0.1) * this.height;
          this.points.push({ x, y, vx: 0, vy: 0, targetX: x, targetY: y, originalX: x, originalY: y });
        }
        break;
      case "grid": {
        const cols = Math.ceil(Math.sqrt(p.blobCount));
        const rows = Math.ceil(p.blobCount / cols);
        const gw = this.width * 0.6 * p.blobSpread;
        const gh = this.height * 0.6 * p.blobSpread;
        const cw = gw / Math.max(1, cols - 1);
        const ch = gh / Math.max(1, rows - 1);
        for (let i = 0; i < p.blobCount; i++) {
          const c = i % cols, r = Math.floor(i / cols);
          const x = cx - gw / 2 + (cols === 1 ? 0 : cw * c);
          const y = cy - gh / 2 + (rows === 1 ? 0 : ch * r);
          this.points.push({ x, y, vx: 0, vy: 0, targetX: x, targetY: y, originalX: x, originalY: y });
        }
        break;
      }
      case "wave": {
        const ww = this.width * 0.8 * p.blobSpread;
        const wa = Math.min(this.width, this.height) * 0.15 * p.blobSpread;
        for (let i = 0; i < p.blobCount; i++) {
          const t = p.blobCount === 1 ? 0.5 : i / (p.blobCount - 1);
          const x = cx - ww / 2 + ww * t;
          const y = cy + Math.sin(t * Math.PI * 3) * wa;
          this.points.push({ x, y, vx: 0, vy: 0, targetX: x, targetY: y, originalX: x, originalY: y });
        }
        break;
      }
      case "cluster": {
        const cr = Math.min(this.width, this.height) * 0.25 * p.blobSpread;
        for (let i = 0; i < p.blobCount; i++) {
          const a = Math.random() * Math.PI * 2;
          const d = Math.random() * cr;
          const x = cx + Math.cos(a) * d;
          const y = cy + Math.sin(a) * d;
          this.points.push({ x, y, vx: 0, vy: 0, targetX: x, targetY: y, originalX: x, originalY: y });
        }
        break;
      }
      case "circle":
      default:
        for (let i = 0; i < p.blobCount; i++) {
          const a = (i / p.blobCount) * Math.PI * 2;
          const x = cx + Math.cos(a) * spread;
          const y = cy + Math.sin(a) * spread;
          this.points.push({ x, y, vx: 0, vy: 0, targetX: x, targetY: y, originalX: x, originalY: y });
        }
    }
  }

  render(ctx, p, dt) {
    const w = this.width, h = this.height;
    if (w <= 0 || h <= 0) return;
    if (p.blobCount === 0 || p.blobSize === 0) {
      this.points = [];
      ctx.clearRect(0, 0, w, h);
      return;
    }

    if (
      this.points.length !== p.blobCount ||
      this._lastPattern !== p.blobPattern ||
      Math.abs(p.blobSpread - this._lastSpread) > 0.001
    ) {
      this._initBlobs(p);
      this._lastCount = p.blobCount;
      this._lastPattern = p.blobPattern;
      this._lastSpread = p.blobSpread;
    }

    if (p.animationSpeed > 0) this.t += dt * p.animationSpeed * 0.016;

    ctx.clearRect(0, 0, w, h);
    this._physics(p);
    this._draw(ctx, p);
    ctx.shadowBlur = 0;
  }

  _physics(p) {
    const cx = this.width / 2, cy = this.height / 2;
    for (let i = 0; i < this.points.length; i++) {
      const pt = this.points[i];
      let bx, by;
      if (p.blobPattern === "circle") {
        // Orbital radius scales with blobSpread so the slider stays live
        // — v3 hardcoded 0.15 here, which silently overrode the spread
        // value set at init.
        const a = (i / this.points.length) * Math.PI * 2 + this.t * 2.0;
        const r = Math.min(this.width, this.height) * 0.15 * p.blobSpread;
        bx = cx + Math.cos(a) * r;
        by = cy + Math.sin(a) * r;
      } else {
        bx = pt.originalX + Math.sin(this.t + i) * 30;
        by = pt.originalY + Math.cos(this.t * 0.8 + i) * 30;
      }

      let tx = bx, ty = by;
      if (p.blobFluidity > 0) {
        const v = Math.min(this.width, this.height) * 0.25 * p.blobFluidity;
        tx += Math.sin(this.t * 0.3 + i * 2) * v;
        ty += Math.cos(this.t * 0.7 + i * 1.5) * v;
      }
      if (p.pulsationSpeed > 0) {
        const pul = Math.sin(this.t * p.pulsationSpeed * 0.5 + i) * 50;
        tx += Math.sin(i) * pul;
        ty += Math.cos(i) * pul;
      }

      pt.targetX = tx;
      pt.targetY = ty;

      if (p.enableMouseInteraction && this.mouse.active) {
        const dx = this.mouse.x - pt.x, dy = this.mouse.y - pt.y;
        const dist = Math.hypot(dx, dy);
        const radius = Math.min(this.width, this.height) * 0.15;
        if (dist < radius) {
          const inf = (1 - dist / radius) * p.mouseInfluence * 0.5;
          pt.targetX += (this.mouse.x - pt.x) * inf;
          pt.targetY += (this.mouse.y - pt.y) * inf;
        }
      }

      const ddx = pt.targetX - pt.x, ddy = pt.targetY - pt.y;
      // Movement Speed scales BOTH the spring force and the position
      // step — so it's a true "energy level" knob. At 0 the blob is
      // completely frozen (and we zero velocity so it doesn't build up
      // and explode when re-enabled). At 5 motion is dramatically faster.
      if (p.movementSpeed === 0) {
        pt.vx = 0;
        pt.vy = 0;
        continue;
      }
      if (p.physicsStrength > 0) {
        const f = p.physicsStrength * 0.3 * p.movementSpeed;
        pt.vx += ddx * f;
        pt.vy += ddy * f;
      }
      const damp = Math.max(0.85, 0.95 - p.blobFluidity * 0.1);
      pt.vx *= damp;
      pt.vy *= damp;
      pt.x += pt.vx * p.movementSpeed * 0.5;
      pt.y += pt.vy * p.movementSpeed * 0.5;
    }
  }

  _draw(ctx, p) {
    for (let i = 0; i < this.points.length; i++) {
      const pt = this.points[i];
      let size = p.blobSize;
      if (p.pulsationSpeed > 0) {
        size *= Math.sin(this.t * p.pulsationSpeed * 0.5 + i * 0.5) * 0.6 + 1;
      }
      const color = i % 2 === 0 ? p.primaryColor : p.secondaryColor;
      if (p.glowIntensity > 0) {
        ctx.shadowColor = color;
        ctx.shadowBlur = p.glowIntensity * 20;
      } else {
        ctx.shadowBlur = 0;
      }
      const grad = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, Math.max(1, size));
      const rgb = this.hexToRgb(color);
      const coreA = Math.max(0.1, 1 - p.blobSmoothness * 0.8);
      const edgeA = Math.max(0, p.blobSmoothness * 0.6);
      grad.addColorStop(0,   `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${coreA})`);
      grad.addColorStop(0.7, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${edgeA})`);
      grad.addColorStop(1,   `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, Math.max(1, size), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

window.DynamicBlob = DynamicBlob;
