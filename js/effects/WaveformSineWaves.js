// Waveform Sine Waves — stacked oscillating sine curves with harmonics,
// distortion and decay. Audio-visualiser aesthetic. Port of v3
// WaveformSineWaves.ts. Preset dropdown removed (it silently overrode
// other slider values, the v3 anti-pattern).

class WaveformSineWaves extends BaseEffect {
  constructor() {
    super({
      id: "waveformSineWaves",
      name: "Sine Waves",
      description: "Stacked oscillating sine waves with harmonics and decay",
      category: "geometric",
    });
    this.waves = [];
    this.t = 0;
    this._lastCount = 0;
    this._lastSeparation = -1;
    this._lastOffset = -1;
    this._lastAmp = -1;
  }

  onInit() {
    this.waves = [];
    this.t = 0;
  }

  onResize() { this.waves = []; }

  _initWaves(p) {
    const count = Math.min(Math.max(1, p.waveCount | 0), 10);
    const resolution = 100;
    const spacing = (this.height / (count + 1)) * p.waveSeparation;
    this.waves = [];
    for (let w = 0; w < count; w++) {
      const wave = [];
      const baseY = (w + 1) * spacing + p.waveOffset;
      // ampMult is the stable per-wave variance factor (0.3..1). Actual
      // draw amplitude = p.amplitude × ampMult, computed live each frame
      // so the slider responds instantly without re-initialising.
      const ampMult = Math.max(0.3, 1 - w * 0.15);
      for (let i = 0; i <= resolution; i++) {
        const x = (i / resolution) * this.width;
        const phase = w * 0.3 + (i / resolution) * Math.PI * 2;
        wave.push({
          x, y: baseY, baseY,
          phase,
          ampMult,
          frequency: 1.0 + w * 0.1,
        });
      }
      this.waves.push(wave);
    }
  }

  render(ctx, p, dt) {
    const w = this.width, h = this.height;
    if (w <= 0 || h <= 0) return;
    if (p.waveCount === 0 || p.waveOpacity === 0) {
      this.waves = [];
      ctx.clearRect(0, 0, w, h);
      return;
    }

    const targetCount = Math.min(Math.max(1, p.waveCount | 0), 10);
    // Reinit only on STRUCTURAL changes (count, layout). Amplitude is now
    // live so dragging that slider doesn't reset the waves.
    if (
      this.waves.length !== targetCount ||
      Math.abs(p.waveSeparation - this._lastSeparation) > 0.01 ||
      Math.abs(p.waveOffset - this._lastOffset) > 0.5
    ) {
      this._initWaves(p);
      this._lastCount = targetCount;
      this._lastSeparation = p.waveSeparation;
      this._lastOffset = p.waveOffset;
    }

    this.t += dt * p.animationSpeed * 0.016;

    ctx.clearRect(0, 0, w, h);

    // Glow capped at 25 to avoid the per-stroke shadow performance cliff
    if (p.glowIntensity > 0) {
      ctx.shadowBlur = Math.min(25, p.glowIntensity * 8);
      ctx.shadowColor = p.primaryColor;
    } else {
      ctx.shadowBlur = 0;
    }

    this._draw(ctx, p);

    ctx.shadowBlur = 0;
  }

