# Canvas Code Generator

> Free, browser-based generator for animated HTML5 canvas effects. Tweak 13 effects in real time. Export to standalone HTML, JS, React, embed iframe or PNG. No build step, no signup, no telemetry. MIT licensed.

**Live tool:** [canvascodegenerator.com](https://canvascodegenerator.com/)

---

## What it does

Pick from 13 animated canvas effects, tweak every parameter (colour, density, speed, direction, blur, glow, etc.) with live controls, then export the result in the format that fits your project.

### Effects included

| Effect | What it is |
|---|---|
| **Fireworks** | Bursting particle fireworks with gravity and trails |
| **Matrix Rain** | Falling green character columns |
| **Particle Network** | Connected dots that draw lines when close |
| **Canvas Snow** | Drifting snowflakes with depth + wind |
| **Dynamic Blob** | Morphing organic blob with gradient fill |
| **Noise Gradient Flow** | Animated noise-driven gradient mesh |
| **Interactive Starfield** | Parallax stars that react to cursor |
| **Interactive Flow Lines** | Curves that bend around the mouse |
| **Hexagon Mesh** | Pulsing hexagonal grid |
| **Waveform Sine Waves** | Layered sine waves with phase shift |
| **Neon Light Trails** | Glowing motion trails |
| **Animated Noise Texture** | Film-grain noise overlay |

> Two further effects (`Geometric3DMesh` and `TextParticleReveal`) ship in the source but are commented out of the catalog. Uncomment the includes in `canvas-code.html` to revive them.

### Export formats

- **Standalone HTML** — a single self-contained `.html` file ready to upload anywhere
- **Plain JavaScript** — drop the function into any project, no dependencies
- **React component** — `export default function Effect()`, ready to import
- **Embed iframe** — paste into Notion, Webflow, or any CMS that allows HTML
- **PNG snapshot** — flat image of the current frame

---

## Use it locally

It's a static site with zero build step.

```bash
git clone https://github.com/digifrac/Canvas-Code-Generator.git
cd Canvas-Code-Generator
```

Open `canvas-code.html` in any modern browser. That's it.

If you prefer running through a local server (some browsers restrict `file://` access):

```bash
# Python 3
python -m http.server 8000

# Node
npx serve .
```

Then visit `http://localhost:8000/canvas-code.html`.

---

## Project structure

```
.
├── canvas-code.html          # Tool UI (entry point)
├── css/
│   └── style.css             # All editor + canvas chrome styles
└── js/
    ├── app.js                # Main app (Alpine.js state)
    ├── controls.js           # Dynamic control rendering
    ├── effects/              # One file per canvas effect
    │   ├── BaseEffect.js     # Shared parent class
    │   ├── catalog.js        # Effect registry
    │   └── ...
    └── export/               # One file per export format
        ├── htmlExporter.js
        ├── jsExporter.js
        ├── reactExporter.js
        └── embedExporter.js
```

### Dependencies

The runtime loads exactly **one** external dependency from a CDN:

- [Alpine.js 3.14.1](https://alpinejs.dev/) — small reactive framework for the UI

Everything else is vanilla JavaScript. The exported code has zero dependencies you don't choose.

---

## Adding your own effect

1. Copy `js/effects/BaseEffect.js` as a template
2. Implement `init()`, `update()`, `draw()` and your control definitions
3. Add a `<script src="js/effects/YourEffect.js"></script>` line to `canvas-code.html`
4. Register the effect in `js/effects/catalog.js`

Each effect is a self-contained class — you can read any of them in under 10 minutes.

---

## License

Released under the [MIT License](LICENSE). In plain English:

- ✅ Use the exported code in personal projects
- ✅ Use it in commercial / client work
- ✅ Modify it however you like
- ✅ Redistribute it as part of your products
- ✅ No attribution required (though appreciated)
- ❌ The authors are not liable for anything that goes wrong

---

## Author

Built and maintained by [Digital Fracture](https://digitalfracture.co.uk), an independent UK developer studio. We build production web apps and creative tooling.

## Support development

If Canvas Code saved you time and you'd like to support development:

☕ [buymeacoffee.com/digitalfracture](https://buymeacoffee.com/digitalfracture)

It's appreciated but never expected. The tool will always be free and MIT licensed.
