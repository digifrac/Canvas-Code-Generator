// Matrix Rain — falling characters with trails and glow.
// Faithful port of v3 MatrixRain.ts, slimmed down (mouse ripple removed —
// it was busy and rarely useful).

class MatrixRain extends BaseEffect {
  constructor() {
    super({
      id: "matrixRain",
      name: "Matrix Rain",
      description: "Classic falling-character rain with trails and glow",
      category: "matrix",
    });
    this.columns = [];           // one trail per column
    this._lastColCount = 0;      // for re-init detection
    this._lastDensity = -1;
  }

  onInit() {
    this.columns = [];
    this._lastColCount = 0;
  }

  onResize() {
    this.columns = [];
  }

  // Character sets — picked via textType
  static CHARSETS = {
    matrix:      "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*()_+-=[]{}|;:,.<>?",
    japanese:    "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン",
    binary:      "01",
    hexadecimal: "0123456789ABCDEF",
    symbols:     "!@#$%^&*()_+-=[]{}|;:,.<>?~`",
  };

  _randChar(textType) {
    const chars = MatrixRain.CHARSETS[textType] || MatrixRain.CHARSETS.matrix;
    return chars[(Math.random() * chars.length) | 0];
  }

  _initColumns(columnCount, rainDensity, textType) {
    this.columns = [];
    if (columnCount === 0 || rainDensity === 0) return;
    const colWidth = this.width / columnCount;
    const charsPerCol = Math.max(1, Math.floor(rainDensity * 6));
    for (let c = 0; c < columnCount; c++) {
      const col = { x: c * colWidth + colWidth / 2, chars: [] };
      for (let i = 0; i < charsPerCol; i++) {
        col.chars.push({
          y: Math.random() * this.height,
          ch: this._randChar(textType),
          brightness: 0.7 + Math.random() * 0.3,
          fallVariance: 0.5 + Math.random() * 1.0,
          trail: [],
        });
      }
      this.columns.push(col);
    }
  }

  render(ctx, p, dt) {
    const w = this.width, h = this.height;
    if (w <= 0 || h <= 0) return;

    const colCount = Math.max(0, Math.min(80, p.columnCount | 0));
    const rainDensity = Math.max(0, p.rainDensity);
    if (colCount === 0 || rainDensity === 0 || p.textOpacity === 0 || p.textSize === 0) {
      this.columns = [];
      ctx.clearRect(0, 0, w, h);
      return;
    }

    // Re-init on column count or density change
    if (
      this.columns.length === 0 ||
      colCount !== this._lastColCount ||
      Math.abs(rainDensity - this._lastDensity) > 0.001
    ) {
      this._initColumns(colCount, rainDensity, p.textType);
      this._lastColCount = colCount;
      this._lastDensity = rainDensity;
    }

    ctx.clearRect(0, 0, w, h);

    const speed = p.animationSpeed * 4 * p.characterDropSpeed; // px-per-frame baseline
    const trailMax = Math.max(0, Math.floor(p.trailLength * 4));
    const rgb = this.hexToRgb(p.primaryColor);
    const useGlow = p.glowIntensity > 0 && p.glowRadius > 0;

    ctx.font = `${p.textSize}px 'Courier New', monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (const col of this.columns) {
      for (const ch of col.chars) {
        // Update position
        if (p.animationSpeed > 0) {
          ch.y += speed * ch.fallVariance * dt;
          // Trail
          if (trailMax > 0) {
            ch.trail.unshift(ch.y);
            if (ch.trail.length > trailMax) ch.trail.pop();
          } else {
            ch.trail.length = 0;
          }
          // Reset off-screen
          if (ch.y > h + 50) {
            ch.y = -50;
            ch.ch = this._randChar(p.textType);
            ch.trail.length = 0;
            ch.brightness = (0.7 + Math.random() * 0.3) * p.characterBrightness;
          }
          // Random char swap
          if (Math.random() < 0.02) {
            ch.ch = this._randChar(p.textType);
          }
        }

        // Render trail (no glow on trail — distinguishes leader)
        if (trailMax > 0) {
          ctx.shadowBlur = 0;
          for (let i = 0; i < ch.trail.length; i++) {
            const ty = ch.trail[i];
            const op = (1 - i / ch.trail.length) * p.textOpacity * 0.4;
            ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${op})`;
            ctx.fillText(ch.ch, col.x, ty);
          }
        }

        // Render main char
        if (useGlow) {
          ctx.shadowColor = p.primaryColor;
          ctx.shadowBlur = p.glowRadius * p.glowIntensity;
        } else {
          ctx.shadowBlur = 0;
        }
        const alpha = Math.min(1, ch.brightness * p.textOpacity * p.characterBrightness);
        ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha})`;
        ctx.fillText(ch.ch, col.x, ch.y);
      }
    }
    ctx.shadowBlur = 0;
  }
}

window.MatrixRain = MatrixRain;
