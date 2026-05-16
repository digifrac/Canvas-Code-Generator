// Effect Control Registry — single source of truth.
// Direct port of apps/canvas/src/core/effects/controls/FireworksControls.ts
// (no spread, no merging, complete control objects, every one has a category)

const EFFECT_CONTROL_REGISTRY = {
  fireworks: {
    primaryColor: {
      type: "color", label: "Primary Color",
      description: "Primary firework color",
      defaultValue: "#3b82f6", category: "Colors",
    },
    secondaryColor: {
      type: "color", label: "Secondary Color",
      description: "Secondary firework color",
      defaultValue: "#8b5cf6", category: "Colors",
    },
    colorVariation: {
      type: "slider", label: "Color Variation",
      description: "Amount of color variation in explosions",
      defaultValue: 0.3, min: 0, max: 1, step: 0.05, category: "Colors",
    },
    multiColorMode: {
      type: "toggle", label: "Multi Color Mode",
      description: "Random colors for each explosion",
      defaultValue: false, category: "Colors",
    },

    animationSpeed: {
      type: "slider", label: "Animation Speed",
      description: "Speed of fireworks animation",
      defaultValue: 0.5, min: 0, max: 10, step: 0.1, category: "Animation",
    },

    launchRate: {
      type: "slider", label: "Launch Rate",
      description: "Rate of firework launches",
      defaultValue: 2.0, min: 0, max: 10, step: 0.1, category: "Fireworks",
    },
    launchQuantity: {
      type: "slider", label: "Launch Quantity",
      description: "Number of fireworks per launch (0 = off)",
      defaultValue: 4, min: 0, max: 8, step: 1, category: "Fireworks",
    },
    explosionSize: {
      type: "slider", label: "Explosion Size",
      description: "Size of firework explosions",
      defaultValue: 50, min: 0, max: 150, step: 5, category: "Fireworks",
    },
    particlesPerExplosion: {
      type: "slider", label: "Particles Per Explosion",
      description: "Particles in each explosion (0 = off)",
      defaultValue: 18, min: 0, max: 25, step: 1, category: "Fireworks",
    },
    burstMode: {
      type: "toggle", label: "Burst Mode",
      description: "Launch fireworks in bursts instead of continuous",
      defaultValue: false, category: "Fireworks",
    },
    particleSizeRange: {
      type: "slider", label: "Particle Size Range",
      description: "Size variation of explosion particles",
      defaultValue: 3, min: 1, max: 10, step: 0.5, category: "Fireworks",
    },
    explosionSpread: {
      type: "slider", label: "Explosion Spread",
      description: "Spread angle of explosion particles",
      defaultValue: 360, min: 90, max: 360, step: 10, category: "Fireworks",
    },
    secondaryExplosion: {
      type: "toggle", label: "Secondary Explosion",
      description: "Enable secondary explosions from primary particles",
      defaultValue: false, category: "Fireworks",
    },

    gravity: {
      type: "slider", label: "Gravity",
      description: "Gravitational force on particles",
      defaultValue: 0.3, min: 0, max: 2, step: 0.1, category: "Physics",
    },
    velocity: {
      type: "slider", label: "Velocity",
      description: "Initial velocity of fireworks",
      defaultValue: 2.0, min: 0, max: 10, step: 0.1, category: "Physics",
    },

    glowIntensity: {
      type: "slider", label: "Glow Intensity",
      description: "Intensity of glow effect",
      defaultValue: 1.5, min: 0, max: 3, step: 0.1, category: "Effects",
    },
    glowRadius: {
      type: "slider", label: "Glow Radius",
      description: "Radius of glow effect",
      defaultValue: 20, min: 0, max: 30, step: 1, category: "Effects",
    },
    trailLength: {
      type: "slider", label: "Trail Length",
      description: "Length of particle trails",
      defaultValue: 2, min: 0, max: 5, step: 1, category: "Effects",
    },
    fadeDuration: {
      type: "slider", label: "Fade Duration",
      description: "Time for particles to fade out",
      defaultValue: 1.5, min: 0.5, max: 3, step: 0.1, category: "Effects",
    },
    sparkTrail: {
      type: "toggle", label: "Spark Trail",
      description: "Sparkling trail effect on rockets",
      defaultValue: false, category: "Effects",
    },
    explosionIntensity: {
      type: "slider", label: "Explosion Intensity",
      description: "Overall explosion force multiplier",
      defaultValue: 1.0, min: 0, max: 2, step: 0.1, category: "Effects",
    },
    particleSpin: {
      type: "slider", label: "Particle Spin",
      description: "Rotational effect on explosion particles",
      defaultValue: 0.0, min: 0, max: 5, step: 0.1, category: "Effects",
    },

    patternType: {
      type: "select", label: "Pattern Type",
      description: "Explosion pattern shape",
      defaultValue: "circular", category: "Pattern",
      options: [
        { value: "circular", label: "Circular" },
        { value: "star",     label: "Star" },
        { value: "heart",    label: "Heart" },
        { value: "ring",     label: "Ring" },
        { value: "double",   label: "Double Ring" },
        { value: "spiral",   label: "Spiral" },
      ],
    },

    enableMouseInteraction: {
      type: "toggle", label: "Mouse Interaction",
      description: "Enable mouse interaction with particles",
      defaultValue: false, category: "Mouse Control",
    },
    mouseInfluence: {
      type: "slider", label: "Mouse Influence",
      description: "Strength of mouse attraction on particles",
      defaultValue: 0.5, min: 0, max: 2, step: 0.1, category: "Mouse Control",
    },
  },

  // ========================================================================
  matrixRain: {
    primaryColor: {
      type: "color", label: "Color",
      description: "Character color",
      defaultValue: "#00ff66", category: "Colors",
    },

    animationSpeed: {
      type: "slider", label: "Animation Speed",
      description: "Overall fall speed multiplier",
      defaultValue: 0.5, min: 0, max: 5, step: 0.1, category: "Animation",
    },

    columnCount: {
      type: "slider", label: "Column Count",
      description: "Number of vertical streams",
      defaultValue: 30, min: 5, max: 80, step: 1, category: "Layout",
    },
    rainDensity: {
      type: "slider", label: "Rain Density",
      description: "Characters per column (0 = off)",
      defaultValue: 0.6, min: 0, max: 1, step: 0.05, category: "Layout",
    },
    textSize: {
      type: "slider", label: "Text Size",
      description: "Character font size in pixels",
      defaultValue: 14, min: 8, max: 32, step: 1, category: "Layout",
    },
    characterDropSpeed: {
      type: "slider", label: "Character Drop Speed",
      description: "Per-column speed variance",
      defaultValue: 1.0, min: 0, max: 3, step: 0.1, category: "Layout",
    },

    textOpacity: {
      type: "slider", label: "Text Opacity",
      description: "Overall opacity of all characters",
      defaultValue: 0.9, min: 0, max: 1, step: 0.05, category: "Effects",
    },
    characterBrightness: {
      type: "slider", label: "Character Brightness",
      description: "Lead character brightness multiplier",
      defaultValue: 1.0, min: 0.1, max: 2, step: 0.1, category: "Effects",
    },
    glowIntensity: {
      type: "slider", label: "Glow Intensity",
      description: "Glow strength on lead characters",
      defaultValue: 1.0, min: 0, max: 3, step: 0.1, category: "Effects",
    },
    glowRadius: {
      type: "slider", label: "Glow Radius",
      description: "Glow blur radius",
      defaultValue: 12, min: 0, max: 30, step: 1, category: "Effects",
    },
    trailLength: {
      type: "slider", label: "Trail Length",
      description: "Number of fading trail characters",
      defaultValue: 2, min: 0, max: 10, step: 1, category: "Effects",
    },

    textType: {
      type: "select", label: "Character Set",
      description: "Which character pool to draw from",
      defaultValue: "matrix", category: "Pattern",
      options: [
        { value: "matrix",      label: "Matrix (alphanumeric + symbols)" },
        { value: "japanese",    label: "Japanese katakana" },
        { value: "binary",      label: "Binary (0/1)" },
        { value: "hexadecimal", label: "Hexadecimal" },
        { value: "symbols",     label: "Symbols" },
      ],
    },
  },

  // ========================================================================
  particleNetwork: {
    primaryColor: {
      type: "color", label: "Particle Color",
      description: "Color of dots",
      defaultValue: "#3b82f6", category: "Colors",
    },
    secondaryColor: {
      type: "color", label: "Connection Color",
      description: "Color of connecting lines",
      defaultValue: "#8b5cf6", category: "Colors",
    },
    multiColorMode: {
      type: "toggle", label: "Multi-Color Mode",
      description: "Use a rainbow palette instead of primary color",
      defaultValue: false, category: "Colors",
    },
    colorVariation: {
      type: "slider", label: "Palette Size",
      description: "Number of colors when multi-color mode is on",
      defaultValue: 10, min: 2, max: 30, step: 1, category: "Colors",
    },

    animationSpeed: {
      type: "slider", label: "Animation Speed",
      description: "Overall motion speed multiplier",
      defaultValue: 0.5, min: 0, max: 3, step: 0.1, category: "Animation",
    },

    particleCount: {
      type: "slider", label: "Particle Count",
      description: "Total particles (0 = off)",
      defaultValue: 60, min: 0, max: 200, step: 1, category: "Particles",
    },
    particleSize: {
      type: "slider", label: "Particle Size",
      description: "Dot radius multiplier",
      defaultValue: 2, min: 0.5, max: 8, step: 0.5, category: "Particles",
    },
    particleOpacity: {
      type: "slider", label: "Particle Opacity",
      description: "Dot opacity",
      defaultValue: 0.8, min: 0, max: 1, step: 0.05, category: "Particles",
    },
    particleSpeedVariance: {
      type: "slider", label: "Drift Curvature",
      description: "How sharply particles curve (0 = perfectly straight ballistic drift, higher = wider arcs)",
      defaultValue: 1.0, min: 0, max: 3, step: 0.1, category: "Particles",
    },
    particleFadeMode: {
      type: "toggle", label: "Fade Mode",
      description: "Pulse particle opacity sinusoidally",
      defaultValue: false, category: "Particles",
    },
    fadeSpeed: {
      type: "slider", label: "Fade Speed",
      description: "Pulse rate when fade mode is on",
      defaultValue: 1.0, min: 0.1, max: 3, step: 0.1, category: "Particles",
    },
    fadeMinOpacity: {
      type: "slider", label: "Fade Min Opacity",
      description: "Lower bound when fade mode is on",
      defaultValue: 0.2, min: 0, max: 1, step: 0.05, category: "Particles",
    },
    fadeMaxOpacity: {
      type: "slider", label: "Fade Max Opacity",
      description: "Upper bound when fade mode is on",
      defaultValue: 1.0, min: 0, max: 1, step: 0.05, category: "Particles",
    },

    particleConnection: {
      type: "toggle", label: "Show Connections",
      description: "Draw lines between particles",
      defaultValue: true, category: "Network",
    },
    networkPattern: {
      type: "select", label: "Network Pattern",
      description: "How particles are connected",
      defaultValue: "standard", category: "Network",
      options: [
        { value: "standard", label: "Standard (proximity)" },
        { value: "mesh",     label: "Mesh (all-pairs)" },
        { value: "star",     label: "Star (hub + spokes)" },
        { value: "ring",     label: "Ring (perimeter)" },
        { value: "tree",     label: "Tree (minimum spanning)" },
        { value: "random",   label: "Random" },
      ],
    },
    connectionDistance: {
      type: "slider", label: "Connection Distance",
      description: "Maximum link distance in pixels",
      defaultValue: 120, min: 50, max: 300, step: 5, category: "Network",
    },
    connectionIntensity: {
      type: "slider", label: "Connection Intensity",
      description: "Line opacity multiplier",
      defaultValue: 0.8, min: 0, max: 1, step: 0.05, category: "Network",
    },
    connectionLineWidth: {
      type: "slider", label: "Line Width",
      description: "Line stroke width in pixels",
      defaultValue: 1, min: 0.5, max: 4, step: 0.1, category: "Network",
    },
    networkDensity: {
      type: "slider", label: "Network Density",
      description: "Number of connections per particle / opacity",
      defaultValue: 1.0, min: 0.1, max: 3, step: 0.1, category: "Network",
    },

    glowIntensity: {
      type: "slider", label: "Glow Intensity",
      description: "Particle glow multiplier",
      defaultValue: 0, min: 0, max: 3, step: 0.1, category: "Effects",
    },
    glowRadius: {
      type: "slider", label: "Glow Radius",
      description: "Particle glow blur",
      defaultValue: 15, min: 0, max: 30, step: 1, category: "Effects",
    },
    trailLength: {
      type: "slider", label: "Trail Length",
      description: "Particle motion trail length",
      defaultValue: 0, min: 0, max: 10, step: 1, category: "Effects",
    },

    enableMouseInteraction: {
      type: "toggle", label: "Mouse Interaction",
      description: "Particles attracted to cursor",
      defaultValue: false, category: "Mouse Control",
    },
    mouseInfluence: {
      type: "slider", label: "Mouse Influence",
      description: "Strength of mouse attraction",
      defaultValue: 0.5, min: 0, max: 2, step: 0.1, category: "Mouse Control",
    },
  },

  // ========================================================================
  canvasSnow: {
    primaryColor: {
      type: "color", label: "Primary Color",
      description: "Color of half the snowflakes",
      defaultValue: "#ffffff", category: "Colors",
    },
    secondaryColor: {
      type: "color", label: "Secondary Color",
      description: "Color of the other half",
      defaultValue: "#cfe9ff", category: "Colors",
    },

    animationSpeed: {
      type: "slider", label: "Animation Speed",
      description: "Fall speed multiplier",
      defaultValue: 0.5, min: 0, max: 5, step: 0.1, category: "Animation",
    },

    snowflakePreset: {
      type: "select", label: "Snowflake Type",
      description: "Which shape(s) to render",
      defaultValue: "mixed", category: "Pattern",
      options: [
        { value: "mixed",    label: "Mixed (all four)" },
        { value: "circles",  label: "Circles" },
        { value: "flakes",   label: "Flakes (6-pointed)" },
        { value: "crystals", label: "Crystals" },
        { value: "stars",    label: "Stars (5-pointed)" },
      ],
    },

    snowflakeCount: {
      type: "slider", label: "Snowflake Count",
      description: "Base flake count (0 = off)",
      defaultValue: 100, min: 0, max: 300, step: 5, category: "Layout",
    },
    snowflakeSize: {
      type: "slider", label: "Snowflake Size",
      description: "Base flake size in pixels",
      defaultValue: 3, min: 1, max: 10, step: 0.5, category: "Layout",
    },
    sizeVariation: {
      type: "slider", label: "Size Variation",
      description: "Per-flake size randomness",
      defaultValue: 0.5, min: 0, max: 1, step: 0.05, category: "Layout",
    },
    density: {
      type: "slider", label: "Density Multiplier",
      description: "Multiplies the snowflake count",
      defaultValue: 1.0, min: 0.1, max: 2, step: 0.1, category: "Layout",
    },
    depthLayers: {
      type: "slider", label: "Depth Layers",
      description: "Parallax depth — more layers = more sense of depth",
      defaultValue: 3, min: 1, max: 5, step: 1, category: "Layout",
    },

    windStrength: {
      type: "slider", label: "Wind Strength",
      description: "Horizontal sinusoidal wind",
      defaultValue: 0.5, min: 0, max: 3, step: 0.1, category: "Wind",
    },
    swayAmount: {
      type: "slider", label: "Sway Amount",
      description: "Slow side-to-side sway",
      defaultValue: 0.5, min: 0, max: 2, step: 0.1, category: "Wind",
    },
    horizontalDrift: {
      type: "slider", label: "Horizontal Drift",
      description: "Multiplier on all horizontal motion",
      defaultValue: 1.0, min: 0, max: 3, step: 0.1, category: "Wind",
    },
    turbulence: {
      type: "slider", label: "Turbulence",
      description: "Random per-frame jitter",
      defaultValue: 0.5, min: 0, max: 2, step: 0.05, category: "Wind",
    },
    rotationSpeed: {
      type: "slider", label: "Rotation Speed",
      description: "How fast flakes spin",
      defaultValue: 1.0, min: 0, max: 5, step: 0.1, category: "Wind",
    },

    opacity: {
      type: "slider", label: "Opacity",
      description: "Master opacity",
      defaultValue: 0.85, min: 0, max: 1, step: 0.05, category: "Effects",
    },
    glowIntensity: {
      type: "slider", label: "Glow Intensity",
      description: "Glow strength",
      defaultValue: 0, min: 0, max: 3, step: 0.1, category: "Effects",
    },
    blur: {
      type: "slider", label: "Blur",
      description: "Soft blur in pixels",
      defaultValue: 0, min: 0, max: 4, step: 0.5, category: "Effects",
    },
    sparkleIntensity: {
      type: "slider", label: "Sparkle",
      description: "Twinkle effect strength",
      defaultValue: 0, min: 0, max: 1, step: 0.05, category: "Effects",
    },
    fadeDistance: {
      type: "slider", label: "Edge Fade",
      description: "Fade snowflakes near canvas edges (px)",
      defaultValue: 50, min: 0, max: 150, step: 5, category: "Effects",
    },

    enableMouseInteraction: {
      type: "toggle", label: "Mouse Interaction",
      description: "Snowflakes repel from cursor",
      defaultValue: false, category: "Mouse Control",
    },
    mouseInfluence: {
      type: "slider", label: "Mouse Influence",
      description: "Strength of mouse repulsion",
      defaultValue: 0.5, min: 0, max: 2, step: 0.1, category: "Mouse Control",
    },
  },

  // ========================================================================
  dynamicBlob: {
    primaryColor: {
      type: "color", label: "Primary Color",
      description: "Color of half the blobs",
      defaultValue: "#3b82f6", category: "Colors",
    },
    secondaryColor: {
      type: "color", label: "Secondary Color",
      description: "Color of the other half",
      defaultValue: "#8b5cf6", category: "Colors",
    },
    animationSpeed: {
      type: "slider", label: "Animation Speed",
      description: "Master speed multiplier",
      defaultValue: 0.5, min: 0, max: 5, step: 0.1, category: "Animation",
    },
    blobPattern: {
      type: "select", label: "Pattern",
      description: "How blobs are arranged",
      defaultValue: "circle", category: "Pattern",
      options: [
        { value: "circle",  label: "Circle (orbiting)" },
        { value: "random",  label: "Random" },
        { value: "grid",    label: "Grid" },
        { value: "wave",    label: "Wave" },
        { value: "cluster", label: "Cluster" },
      ],
    },
    blobCount: {
      type: "slider", label: "Blob Count",
      description: "Number of blobs (0 = off)",
      defaultValue: 6, min: 0, max: 12, step: 1, category: "Layout",
    },
    blobSize: {
      type: "slider", label: "Blob Size",
      description: "Base radius of each blob",
      defaultValue: 80, min: 0, max: 250, step: 5, category: "Layout",
    },
    blobSpread: {
      type: "slider", label: "Spread",
      description: "How much canvas area blobs occupy",
      defaultValue: 1.0, min: 0.1, max: 2, step: 0.1, category: "Layout",
    },
    blobFluidity: {
      type: "slider", label: "Fluidity",
      description: "Wandering motion amplitude",
      defaultValue: 0.5, min: 0, max: 2, step: 0.05, category: "Motion",
    },
    physicsStrength: {
      type: "slider", label: "Physics Strength",
      description: "Spring strength toward target position",
      defaultValue: 0.3, min: 0, max: 1, step: 0.05, category: "Motion",
    },
    movementSpeed: {
      type: "slider", label: "Movement Speed",
      description: "Velocity multiplier",
      defaultValue: 2.0, min: 0, max: 5, step: 0.1, category: "Motion",
    },
    pulsationSpeed: {
      type: "slider", label: "Pulsation Speed",
      description: "How fast blobs grow/shrink rhythmically",
      defaultValue: 1.0, min: 0, max: 5, step: 0.1, category: "Motion",
    },
    blobSmoothness: {
      type: "slider", label: "Smoothness",
      description: "Edge softness — 0 hard core, 1 soft halo",
      defaultValue: 0.8, min: 0, max: 1, step: 0.05, category: "Effects",
    },
    glowIntensity: {
      type: "slider", label: "Glow Intensity",
      description: "Outer glow strength",
      defaultValue: 0.5, min: 0, max: 3, step: 0.1, category: "Effects",
    },
    enableMouseInteraction: {
      type: "toggle", label: "Mouse Interaction",
      description: "Blobs gravitate toward cursor",
      defaultValue: false, category: "Mouse Control",
    },
    mouseInfluence: {
      type: "slider", label: "Mouse Influence",
      description: "Strength of attraction",
      defaultValue: 0.5, min: 0, max: 2, step: 0.1, category: "Mouse Control",
    },
  },

  // ========================================================================
  noiseGradientFlow: {
    primaryColor: {
      type: "color", label: "Primary Color",
      description: "First gradient color",
      defaultValue: "#3b82f6", category: "Colors",
    },
    secondaryColor: {
      type: "color", label: "Secondary Color",
      description: "Second gradient color",
      defaultValue: "#8b5cf6", category: "Colors",
    },
    colorSaturation: {
      type: "slider", label: "Saturation",
      description: "Multiplier on color saturation (1 = original)",
      defaultValue: 1.0, min: 0, max: 2, step: 0.05, category: "Colors",
    },
    reverseDirection: {
      type: "toggle", label: "Reverse Colors",
      description: "Swap primary and secondary in the gradient",
      defaultValue: false, category: "Colors",
    },

    animationSpeed: {
      type: "slider", label: "Animation Speed",
      description: "Master speed multiplier",
      defaultValue: 0.5, min: 0, max: 5, step: 0.1, category: "Animation",
    },

    gradientDirection: {
      type: "select", label: "Direction",
      description: "Linear vs. radial gradient",
      defaultValue: "radial", category: "Pattern",
      options: [
        { value: "radial",     label: "Radial (centered)" },
        { value: "horizontal", label: "Horizontal (left → right)" },
        { value: "vertical",   label: "Vertical (top → bottom)" },
      ],
    },
    noisePattern: {
      type: "select", label: "Noise Pattern",
      description: "Algorithm driving the color animation",
      defaultValue: "perlin", category: "Pattern",
      options: [
        { value: "perlin",    label: "Perlin (smooth)" },
        { value: "simplex",   label: "Simplex" },
        { value: "fractal",   label: "Fractal" },
        { value: "turbulent", label: "Turbulent" },
      ],
    },
    gradientAngle: {
      type: "slider", label: "Gradient Angle (radial)",
      description: "Offset angle for radial gradient center",
      defaultValue: 0, min: 0, max: 360, step: 5, category: "Pattern",
    },
    gradientOffset: {
      type: "slider", label: "Gradient Offset",
      description: "Shift gradient center off-canvas",
      defaultValue: 0, min: -1, max: 1, step: 0.05, category: "Pattern",
    },
    gradientComplexity: {
      type: "slider", label: "Complexity",
      description: "Number of color stops (2 = simple, higher = banded)",
      defaultValue: 3, min: 2, max: 8, step: 1, category: "Pattern",
    },
    gradientSpread: {
      type: "slider", label: "Spread",
      description: "How much of the canvas the gradient covers",
      defaultValue: 0.8, min: 0.2, max: 1, step: 0.05, category: "Pattern",
    },

    noiseIntensity: {
      type: "slider", label: "Noise Intensity",
      description: "Strength of color animation",
      defaultValue: 0.8, min: 0, max: 2, step: 0.05, category: "Noise",
    },
    noiseScale: {
      type: "slider", label: "Noise Scale",
      description: "Time scale of the noise (0 = freeze animation)",
      defaultValue: 0.5, min: 0, max: 2.0, step: 0.05, category: "Noise",
    },
    waveFrequency: {
      type: "slider", label: "Wave Frequency",
      description: "How fast colors cycle",
      defaultValue: 1.5, min: 0.1, max: 5, step: 0.1, category: "Noise",
    },
    colorBlend: {
      type: "slider", label: "Color Blend",
      description: "Strength of stop-position animation",
      defaultValue: 2.0, min: 0, max: 5, step: 0.1, category: "Noise",
    },
    turbulence: {
      type: "slider", label: "Turbulence",
      description: "Multiplier when noise pattern is Turbulent",
      defaultValue: 0.5, min: 0, max: 2, step: 0.05, category: "Noise",
    },

    opacity: {
      type: "slider", label: "Opacity",
      description: "Master opacity (0 = invisible)",
      defaultValue: 1.0, min: 0, max: 1, step: 0.05, category: "Effects",
    },
    blurAmount: {
      type: "slider", label: "Blur",
      description: "Soft blur in pixels",
      defaultValue: 0, min: 0, max: 10, step: 0.5, category: "Effects",
    },
    glowEffect: {
      type: "toggle", label: "Enable Glow",
      description: "Add halo around the gradient",
      defaultValue: false, category: "Effects",
    },
    glowIntensity: {
      type: "slider", label: "Glow Intensity",
      description: "Halo strength when glow is enabled",
      defaultValue: 1.5, min: 0, max: 3, step: 0.1, category: "Effects",
    },
    pulseEffect: {
      type: "toggle", label: "Enable Pulse",
      description: "Rhythmic radial expansion (radial mode)",
      defaultValue: false, category: "Effects",
    },
    pulseSpeed: {
      type: "slider", label: "Pulse Speed",
      description: "How fast pulsing oscillates",
      defaultValue: 1.0, min: 0.1, max: 5, step: 0.1, category: "Effects",
    },

    enableMouseInteraction: {
      type: "toggle", label: "Mouse Interaction",
      description: "Cursor shifts the gradient",
      defaultValue: false, category: "Mouse Control",
    },
    mouseInfluence: {
      type: "slider", label: "Mouse Influence",
      description: "Strength of cursor displacement",
      defaultValue: 0.5, min: 0, max: 2, step: 0.1, category: "Mouse Control",
    },
  },

  // ========================================================================
  interactiveStarfield: {
    primaryColor: {
      type: "color", label: "Primary Color",
      description: "Color of half the stars",
      defaultValue: "#ffffff", category: "Colors",
    },
    secondaryColor: {
      type: "color", label: "Secondary Color",
      description: "Color of the other half",
      defaultValue: "#8b9aff", category: "Colors",
    },
    multiColorMode: {
      type: "toggle", label: "Multi-Color Mode",
      description: "Use a rainbow palette across stars",
      defaultValue: false, category: "Colors",
    },
    colorCycleSpeed: {
      type: "slider", label: "Color Cycle Speed",
      description: "Rainbow rotation speed (multi-color mode)",
      defaultValue: 1.0, min: 0, max: 5, step: 0.1, category: "Colors",
    },

    animationSpeed: {
      type: "slider", label: "Travel Speed",
      description: "How fast you fly through the field",
      defaultValue: 0.5, min: 0, max: 5, step: 0.1, category: "Animation",
    },
    twinkleRate: {
      type: "slider", label: "Twinkle Rate",
      description: "How fast stars pulse in size",
      defaultValue: 0.02, min: 0, max: 0.2, step: 0.005, category: "Animation",
    },

    starCount: {
      type: "slider", label: "Star Count",
      description: "Number of stars (0 = off)",
      defaultValue: 200, min: 0, max: 500, step: 10, category: "Layout",
    },
    starSize: {
      type: "slider", label: "Star Size",
      description: "Base star radius multiplier",
      defaultValue: 2, min: 0.5, max: 6, step: 0.1, category: "Layout",
    },
    starOpacity: {
      type: "slider", label: "Star Opacity",
      description: "Master opacity",
      defaultValue: 0.8, min: 0, max: 1, step: 0.05, category: "Layout",
    },
    parallaxDepth: {
      type: "slider", label: "Parallax Depth",
      description: "Depth of the field (higher = more depth)",
      defaultValue: 1000, min: 200, max: 3000, step: 50, category: "Layout",
    },
    fieldOfView: {
      type: "slider", label: "Field of View",
      description: "Camera FOV (default 75)",
      defaultValue: 75, min: 30, max: 120, step: 1, category: "Layout",
    },

    glowIntensity: {
      type: "slider", label: "Glow Intensity",
      description: "Star glow strength",
      defaultValue: 0.5, min: 0, max: 3, step: 0.1, category: "Effects",
    },
    glowRadius: {
      type: "slider", label: "Glow Radius",
      description: "Star glow blur in pixels",
      defaultValue: 10, min: 0, max: 30, step: 1, category: "Effects",
    },

    enableMouseInteraction: {
      type: "toggle", label: "Mouse Interaction",
      description: "Mouse moves the camera",
      defaultValue: false, category: "Mouse Control",
    },
    mouseInfluence: {
      type: "slider", label: "Mouse Influence",
      description: "Strength of camera shift",
      defaultValue: 0.5, min: 0, max: 2, step: 0.1, category: "Mouse Control",
    },
  },

  // ========================================================================
  interactiveFlowLines: {
    primaryColor: {
      type: "color", label: "Primary Color",
      description: "Color of half the trails",
      defaultValue: "#3b82f6", category: "Colors",
    },
    secondaryColor: {
      type: "color", label: "Secondary Color",
      description: "Color of the other half",
      defaultValue: "#8b5cf6", category: "Colors",
    },
    animationSpeed: {
      type: "slider", label: "Animation Speed",
      description: "Master speed multiplier",
      defaultValue: 0.5, min: 0, max: 5, step: 0.1, category: "Animation",
    },
    lineCount: {
      type: "slider", label: "Line Count",
      description: "Number of trails (0 = off)",
      defaultValue: 20, min: 0, max: 50, step: 1, category: "Layout",
    },
    lineLength: {
      type: "slider", label: "Trail Length",
      description: "How long each trail can grow",
      defaultValue: 100, min: 20, max: 300, step: 5, category: "Layout",
    },
    lineWidth: {
      type: "slider", label: "Line Width",
      description: "Stroke width in pixels",
      defaultValue: 2, min: 0.5, max: 6, step: 0.5, category: "Layout",
    },
    lineOpacity: {
      type: "slider", label: "Line Opacity",
      description: "Master opacity (0 = invisible)",
      defaultValue: 0.7, min: 0, max: 1, step: 0.05, category: "Layout",
    },
    flowSpeed: {
      type: "slider", label: "Flow Speed",
      description: "How fast trails advance per frame",
      defaultValue: 2.0, min: 0, max: 8, step: 0.1, category: "Motion",
    },
    turbulence: {
      type: "slider", label: "Turbulence",
      description: "Random per-frame jitter on each trail",
      defaultValue: 0.5, min: 0, max: 3, step: 0.05, category: "Motion",
    },
    flowCurvature: {
      type: "slider", label: "Curvature",
      description: "Sinusoidal curving applied to each trail",
      defaultValue: 0.3, min: 0, max: 2, step: 0.05, category: "Motion",
    },
    trailFade: {
      type: "slider", label: "Trail Fade",
      description: "How fast old trail points disappear",
      defaultValue: 0.02, min: 0.005, max: 0.1, step: 0.005, category: "Effects",
    },
    glowIntensity: {
      type: "slider", label: "Glow Intensity",
      description: "Halo around the lines",
      defaultValue: 0, min: 0, max: 3, step: 0.1, category: "Effects",
    },
    enableMouseInteraction: {
      type: "toggle", label: "Mouse Interaction",
      description: "Trails get pulled toward the cursor",
      defaultValue: false, category: "Mouse Control",
    },
    mouseInfluence: {
      type: "slider", label: "Mouse Influence",
      description: "Strength of mouse attraction",
      defaultValue: 0.5, min: 0, max: 2, step: 0.1, category: "Mouse Control",
    },
  },

  // ========================================================================
  hexagonMesh: {
    primaryColor: {
      type: "color", label: "Primary Color",
      description: "Base color of the cells",
      defaultValue: "#3b82f6", category: "Colors",
    },
    secondaryColor: {
      type: "color", label: "Secondary Color",
      description: "Color used for cells riding wave/pulse peaks",
      defaultValue: "#8b5cf6", category: "Colors",
    },
    animationSpeed: {
      type: "slider", label: "Animation Speed",
      description: "Master speed multiplier",
      defaultValue: 0.5, min: 0, max: 5, step: 0.1, category: "Animation",
    },

    hexagonSize: {
      type: "slider", label: "Hexagon Size",
      description: "Cell radius in pixels",
      defaultValue: 30, min: 8, max: 100, step: 1, category: "Layout",
    },
    spacing: {
      type: "slider", label: "Spacing",
      description: "Pixel gap between cells",
      defaultValue: 5, min: 0, max: 30, step: 1, category: "Layout",
    },
    gridOffset: {
      type: "slider", label: "Grid Offset",
      description: "Shift the whole grid horizontally and vertically",
      defaultValue: 0, min: -1, max: 1, step: 0.05, category: "Layout",
    },

    lineWidth: {
      type: "slider", label: "Line Width",
      description: "Stroke thickness (0 = no outline)",
      defaultValue: 2, min: 0, max: 8, step: 0.5, category: "Strokes",
    },
    strokeOpacity: {
      type: "slider", label: "Stroke Opacity",
      description: "Outline opacity",
      defaultValue: 1.0, min: 0, max: 1, step: 0.05, category: "Strokes",
    },
    fillOpacity: {
      type: "slider", label: "Fill Opacity",
      description: "Cell fill opacity (0 = wireframe only)",
      defaultValue: 0.1, min: 0, max: 1, step: 0.05, category: "Strokes",
    },

    pulseRate: {
      type: "slider", label: "Pulse Rate",
      description: "How fast cells pulse",
      defaultValue: 0.02, min: 0, max: 0.1, step: 0.005, category: "Motion",
    },
    waveEffect: {
      type: "slider", label: "Wave Effect",
      description: "Travelling-wave amplitude across the grid",
      defaultValue: 0.0, min: 0, max: 3, step: 0.1, category: "Motion",
    },
    rotationSpeed: {
      type: "slider", label: "Rotation Speed",
      description: "Each cell spins at this rate",
      defaultValue: 0.0, min: 0, max: 3, step: 0.1, category: "Motion",
    },
    depthEffect: {
      type: "slider", label: "Depth Effect",
      description: "How much cells scale based on depth wave",
      defaultValue: 0.5, min: 0, max: 2, step: 0.05, category: "Motion",
    },

    edgeGlow: {
      type: "slider", label: "Edge Glow",
      description: "Halo around the mesh",
      defaultValue: 0, min: 0, max: 3, step: 0.1, category: "Effects",
    },

    enableMouseInteraction: {
      type: "toggle", label: "Mouse Interaction",
      description: "Cells near cursor scale up",
      defaultValue: false, category: "Mouse Control",
    },
    mouseInfluence: {
      type: "slider", label: "Mouse Influence",
      description: "Strength of mouse scaling effect",
      defaultValue: 0.5, min: 0, max: 2, step: 0.1, category: "Mouse Control",
    },
  },

  // ========================================================================
  waveformSineWaves: {
    primaryColor: {
      type: "color", label: "Primary Color",
      description: "Color of half the waves",
      defaultValue: "#3b82f6", category: "Colors",
    },
    secondaryColor: {
      type: "color", label: "Secondary Color",
      description: "Color of the other half",
      defaultValue: "#8b5cf6", category: "Colors",
    },
    colorShift: {
      type: "slider", label: "Color Shift",
      description: "Offsets which wave gets which color",
      defaultValue: 0, min: 0, max: 1, step: 0.05, category: "Colors",
    },

    animationSpeed: {
      type: "slider", label: "Animation Speed",
      description: "Master speed multiplier",
      defaultValue: 0.5, min: 0, max: 5, step: 0.1, category: "Animation",
    },
    dynamicPhase: {
      type: "slider", label: "Dynamic Phase",
      description: "Continuous phase drift over time",
      defaultValue: 0, min: 0, max: 5, step: 0.1, category: "Animation",
    },

    waveCount: {
      type: "slider", label: "Wave Count",
      description: "Number of stacked waves (0 = off)",
      defaultValue: 4, min: 0, max: 10, step: 1, category: "Layout",
    },
    waveSeparation: {
      type: "slider", label: "Wave Separation",
      description: "Vertical spacing between waves",
      defaultValue: 1.0, min: 0.2, max: 2, step: 0.05, category: "Layout",
    },
    waveOffset: {
      type: "slider", label: "Vertical Offset",
      description: "Shift the whole stack up or down",
      defaultValue: 0, min: -200, max: 200, step: 5, category: "Layout",
    },
    lineWidth: {
      type: "slider", label: "Line Width",
      description: "Stroke thickness in pixels",
      defaultValue: 2, min: 0.5, max: 8, step: 0.5, category: "Layout",
    },
    waveOpacity: {
      type: "slider", label: "Wave Opacity",
      description: "Master opacity (0 = invisible)",
      defaultValue: 1.0, min: 0, max: 1, step: 0.05, category: "Layout",
    },
    waveSmoothing: {
      type: "slider", label: "Smoothing",
      description: "Below 0.5 = sharp polyline, above = smooth Bezier curves",
      defaultValue: 1.0, min: 0, max: 2, step: 0.05, category: "Layout",
    },

    amplitude: {
      type: "slider", label: "Amplitude",
      description: "How tall the waves swing",
      defaultValue: 50, min: 0, max: 200, step: 5, category: "Wave Shape",
    },
    frequency: {
      type: "slider", label: "Frequency (cycles)",
      description: "How many wave cycles fit across the width",
      defaultValue: 1.5, min: 0.5, max: 8, step: 0.1, category: "Wave Shape",
    },
    phaseShift: {
      type: "slider", label: "Phase Shift",
      description: "Per-wave phase offset — desyncs stacked waves",
      defaultValue: 1.0, min: 0, max: 5, step: 0.1, category: "Wave Shape",
    },
    waveDistortion: {
      type: "slider", label: "Distortion",
      description: "Sharper peaks (0 = pure sine, higher = squarer)",
      defaultValue: 0, min: 0, max: 3, step: 0.05, category: "Wave Shape",
    },
    harmonicMix: {
      type: "slider", label: "Harmonic Mix",
      description: "Adds a 2x-frequency overtone",
      defaultValue: 0, min: 0, max: 1, step: 0.05, category: "Wave Shape",
    },
    waveDecay: {
      type: "slider", label: "Wave Decay",
      description: "Amplitude fades along the length of each wave",
      defaultValue: 0, min: 0, max: 1, step: 0.05, category: "Wave Shape",
    },

    glowIntensity: {
      type: "slider", label: "Glow Intensity",
      description: "Halo around the wave strokes",
      defaultValue: 0, min: 0, max: 3, step: 0.1, category: "Effects",
    },
  },

  // ========================================================================
  neonLightTrails: {
    primaryColor: {
      type: "color", label: "Primary Color",
      description: "Color of half the trails",
      defaultValue: "#00ffff", category: "Colors",
    },
    secondaryColor: {
      type: "color", label: "Secondary Color",
      description: "Color of the other half",
      defaultValue: "#ff00ff", category: "Colors",
    },
    multiColorMode: {
      type: "toggle", label: "Multi-Color Mode",
      description: "Each particle gets a unique hue (overrides primary/secondary)",
      defaultValue: false, category: "Colors",
    },
    neonColorCycleSpeed: {
      type: "slider", label: "Color Cycle Speed",
      description: "Continuously rotate trail hues",
      defaultValue: 0, min: 0, max: 3, step: 0.1, category: "Colors",
    },

    animationSpeed: {
      type: "slider", label: "Animation Speed",
      description: "Master time multiplier",
      defaultValue: 0.5, min: 0, max: 5, step: 0.1, category: "Animation",
    },
    particleNetworkSpeed: {
      type: "slider", label: "Travel Speed",
      description: "How fast particles travel along their paths",
      defaultValue: 1.0, min: 0, max: 3, step: 0.1, category: "Animation",
    },

    pathStyle: {
      type: "select", label: "Path Style",
      description: "Force model driving the particle motion",
      defaultValue: "smooth", category: "Pattern",
      options: [
        { value: "smooth",  label: "Smooth (organic curves)" },
        { value: "spiral",  label: "Spiral (orbital)" },
        { value: "angular", label: "Angular (sharp turns)" },
        { value: "random",  label: "Random (chaotic)" },
      ],
    },
    pathComplexity: {
      type: "slider", label: "Path Complexity",
      description: "Strength of the chosen force model (0 = ballistic)",
      defaultValue: 0.5, min: 0, max: 2, step: 0.05, category: "Pattern",
    },

    particleCount: {
      type: "slider", label: "Particle Count",
      description: "Number of light particles (0 = off)",
      defaultValue: 40, min: 0, max: 200, step: 5, category: "Particles",
    },
    particleSize: {
      type: "slider", label: "Particle Size",
      description: "Head particle radius",
      defaultValue: 3, min: 0, max: 10, step: 0.5, category: "Particles",
    },
    particleOpacity: {
      type: "slider", label: "Particle Opacity",
      description: "Master opacity (0 = invisible)",
      defaultValue: 0.8, min: 0, max: 1, step: 0.05, category: "Particles",
    },
    energyPulse: {
      type: "slider", label: "Energy Pulse",
      description: "Rhythmic intensity oscillation per particle",
      defaultValue: 0.3, min: 0, max: 1.5, step: 0.05, category: "Particles",
    },

    bloomIntensity: {
      type: "slider", label: "Bloom Intensity",
      description: "HDR neon glow strength",
      defaultValue: 1.5, min: 0, max: 3, step: 0.1, category: "Glow",
    },
    bloomRadius: {
      type: "slider", label: "Bloom Radius",
      description: "Halo blur radius (auto-capped at 25 for performance)",
      defaultValue: 12, min: 0, max: 25, step: 1, category: "Glow",
    },
    trailIntensity: {
      type: "slider", label: "Trail Intensity",
      description: "How visible the motion trail is",
      defaultValue: 0.8, min: 0, max: 1, step: 0.05, category: "Glow",
    },
  },

  // ========================================================================
  animatedNoiseTexture: {
    primaryColor: {
      type: "color", label: "Primary Color",
      description: "Color used for high-noise regions",
      defaultValue: "#3b82f6", category: "Colors",
    },
    secondaryColor: {
      type: "color", label: "Secondary Color",
      description: "Color used for low-noise regions",
      defaultValue: "#0a0a1a", category: "Colors",
    },

    animationSpeed: {
      type: "slider", label: "Animation Speed",
      description: "Master speed multiplier",
      defaultValue: 0.5, min: 0, max: 5, step: 0.1, category: "Animation",
    },
    noiseSpeed: {
      type: "slider", label: "Noise Speed",
      description: "How fast the texture evolves",
      defaultValue: 1.0, min: 0, max: 3, step: 0.1, category: "Animation",
    },

    noiseType: {
      type: "select", label: "Noise Type",
      description: "Algorithm driving the texture",
      defaultValue: "perlin", category: "Pattern",
      options: [
        { value: "perlin",   label: "Perlin (smooth)" },
        { value: "fbm",      label: "Fractal Brownian Motion" },
        { value: "ridged",   label: "Ridged (mountainous)" },
        { value: "cellular", label: "Cellular / Voronoi" },
        { value: "marble",   label: "Marble veining" },
        { value: "fire",     label: "Fire" },
        { value: "clouds",   label: "Clouds" },
        { value: "electric", label: "Electric / lightning" },
        { value: "wood",     label: "Wood grain" },
      ],
    },

    noiseScale: {
      type: "slider", label: "Noise Scale",
      description: "Texture detail size (smaller = larger features)",
      defaultValue: 0.04, min: 0.01, max: 0.3, step: 0.005, category: "Texture",
    },
    frequencyMultiplier: {
      type: "slider", label: "Frequency Multiplier",
      description: "Scales the spatial frequency",
      defaultValue: 1.0, min: 0.1, max: 3, step: 0.1, category: "Texture",
    },
    octaves: {
      type: "slider", label: "Octaves",
      description: "How many noise layers to combine (more = more detail, more CPU)",
      defaultValue: 3, min: 1, max: 6, step: 1, category: "Texture",
    },
    persistence: {
      type: "slider", label: "Persistence",
      description: "Amplitude falloff per octave",
      defaultValue: 0.5, min: 0.1, max: 0.9, step: 0.05, category: "Texture",
    },
    turbulence: {
      type: "slider", label: "Turbulence",
      description: "Strength for marble / fire / electric patterns",
      defaultValue: 0.5, min: 0, max: 2, step: 0.05, category: "Texture",
    },

    noiseIntensity: {
      type: "slider", label: "Opacity",
      description: "Overall opacity (0 = transparent)",
      defaultValue: 1.0, min: 0, max: 1, step: 0.05, category: "Effects",
    },
    contrast: {
      type: "slider", label: "Contrast",
      description: "Sharpens the colour transitions",
      defaultValue: 1.0, min: 0.2, max: 3, step: 0.05, category: "Effects",
    },
    brightness: {
      type: "slider", label: "Brightness",
      description: "Brightens or darkens the result",
      defaultValue: 1.0, min: 0.2, max: 2, step: 0.05, category: "Effects",
    },
  },

  // ========================================================================
  geometric3DMesh: {
    primaryColor: {
      type: "color", label: "Primary Color",
      description: "Color of half the shapes",
      defaultValue: "#3b82f6", category: "Colors",
    },
    secondaryColor: {
      type: "color", label: "Secondary Color",
      description: "Color of the other half",
      defaultValue: "#8b5cf6", category: "Colors",
    },

    animationSpeed: {
      type: "slider", label: "Animation Speed",
      description: "Master time multiplier",
      defaultValue: 0.5, min: 0, max: 5, step: 0.1, category: "Animation",
    },
    rotationSpeed: {
      type: "slider", label: "Rotation Speed",
      description: "How fast each shape spins",
      defaultValue: 1.0, min: 0, max: 5, step: 0.1, category: "Animation",
    },

    shapeType: {
      type: "select", label: "Shape Type",
      description: "Geometric primitive to render",
      defaultValue: "cube", category: "Pattern",
      options: [
        { value: "cube",        label: "Cube" },
        { value: "pyramid",     label: "Pyramid" },
        { value: "sphere",      label: "Sphere" },
        { value: "torus",       label: "Torus" },
        { value: "cylinder",    label: "Cylinder" },
        { value: "octahedron",  label: "Octahedron" },
        { value: "tetrahedron", label: "Tetrahedron" },
      ],
    },
    renderMode: {
      type: "select", label: "Render Mode",
      description: "How faces are drawn",
      defaultValue: "solid", category: "Pattern",
      options: [
        { value: "solid",     label: "Solid (filled faces)" },
        { value: "wireframe", label: "Wireframe (edges only)" },
        { value: "points",    label: "Points (vertices)" },
      ],
    },

    shapeCount: {
      type: "slider", label: "Shape Count",
      description: "Number of shapes (0 = off)",
      defaultValue: 4, min: 0, max: 12, step: 1, category: "Layout",
    },
    shapeScale: {
      type: "slider", label: "Shape Size",
      description: "Size multiplier",
      defaultValue: 1.0, min: 0.2, max: 3, step: 0.1, category: "Layout",
    },
    cameraDistance: {
      type: "slider", label: "Camera Distance",
      description: "How far back the camera is",
      defaultValue: 400, min: 150, max: 1200, step: 10, category: "Layout",
    },
    fieldOfView: {
      type: "slider", label: "Field of View",
      description: "Camera FOV — narrower = more zoomed in",
      defaultValue: 75, min: 30, max: 120, step: 1, category: "Layout",
    },

    lineWidth: {
      type: "slider", label: "Line Width",
      description: "Edge thickness (used in solid + wireframe)",
      defaultValue: 1.5, min: 0, max: 6, step: 0.5, category: "Style",
    },
    faceOpacity: {
      type: "slider", label: "Face Opacity",
      description: "Solid-mode fill opacity",
      defaultValue: 0.85, min: 0, max: 1, step: 0.05, category: "Style",
    },

    lightingIntensity: {
      type: "slider", label: "Light Intensity",
      description: "Strength of the directional light",
      defaultValue: 1.0, min: 0, max: 3, step: 0.1, category: "Lighting",
    },
    ambientLight: {
      type: "slider", label: "Ambient Light",
      description: "Base brightness on shadow-side faces",
      defaultValue: 0.3, min: 0, max: 1, step: 0.05, category: "Lighting",
    },
  },

  // ========================================================================
  textParticleReveal: {
    primaryColor: {
      type: "color", label: "Primary Color",
      description: "Color A in the per-particle blend",
      defaultValue: "#3b82f6", category: "Colors",
    },
    secondaryColor: {
      type: "color", label: "Secondary Color",
      description: "Color B in the per-particle blend",
      defaultValue: "#8b5cf6", category: "Colors",
    },
    colorTransitionSpeed: {
      type: "slider", label: "Color Transition Speed",
      description: "How fast particles cycle between primary and secondary",
      defaultValue: 0.3, min: 0, max: 3, step: 0.05, category: "Colors",
    },

    animationSpeed: {
      type: "slider", label: "Animation Speed",
      description: "Master time multiplier",
      defaultValue: 0.5, min: 0, max: 5, step: 0.1, category: "Animation",
    },

    textContent: {
      type: "text", label: "Text",
      description: "What text to reveal (use \\n for line breaks)",
      defaultValue: "Canvas Code", category: "Text",
    },
    fontFamily: {
      type: "select", label: "Font",
      description: "System font to render the text in",
      defaultValue: "system-ui", category: "Text",
      options: [
        { value: "system-ui",      label: "System UI" },
        { value: "Arial",          label: "Arial" },
        { value: "Helvetica",      label: "Helvetica" },
        { value: "Georgia",        label: "Georgia" },
        { value: "'Times New Roman', serif", label: "Times New Roman" },
        { value: "'Courier New', monospace", label: "Courier New" },
        { value: "Verdana",        label: "Verdana" },
        { value: "Impact",         label: "Impact" },
        { value: "'Trebuchet MS'", label: "Trebuchet MS" },
      ],
    },
    fontWeight: {
      type: "select", label: "Font Weight",
      description: "How heavy the strokes are",
      defaultValue: "700", category: "Text",
      options: [
        { value: "300", label: "Light (300)" },
        { value: "400", label: "Regular (400)" },
        { value: "600", label: "Semibold (600)" },
        { value: "700", label: "Bold (700)" },
        { value: "900", label: "Black (900)" },
      ],
    },
    textSize: {
      type: "slider", label: "Text Size",
      description: "Font size in pixels",
      defaultValue: 96, min: 24, max: 240, step: 2, category: "Text",
    },
    letterSpacing: {
      type: "slider", label: "Letter Spacing",
      description: "Extra pixels between letters",
      defaultValue: 0, min: 0, max: 30, step: 1, category: "Text",
    },

    revealMode: {
      type: "select", label: "Reveal Mode",
      description: "How particles travel to the text",
      defaultValue: "converge", category: "Reveal",
      options: [
        { value: "converge",   label: "Converge (from screen centre)" },
        { value: "explosion",  label: "Explosion (burst out)" },
        { value: "scatter",    label: "Scatter (random nearby)" },
        { value: "wave",       label: "Wave (sinusoidal sweep)" },
        { value: "typewriter", label: "Typewriter (left to right)" },
        { value: "pulse",      label: "Pulse (rhythmic offset)" },
      ],
    },
    revealSpeed: {
      type: "slider", label: "Reveal Speed",
      description: "How fast the formation phase plays",
      defaultValue: 0.04, min: 0.005, max: 0.2, step: 0.005, category: "Reveal",
    },
    formationDelay: {
      type: "slider", label: "Formation Delay",
      description: "Per-particle stagger (higher = more wave-like)",
      defaultValue: 0.05, min: 0, max: 0.3, step: 0.01, category: "Reveal",
    },
    scatterDistance: {
      type: "slider", label: "Scatter Distance",
      description: "How far particles start from their target",
      defaultValue: 150, min: 0, max: 400, step: 5, category: "Reveal",
    },
    particleLife: {
      type: "slider", label: "Particle Life",
      description: "How long particles hold the formed text (4+ = permanent)",
      defaultValue: 3.0, min: 0.5, max: 5, step: 0.1, category: "Reveal",
    },
    bounceIntensity: {
      type: "slider", label: "Bounce",
      description: "Slight overshoot at end of formation",
      defaultValue: 0.3, min: 0, max: 2, step: 0.05, category: "Reveal",
    },

    particleCount: {
      type: "slider", label: "Particle Count",
      description: "Maximum particles (0 = off)",
      defaultValue: 1500, min: 0, max: 4000, step: 50, category: "Particles",
    },
    particleSize: {
      type: "slider", label: "Particle Size",
      description: "Radius of each particle dot",
      defaultValue: 1.5, min: 0.5, max: 6, step: 0.5, category: "Particles",
    },
    glowIntensity: {
      type: "slider", label: "Glow Intensity",
      description: "Halo around each particle",
      defaultValue: 0, min: 0, max: 3, step: 0.1, category: "Particles",
    },
  },
};

// helpers used by the UI
function getDefaults(effectId) {
  const reg = EFFECT_CONTROL_REGISTRY[effectId];
  const out = {};
  for (const key in reg) out[key] = reg[key].defaultValue;
  return out;
}

function getCategoriesInOrder(effectId) {
  const reg = EFFECT_CONTROL_REGISTRY[effectId];
  const order = [];
  for (const key in reg) {
    const c = reg[key].category;
    if (!order.includes(c)) order.push(c);
  }
  return order;
}

function getControlsByCategory(effectId) {
  const reg = EFFECT_CONTROL_REGISTRY[effectId];
  const out = {};
  for (const key in reg) {
    const c = reg[key].category;
    (out[c] = out[c] || []).push(key);
  }
  return out;
}

window.EFFECT_CONTROL_REGISTRY = EFFECT_CONTROL_REGISTRY;
window.getDefaults = getDefaults;
window.getCategoriesInOrder = getCategoriesInOrder;
window.getControlsByCategory = getControlsByCategory;
