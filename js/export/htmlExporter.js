// Standalone HTML exporter — generic, works with any effect class.
// Pulls the live source from window so what runs == what gets exported.

function exportHTML(effectId, EffectClass, params, options = {}) {
  const baseSrc = window.BaseEffect.toString();
  const fxSrc = EffectClass.toString();
  const className = EffectClass.name;
  const paramsJSON = JSON.stringify(params, null, 2);
  const canvasBg = options.canvasBg || "#000000";

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${className}</title>
<style>
  html,body{margin:0;height:100%;background:${canvasBg};overflow:hidden}
  canvas{display:block;width:100%;height:100%;background:${canvasBg}}
</style>
</head>
<body>
<canvas id="stage"></canvas>
<script>
${baseSrc}

${fxSrc}

const params = ${paramsJSON};

const canvas = document.getElementById("stage");
function fit(){
  const dpr = Math.min(window.devicePixelRatio||1, 2);
  const r = canvas.getBoundingClientRect();
  canvas.width  = Math.max(1, Math.round(r.width * dpr));
  canvas.height = Math.max(1, Math.round(r.height * dpr));
  if (effect) effect.resize(canvas.width, canvas.height);
}
const effect = new ${className}();
fit();
effect.init(canvas, params);
window.addEventListener("resize", fit);

let last = 0;
requestAnimationFrame(function loop(ts){
  const dt = last ? Math.min(64, ts - last)/16 : 1;
  last = ts;
  effect.render(canvas.getContext("2d"), params, dt);
  requestAnimationFrame(loop);
});
<\/script>
</body>
</html>
`;
}

window.exportHTML = exportHTML;
