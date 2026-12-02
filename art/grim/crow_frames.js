// Crows for the garth sky (2026-12-02): three wingbeat frames of a crow in flight, flying right, ink on nothing.
// Each frame 96 x 64. Usage: node grim/crow_frames.js  -> grim/hub/crow_<n>.svg (render with render.js --scale 1)
const { Art, G, INK, smooth } = require('../gr');
const fs = require('fs');
const f = n => +(+n).toFixed(1);
const FR = [
  { ang: -100, len: 34 },   // wings raised high
  { ang: -150, len: 38 },   // spread back, gliding
  { ang: 150, len: 30 },    // downstroke, tips below the body
];
FR.forEach((fr, i) => {
  const a = new Art(96, 64, 300 + i);
  const cx = 50, cy = 38;
  // the far wing first, a little shorter and darker
  // a wing: leading edge from the shoulder out to the tip, then fingered primaries and a ragged trailing edge back
  // to the body; ang is the direction of the tip from the shoulder (degrees, y down), len its reach
  const wing = (s, dark) => {
    const sh = [cx + 2, cy - 3], t = fr.ang * Math.PI / 180, L = fr.len * s;
    const ux = Math.cos(t), uy = Math.sin(t), nx = -uy, ny = ux;          // n points to the wing's trailing side
    const side = (ux < 0 ? -1 : 1) * (uy < 0 ? 1 : -1) || 1;
    const at = (u, v) => [sh[0] + ux * L * u + nx * L * v * side, sh[1] + uy * L * u + ny * L * v * side];
    const pts = [sh, at(0.45, -0.06), at(0.9, -0.04), at(1.0, 0.04), at(0.92, 0.1), at(0.98, 0.16), at(0.86, 0.2), at(0.9, 0.27), at(0.74, 0.3), at(0.5, 0.36), at(0.2, 0.34), [cx - 12, cy + 2]];
    a.shape({ d: smooth(pts, true, 0.3), fill: dark ? '#0e0c0c' : '#1a1716', depth: 3, ink: 1.2, hatch: 120, core: false, hl: false,
      lines: [0.55, 0.7, 0.85].map(k => ({ d: `M${at(k, 0.05).map(f).join(' ')} L${at(k - 0.05, 0.28).map(f).join(' ')}`, w: 0.6, op: 0.45 })) });
  };
  wing(0.82, true);
  // body: a heavy crow, wedge tail, thick beak
  a.shape({ d: smooth([[cx - 18, cy + 2], [cx - 30, cy - 2], [cx - 32, cy + 5], [cx - 20, cy + 6], [cx + 6, cy + 7], [cx + 20, cy + 3], [cx + 26, cy - 1], [cx + 34, cy + 1], [cx + 26, cy - 5], [cx + 14, cy - 6], [cx - 4, cy - 4]], true, 0.35),
    fill: '#1c1918', depth: 3, ink: 1.2, hatch: 120, core: false, hl: false });
  a.raw(`<circle cx="${cx + 22}" cy="${cy - 2.2}" r="1.1" fill="#8a8478"/>`);
  wing(1, false);
  fs.writeFileSync(`grim/hub/crow_${i}.svg`, a.svg());
});
console.log('crows', FR.length);
