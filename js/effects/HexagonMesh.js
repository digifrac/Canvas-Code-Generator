// Hexagon Mesh — tessellated hex grid with pulse waves, depth and rotation.
// Port of v3 HexagonMesh.ts. Presets and console.log debug spam removed;
// sliders are the only controls so each one demonstrably affects the look.

class HexagonMesh extends BaseEffect {
  constructor() {
    super({
      id: "hexagonMesh",
      name: "Hexagon Mesh",
      description: "Tessellated hexagon grid with pulse waves and depth",
      category: "geometric",
    });
    this.cells = [];
    this.t = 0;
    this.mouse = { x: 0, y: 0, active: false };
    this._mouseHandlers = null;
    this._lastSize = 0;
    this._lastSpacing = -1;
    this._lastOffset = -1;
  }

  onInit() {
    this.cells = [];
    this.t = 0;
    this._attachMouse();
  }

  onDestroy() {
    if (this._mouseHandlers) this._mouseHandlers.detach();
    this.cells = [];
  }

  onResize() { this.cells = []; }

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

  _initMesh(p) {
    const size = Math.max(5, Math.min(p.hexagonSize, 100));
    const hw = size * 2 + p.spacing;
    const hh = size * Math.sqrt(3) + p.spacing;
    const cols = Math.ceil(this.width / hw) + 2;
    const rows = Math.ceil(this.height / hh) + 2;
    const cox = (this.width - cols * hw) / 2 + p.gridOffset * 50;
    const coy = (this.height - rows * hh) / 2 + p.gridOffset * 30;

    this.cells = [];
    this._size = size;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const off = (r % 2) * (hw * 0.5);
        const cx = c * hw + off + cox;
        const cy = r * hh + coy;
        this.cells.push({
          cx, cy,
          phase: c * 0.3 + r * 0.4,
        });
      }
    }
  }

  render(ctx, p, dt) {
    const w = this.width, h = this.height;
    if (w <= 0 || h <= 0) return;

    if (
      this.cells.length === 0 ||
      Math.abs(p.hexagonSize - this._lastSize) > 0.5 ||
      Math.abs(p.spacing - this._lastSpacing) > 0.5 ||
      Math.abs(p.gridOffset - this._lastOffset) > 0.001
    ) {
      this._initMesh(p);
      this._lastSize = p.hexagonSize;
      this._lastSpacing = p.spacing;
      this._lastOffset = p.gridOffset;
    }

    this.t += dt * 0.016;
    const animTime = this.t * p.animationSpeed;

    ctx.clearRect(0, 0, w, h);

    const rgbA = this.hexToRgb(p.primaryColor);
    const rgbB = this.hexToRgb(p.secondaryColor);
    const size = this._size;

    // Pre-compute glow strength once. Capped at 8px because shadowBlur
    // is the most expensive Canvas op and a tessellated grid triggers it
    // hundreds of times per frame. Higher than 8 just blurs neighbouring
    // halos into each other anyway — visual ceiling.
    const glowBlur = p.edgeGlow > 0
      ? Math.min(8, p.edgeGlow * 2.5)
      : 0;

    for (const cell of this.cells) {
      const pulse = Math.sin(animTime * p.pulseRate * 100 + cell.phase) * 0.5 + 0.5;
      const wave = p.waveEffect > 0 ? Math.sin(animTime + cell.phase) * p.waveEffect : 0;
      const waveI = Math.abs(wave) / Math.max(p.waveEffect, 0.1);
      const rotation = p.rotationSpeed > 0 ? animTime * p.rotationSpeed * 0.1 : 0;
      const depth = p.depthEffect * (Math.sin(animTime * 0.5 + cell.phase) * 0.3 + 0.7);
      let scale = 0.5 + depth * 0.5;

      let mouseEffect = 0;
      if (p.enableMouseInteraction && this.mouse.active) {
        const dx = cell.cx - this.mouse.x, dy = cell.cy - this.mouse.y;
        const dist = Math.hypot(dx, dy);
        const radius = 200;
        if (dist < radius) {
          mouseEffect = (1 - dist / radius) * p.mouseInfluence;
          scale += mouseEffect * 0.5;
        }
      }

      const useB = (wave + pulse + depth + mouseEffect) > 1.5;
      const rgb = useB ? rgbB : rgbA;
      const intensity = pulse * 0.4 + waveI * 0.3 + depth * 0.2 + mouseEffect * 0.1 + 0.3;

      ctx.save();
      ctx.translate(cell.cx, cell.cy);
      if (rotation !== 0) ctx.rotate(rotation);
      ctx.scale(scale, scale);

      // Draw hexagon path centred at origin
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const px = Math.cos(a) * size, py = Math.sin(a) * size;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();

      // Fill never gets glow (would double-shadow with stroke = expensive
      // and visually muddy). Glow is reserved for the stroke pass only.
      if (p.fillOpacity > 0) {
        ctx.shadowBlur = 0;
        ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${p.fillOpacity * intensity})`;
        ctx.fill();
      }
      if (p.lineWidth > 0 && p.strokeOpacity > 0) {
        // Only halo cells whose intensity is bright enough to actually show
        // the glow — saves the shadow op on the dim majority each frame.
        if (glowBlur > 0 && intensity > 0.4) {
          ctx.shadowColor = p.primaryColor;
          ctx.shadowBlur = glowBlur;
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.strokeStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${p.strokeOpacity * intensity})`;
        ctx.lineWidth = p.lineWidth;
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.shadowBlur = 0;
  }
}

window.HexagonMesh = HexagonMesh;