  _draw(ctx, p) {
    const time = this.t * 1000;
    const rgbA = this.hexToRgb(p.primaryColor);
    const rgbB = this.hexToRgb(p.secondaryColor);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    for (let w = 0; w < this.waves.length; w++) {
      const wave = this.waves[w];
      if (wave.length < 2) continue;

      // Smooth color blend per wave. Each wave sits at a position in the
      // primary↔secondary gradient based on its index; colorShift rotates
      // the assignment, so sliding 0→1 produces a continuous colour
      // change across all waves (not stepwise like before).
      const basePos = this.waves.length > 1 ? w / (this.waves.length - 1) : 0;
      const shifted = (basePos + p.colorShift) % 1;
      // Triangle wave (0→1→0) gives smooth back-and-forth blending
      const blendT = shifted < 0.5 ? shifted * 2 : (1 - shifted) * 2;
      const r = Math.round(rgbA[0] + (rgbB[0] - rgbA[0]) * blendT);
      const g = Math.round(rgbA[1] + (rgbB[1] - rgbA[1]) * blendT);
      const b = Math.round(rgbA[2] + (rgbB[2] - rgbA[2]) * blendT);
      const color = `rgb(${r},${g},${b})`;

      const baseAlpha = 1 - (w / Math.max(this.waves.length, 1)) * 0.2;
      const alpha = Math.max(0.05, baseAlpha * p.waveOpacity);

      // Dynamic phase: bumped 100× from v3's 0.0001 because the original
      // value produced ~0.05 rad/sec drift at slider max (invisible).
      // This rate gives a clear scrolling motion across the slider range.
      const dynamicPh = p.dynamicPhase * time * 0.01;

      // ---- live wave-shape math ----
      // frequency = SPATIAL frequency (number of cycles across the wave's
      // width). At 1 you see one full wave; at 8 you see eight wiggles.
      // This is what users intuitively expect "frequency" to mean.
      const spatialFreq = Math.max(0.1, p.frequency);
      // Per-wave phase offset, multiplier 1.0 (was 0.5 — too subtle).
      const phaseOff = p.phaseShift * w;
      // Temporal scroll comes from time × small constant (scaled already
      // via animationSpeed inside this.t).
      const tempPhase = time * 0.001;

      // Update each point
      for (let i = 0; i < wave.length; i++) {
        const pt = wave[i];
        // pt.phase originally went 0..2π across the wave; multiply by
        // spatialFreq to control how many cycles fit.
        const angle = pt.phase * spatialFreq + tempPhase + phaseOff + dynamicPh;
        let osc = Math.sin(angle);

        // Harmonic mix: blend in 2nd AND 3rd harmonics for an obviously
        // richer waveform (was only 2nd, barely audible-equivalent).
        if (p.harmonicMix > 0) {
          const harm2 = Math.sin(angle * 2);
          const harm3 = Math.sin(angle * 3) * 0.5;
          const harmonic = (harm2 + harm3) / 1.5;
          osc = osc * (1 - p.harmonicMix) + harmonic * p.harmonicMix;
        }

        // Distortion: tanh-based saturation (was pow). At distortion=0
        // tanh(x) ≈ x; at distortion=3 the wave clips hard to ±1 — clean
        // square wave. Very visible across the slider range.
        if (p.waveDistortion > 0) {
          osc = Math.tanh(osc * (1 + p.waveDistortion * 5));
        }

        // Decay with eased curve so even mid-range slider values produce
        // a clearly visible taper (was linear — only obvious at max).
        const decayLinear = (i / wave.length) * p.waveDecay;
        const decay = p.waveDecay > 0 ? Math.max(0, 1 - decayLinear * 1.5) : 1;

        // Live amplitude: slider value × per-wave variance factor.
        pt.y = pt.baseY + osc * p.amplitude * pt.ampMult * decay;
      }

      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = p.lineWidth;
      ctx.beginPath();
      ctx.moveTo(wave[0].x, wave[0].y);

      // Smoothing controls sample density across the wave's 100 points.
      // Low smoothing = chunky polyline through few points (angular zigzag).
      // Mid = denser polyline. Top of slider = full resolution + bezier
      // curves through midpoints. So sliding the knob produces a clear
      // continuous change from "blocky" to "silk smooth".
      const step = Math.max(1, Math.round((2 - p.waveSmoothing) * 5 + 1));
      const useBezier = p.waveSmoothing >= 1.5;

      if (useBezier) {
        for (let i = step; i < wave.length - step; i += step) {
          const curr = wave[i];
          const next = wave[Math.min(i + step, wave.length - 1)];
          const cpx = (curr.x + next.x) / 2;
          const cpy = (curr.y + next.y) / 2;
          ctx.quadraticCurveTo(curr.x, curr.y, cpx, cpy);
        }
        ctx.lineTo(wave[wave.length - 1].x, wave[wave.length - 1].y);
      } else {
        for (let i = step; i < wave.length; i += step) {
          ctx.lineTo(wave[i].x, wave[i].y);
        }
        // Make sure we always close to the last point
        if ((wave.length - 1) % step !== 0) {
          ctx.lineTo(wave[wave.length - 1].x, wave[wave.length - 1].y);
        }
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}

window.WaveformSineWaves = WaveformSineWaves;
