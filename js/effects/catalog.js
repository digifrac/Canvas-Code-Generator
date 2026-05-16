// Effect catalog — single source of truth for "what effects exist".
// Add a new effect by:
//   1. Writing js/effects/<Name>.js (extends BaseEffect)
//   2. Adding its controls block to js/controls.js under EFFECT_CONTROL_REGISTRY
//   3. Adding the row below
//   4. Adding the <script> tag to index.html
//
// The `cls` reference is captured at load time (after the effect script has
// run), so all effect class scripts MUST appear before this one in index.html.

const EFFECT_CATALOG = {
  fireworks: {
    name: "Fireworks",
    category: "Particles",
    description: "Spectacular fireworks display",
    cls: window.Fireworks,
  },
  matrixRain: {
    name: "Matrix Rain",
    category: "Code",
    description: "Falling characters with trails",
    cls: window.MatrixRain,
  },
  particleNetwork: {
    name: "Particle Network",
    category: "Network",
    description: "Connected dots, interactive",
    cls: window.ParticleNetwork,
  },
  canvasSnow: {
    name: "Snow",
    category: "Atmosphere",
    description: "Realistic falling snow",
    cls: window.CanvasSnow,
  },
  dynamicBlob: {
    name: "Dynamic Blob",
    category: "Gradients",
    description: "Fluid morphing gradient blobs",
    cls: window.DynamicBlob,
  },
  noiseGradientFlow: {
    name: "Noise Gradient",
    category: "Gradients",
    description: "Animated noise-driven gradient",
    cls: window.NoiseGradientFlow,
  },
  interactiveStarfield: {
    name: "Starfield",
    category: "Space",
    description: "3D parallax stars, mouse-controlled",
    cls: window.InteractiveStarfield,
  },
  interactiveFlowLines: {
    name: "Flow Lines",
    category: "Flow",
    description: "Mouse-tracking flow trails",
    cls: window.InteractiveFlowLines,
  },
  hexagonMesh: {
    name: "Hexagon Mesh",
    category: "Geometric",
    description: "Tessellated hex grid with depth",
    cls: window.HexagonMesh,
  },
  waveformSineWaves: {
    name: "Sine Waves",
    category: "Geometric",
    description: "Stacked oscillating waves",
    cls: window.WaveformSineWaves,
  },
  neonLightTrails: {
    name: "Neon Trails",
    category: "Flow",
    description: "Glowing HDR neon trails",
    cls: window.NeonLightTrails,
  },
  animatedNoiseTexture: {
    name: "Animated Noise",
    category: "Texture",
    description: "Animated noise textures",
    cls: window.AnimatedNoiseTexture,
  },
  // ------------------------------------------------------------------
  // Cut from launch catalog — both burned the v3 project for 11 months.
  // Source files left in js/effects/ (Geometric3DMesh.js, TextParticleReveal.js)
  // and registries left in controls.js for possible revival later.
  // To re-enable, restore the script tags in canvas-code.html and
  // re-add the two entries below.
  //
  // geometric3DMesh: { name: "3D Mesh", ... cls: window.Geometric3DMesh },
  // textParticleReveal: { name: "Text Reveal", ... cls: window.TextParticleReveal },
};

// Convenience: list grouped by category for the left sidebar
function getEffectsByCategory() {
  const out = {};
  for (const id in EFFECT_CATALOG) {
    const cat = EFFECT_CATALOG[id].category;
    (out[cat] = out[cat] || []).push(id);
  }
  return out;
}

window.EFFECT_CATALOG = EFFECT_CATALOG;
window.getEffectsByCategory = getEffectsByCategory;
