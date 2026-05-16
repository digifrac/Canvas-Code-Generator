// Geometric 3D Mesh — software 3D rasteriser drawing wireframe / solid /
// points renders of basic primitives. Port of v3 Geometric3DMesh.ts.
// Per-face Lambert shading, depth-sorted painter's algorithm.

class Geometric3DMesh extends BaseEffect {
  constructor() {
    super({
      id: "geometric3DMesh",
      name: "3D Mesh",
      description: "3D geometric shapes with perspective and lighting",
      category: "geometric",
    });
    this.meshes = [];
    this.t = 0;
    this._lastShape = "";
    this._lastCount = -1;
  }

  onInit() {
    this.meshes = [];
    this.t = 0;
  }

  onResize() { /* meshes are camera-relative — no recompute needed */ }

  // ---- shape libraries ----
  _verts(shape) {
    switch (shape) {
      case "cube":
        return [
          [-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],
          [-1,-1, 1],[1,-1, 1],[1,1, 1],[-1,1, 1],
        ];
      case "pyramid":
        return [[0,1,0],[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]];
      case "octahedron":
        return [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
      case "tetrahedron": {
        const h = Math.sqrt(2/3);
        return [
          [1, -h/2, -1/Math.sqrt(3)],
          [-1, -h/2, -1/Math.sqrt(3)],
          [0, -h/2,  2/Math.sqrt(3)],
          [0,  h, 0],
        ];
      }
      case "sphere": {
        const v = [];
        const seg = 12, ring = 8;
        for (let r = 0; r <= ring; r++) {
          const phi = (r / ring) * Math.PI;
          for (let s = 0; s <= seg; s++) {
            const th = (s / seg) * Math.PI * 2;
            v.push([
              Math.sin(phi) * Math.cos(th),
              Math.sin(phi) * Math.sin(th),
              Math.cos(phi),
            ]);
          }
        }
        return v;
      }
      case "torus": {
        const v = [];
        const seg = 14, ring = 10;
        const R = 1, r2 = 0.35;
        for (let i = 0; i <= ring; i++) {
          const u = (i / ring) * Math.PI * 2;
          for (let j = 0; j <= seg; j++) {
            const w = (j / seg) * Math.PI * 2;
            v.push([
              (R + r2 * Math.cos(w)) * Math.cos(u),
              (R + r2 * Math.cos(w)) * Math.sin(u),
              r2 * Math.sin(w),
            ]);
          }
        }
        return v;
      }
      case "cylinder": {
        const v = [];
        const seg = 16;
        for (let i = 0; i <= seg; i++) {
          const a = (i / seg) * Math.PI * 2;
          v.push([Math.cos(a), -1, Math.sin(a)]);
          v.push([Math.cos(a),  1, Math.sin(a)]);
        }
        return v;
      }
      default: return this._verts("cube");
    }
  }

  _faces(shape) {
    switch (shape) {
      case "cube":
        return [[0,1,2,3],[1,5,6,2],[5,4,7,6],[4,0,3,7],[3,2,6,7],[1,0,4,5]];
      case "pyramid":
        return [[0,1,2],[0,2,3],[0,3,4],[0,4,1],[1,4,3,2]];
      case "octahedron":
        return [[0,2,4],[0,4,3],[0,3,5],[0,5,2],[1,4,2],[1,3,4],[1,5,3],[1,2,5]];
      case "tetrahedron":
        return [[0,1,2],[0,3,1],[1,3,2],[2,3,0]];
      case "sphere": {
        const f = [];
        const seg = 12, ring = 8;
        for (let r = 0; r < ring; r++) {
          for (let s = 0; s < seg; s++) {
            const a = r * (seg + 1) + s;
            f.push([a, a + seg + 1, a + seg + 2, a + 1]);
          }
        }
        return f;
      }
      case "torus": {
        const f = [];
        const seg = 14, ring = 10;
        for (let i = 0; i < ring; i++) {
          for (let j = 0; j < seg; j++) {
            const a = i * (seg + 1) + j;
            f.push([a, a + 1, a + seg + 2, a + seg + 1]);
          }
        }
        return f;
      }
      case "cylinder": {
        const f = [];
        const seg = 16;
        for (let i = 0; i < seg; i++) {
          const a = i * 2;
          const b = ((i + 1) % seg) * 2;
          f.push([a, a + 1, b + 1, b]);
        }
        return f;
      }
      default: return this._faces("cube");
    }
  }

  _initMeshes(p) {
    this.meshes = [];
    if (p.shapeCount === 0) return;
    const verts = this._verts(p.shapeType);
    const faces = this._faces(p.shapeType);
    const baseSize = 50 * p.shapeScale;
    for (let i = 0; i < p.shapeCount; i++) {
      const angle = (i / p.shapeCount) * Math.PI * 2;
      const radius = 100 + (i % 3) * 20;
      this.meshes.push({
        verts, faces,
        position: [Math.cos(angle) * radius, Math.sin(angle) * radius, (i % 2 ? 30 : -30)],
        rotation: [Math.random() * Math.PI * 2, Math.random() * Math.PI * 2, Math.random() * Math.PI * 2],
        rotSpeed: [0.5 + i * 0.1, 0.7 + i * 0.1, 0.3 + i * 0.05],
        scale: baseSize * (0.8 + (i % 3) * 0.2),
        useSecondary: i % 2 === 1,
      });
    }
  }

  _transform(v, m) {
    // Rotate then translate
    const [x, y, z] = v;
    const cx = Math.cos(m.rotation[0]), sx = Math.sin(m.rotation[0]);
    const cy = Math.cos(m.rotation[1]), sy = Math.sin(m.rotation[1]);
    const cz = Math.cos(m.rotation[2]), sz = Math.sin(m.rotation[2]);
    let xr = x * m.scale, yr = y * m.scale, zr = z * m.scale;
    // X
    let ny = yr * cx - zr * sx;
    let nz = yr * sx + zr * cx;
    yr = ny; zr = nz;
    // Y
    let nx = xr * cy + zr * sy;
    nz = -xr * sy + zr * cy;
    xr = nx; zr = nz;
    // Z
    nx = xr * cz - yr * sz;
    ny = xr * sz + yr * cz;
    xr = nx; yr = ny;
    return [xr + m.position[0], yr + m.position[1], zr + m.position[2]];
  }

  _project(v, w, h, cameraDist, fovScale) {
    // Camera at (0, 0, cameraDist) looking down -z
    const z = cameraDist - v[2];
    if (z < 1) return null;
    const f = (cameraDist * fovScale) / z;
    return [v[0] * f + w / 2, -v[1] * f + h / 2, z];
  }

  _faceNormal(a, b, c) {
    const e1 = [b[0]-a[0], b[1]-a[1], b[2]-a[2]];
    const e2 = [c[0]-a[0], c[1]-a[1], c[2]-a[2]];
    return [
      e1[1]*e2[2] - e1[2]*e2[1],
      e1[2]*e2[0] - e1[0]*e2[2],
      e1[0]*e2[1] - e1[1]*e2[0],
    ];
  }

  render(ctx, p, dt) {
    const w = this.width, h = this.height;
    if (w <= 0 || h <= 0) return;
    if (p.shapeCount === 0) {
      this.meshes = [];
      ctx.clearRect(0, 0, w, h);
      return;
    }

    if (
      this.meshes.length !== p.shapeCount ||
      this._lastShape !== p.shapeType
    ) {
      this._initMeshes(p);
      this._lastShape = p.shapeType;
      this._lastCount = p.shapeCount;
    }

    this.t += dt * p.animationSpeed;
    // Rotate each mesh
    for (const m of this.meshes) {
      m.rotation[0] += dt * 0.01 * p.rotationSpeed * m.rotSpeed[0];
      m.rotation[1] += dt * 0.01 * p.rotationSpeed * m.rotSpeed[1];
      m.rotation[2] += dt * 0.01 * p.rotationSpeed * m.rotSpeed[2];
    }

    ctx.clearRect(0, 0, w, h);
    const fovScale = (75 / p.fieldOfView) * (h / 2);

    // Collect projected faces from all meshes for global depth sort
    const allFaces = [];
    for (const m of this.meshes) {
      const projected = [];
      const transformed = [];
      for (const v of m.verts) {
        const t = this._transform(v, m);
        transformed.push(t);
        projected.push(this._project(t, w, h, p.cameraDistance, fovScale));
      }
      for (const face of m.faces) {
        if (face.some(idx => !projected[idx])) continue;
        const verts = face.map(idx => projected[idx]);
        const tVerts = face.map(idx => transformed[idx]);
        // Backface cull (for solid mode) — compute normal in eye space
        const n = this._faceNormal(tVerts[0], tVerts[1], tVerts[2]);
        // View vector roughly = (0,0,-1) ⇒ visible if n.z > 0 (front-facing)
        const z = (verts[0][2] + verts[1][2] + verts[2][2]) / 3;
        // Lambert lighting from a fixed light direction
        const lightDir = [0.5, 0.7, 1.0];
        const lLen = Math.hypot(...lightDir);
        const dot = (n[0] * lightDir[0] + n[1] * lightDir[1] + n[2] * lightDir[2]) /
                    (Math.hypot(...n) * lLen + 1e-6);
        const lambert = Math.max(0, dot);
        const lighting = Math.min(1, p.ambientLight + lambert * p.lightingIntensity * 0.5);
        allFaces.push({
          verts, depth: z, lighting,
          color: m.useSecondary ? p.secondaryColor : p.primaryColor,
          frontFacing: n[2] > 0,
        });
      }
    }
    // Painter's algorithm: far → near
    allFaces.sort((a, b) => b.depth - a.depth);

    for (const f of allFaces) {
      if (p.renderMode === "solid" && !f.frontFacing) continue;
      const rgb = this.hexToRgb(f.color);
      const r = Math.round(rgb[0] * f.lighting);
      const g = Math.round(rgb[1] * f.lighting);
      const b = Math.round(rgb[2] * f.lighting);
      const fill = `rgba(${r},${g},${b},${p.faceOpacity})`;
      const stroke = f.color;

      ctx.beginPath();
      ctx.moveTo(f.verts[0][0], f.verts[0][1]);
      for (let i = 1; i < f.verts.length; i++) {
        ctx.lineTo(f.verts[i][0], f.verts[i][1]);
      }
      ctx.closePath();

      if (p.renderMode === "wireframe") {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = p.lineWidth;
        ctx.stroke();
      } else if (p.renderMode === "points") {
        ctx.fillStyle = stroke;
        for (const vp of f.verts) {
          ctx.beginPath();
          ctx.arc(vp[0], vp[1], p.lineWidth + 1, 0, Math.PI * 2);
          ctx.fill();
        }
      } else { // solid
        ctx.fillStyle = fill;
        ctx.fill();
        if (p.lineWidth > 0) {
          ctx.strokeStyle = `rgba(${r},${g},${b},0.6)`;
          ctx.lineWidth = p.lineWidth;
          ctx.stroke();
        }
      }
    }
  }
}

window.Geometric3DMesh = Geometric3DMesh;
