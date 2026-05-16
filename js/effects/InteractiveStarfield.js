// Interactive Starfield — 3D parallax stars travelling toward the camera.
// Port of v3 InteractiveStarfield.ts. Mouse moves the camera angle.

class InteractiveStarfield extends BaseEffect {
  constructor() {
    super({
      id: "interactiveStarfield",
      name: "Interactive Starfield",
      description: "3D parallax starfield, mouse moves the camera",
      category: "space",
    });
    this.stars = [];
    this.t = 0;
    this.mouseX = 0;
    this.mouseY = 0;
    this.targetMouseX = 0;
    this.targetMouseY = 0;
    this._mouseHandlers = null;
    this._lastCount = 0;
  }

  onInit() {
    this.stars = [];
    this.t = 0;
    this._attachMouse();
  }
  onDestroy() {
    if (this._mouseHandlers) this._mouseHandlers.detach();
    this.stars = [];
  }
  onResize() { this.stars = []; }

  _attachMouse() {
    if (!this.canvas) return;
    const move = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.targetMouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      this.targetMouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const leave = () => { this.targetMouseX = 0; this.targetMouseY = 0; };
    this.canvas.addEventListener("mousemove", move);
    this.canvas.addEventListener("mouseleave", leave);
    this._mouseHandlers = {
      detach: () => {
        this.canvas.removeEventListener("mousemove", move);
        this.canvas.removeEventListener("mouseleave", leave);
      },
    };
  }

  _initStars(count) {
    this.stars = [];
    for (let i = 0; i < count; i++) {
      this.stars.push({
        x: (Math.random() - 0.5) * this.width * 2,
        y: (Math.random() - 0.5) * this.height * 2,
        z: Math.random() * 1000,
        size: 0.5 + Math.random() * 1.5,
        brightness: 0.3 + Math.random() * 0.7,
      });
    }
  }

  _hslToRgb(h, s, l) {
    h /= 360; s /= 100; l /= 100;
    const k = n => (n + h * 12) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = n => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))));
    return [f(0), f(8), f(4)];
  }

  render(ctx, p, dt) {
    const w = this.width, h = this.height;
    if (w <= 0 || h <= 0) return;
    if (p.starCount === 0) {
      this.stars = [];
      ctx.clearRect(0, 0, w, h);
      return;
    }

    if (this.stars.length !== p.starCount) {
      this._initStars(Math.min(p.starCount, 500));
      this._lastCount = p.starCount;
    }

    this.t += dt * 0.016;
    // Smooth mouse easing
    if (p.enableMouseInteraction) {
      this.mouseX += (this.targetMouseX - this.mouseX) * 0.1;
      this.mouseY += (this.targetMouseY - this.mouseY) * 0.1;
    }

    ctx.clearRect(0, 0, w, h);
    const fovScale = p.fieldOfView / 75;

    // Pre-compute glow strength once per frame and cap at 30px. shadowBlur
    // is one of the most expensive Canvas operations — at uncapped values
    // (radius 30 × intensity 3 = 90), with 500 stars at 60fps the canvas
    // chokes. 30 still produces a strong, attractive halo.
    const glowBlur = (p.glowIntensity > 0 && p.glowRadius > 0)
      ? Math.min(30, p.glowRadius * p.glowIntensity)
      : 0;

    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      // Travel toward camera
      s.z -= p.animationSpeed * 2;

      // Mouse "camera shift" — stars get pulled slightly with mouse
      if (p.enableMouseInteraction && p.mouseInfluence > 0) {
        s.x -= this.mouseX * p.mouseInfluence * 1.2;
        s.y -= this.mouseY * p.mouseInfluence * 1.2;
      }

      // Recycle stars that pass the camera
      if (s.z <= 0) {
        s.z = p.parallaxDepth;
        s.x = (Math.random() - 0.5) * w * 2;
        s.y = (Math.random() - 0.5) * h * 2;
      }

      const scale = (p.parallaxDepth * fovScale) / (p.parallaxDepth + s.z);
      const x = s.x * scale + w / 2;
      const y = s.y * scale + h / 2;
      if (x < -50 || x > w + 50 || y < -50 || y > h + 50) continue;

      const twinkle = 1 + Math.sin(this.t * p.twinkleRate * 100 + i) * 0.3;
      const size = Math.max(1, p.starSize * s.size * scale * twinkle);
      const op = Math.min(1, p.starOpacity * s.brightness * scale * twinkle);

      let rgb;
      if (p.multiColorMode) {
        const hue = (i * 30 + this.t * p.colorCycleSpeed * 50) % 360;
        rgb = this._hslToRgb(hue, 100, 70);
      } else {
        rgb = this.hexToRgb(i % 2 === 0 ? p.primaryColor : p.secondaryColor);
      }

      // Skip glow on tiny far stars — they're sub-pixel and the halo
      // would be invisible anyway, but the shadow op still costs full price.
      if (glowBlur > 0 && size > 1.5) {
        ctx.shadowColor = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
        ctx.shadowBlur = glowBlur;
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${op})`;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  }
}

window.InteractiveStarfield = InteractiveStarfield;
