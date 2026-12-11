'use strict';
// The Star Chart (Stilled Spire): a great chart of the frozen sky pinned in a brass frame on an easel, its stars joined
// in figures and crowded with notes in a shaking hand (marks, not words); a brass dividers lying on the ledge.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('star_chart', { room: 'spire_orrery', crop: { cx: 0.5, zoom: 1.3, cy: 0.45, dim: 0.45 }, light: '#dce8f0' });
  C.floor(900, '#16141a');
  // the easel's legs behind the frame
  for (const [a, b] of [[[600, 120], [380, 920]], [[600, 120], [820, 920]], [[600, 120], [600, 960]]]) C.raw(`<path d="M${a[0]},${a[1]}L${b[0]},${b[1]}" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path d="M${a[0]},${a[1]}L${b[0]},${b[1]}" stroke="#4a3424" stroke-width="13" stroke-linecap="round"/>`);
  // the frame and the chart: deep blue paper, stars as pricked points, figures joined by fine lines
  const F = [230, 170, 970, 760];
  C.cel(poly([[F[0] - 26, F[1] - 26], [F[2] + 26, F[1] - 26], [F[2] + 26, F[3] + 26], [F[0] - 26, F[3] + 26]]), '#8a6a3a', { w: 7, rim: [-4, -4] });
  C.raw(`<rect x="${F[0]}" y="${F[1]}" width="${F[2] - F[0]}" height="${F[3] - F[1]}" fill="#1e2a40" stroke="${INK}" stroke-width="5"/>`);
  C.raw(`<circle cx="600" cy="465" r="260" fill="none" stroke="#a8b8d0" stroke-width="2" opacity="0.6"/><circle cx="600" cy="465" r="170" fill="none" stroke="#a8b8d0" stroke-width="1.5" opacity="0.4"/><path d="M340,465L860,465M600,205L600,725" stroke="#a8b8d0" stroke-width="1.5" opacity="0.4"/>`);
  const stars = []; for (let i = 0; i < 70; i++) { const a = C.r() * Math.PI * 2, r = Math.sqrt(C.r()) * 330; stars.push([600 + Math.cos(a) * r * 1.1, 465 + Math.sin(a) * r * 0.85]); }
  for (let i = 0; i < 20; i++) { const a = stars[i], b = stars[i + 20]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 220) C.raw(`<path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke="#c8d8f0" stroke-width="1.5" opacity="0.6"/>`); }
  for (const [x, y] of stars) if (x > F[0] + 10 && x < F[2] - 10 && y > F[1] + 10 && y < F[3] - 10) C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.5 + C.r() * 3.5)}" fill="#eef4ff"/>`);
  // the notes, crowding the margins in a hand that shakes: short wavering strokes
  for (let i = 0; i < 26; i++) { let x = F[0] + 20 + C.r() * 680, y = F[1] + 20 + C.r() * 550, d = `M${f(x)},${f(y)}`; for (let k = 0; k < 10; k++) { x += 5 + C.r() * 4; y += (C.r() - 0.5) * 6; d += `L${f(x)},${f(y)}`; } C.raw(`<path d="${d}" stroke="#d8c8a0" stroke-width="2" fill="none" opacity="0.75"/>`); }
  for (const [x, y] of [[420, 330], [760, 560]]) C.raw(`<circle cx="${x}" cy="${y}" r="26" fill="none" stroke="#d8c8a0" stroke-width="2.5" opacity="0.8"/>`);
  // the ledge and the brass dividers lying on it
  C.cel(poly([[F[0] - 40, F[3] + 26], [F[2] + 40, F[3] + 26], [F[2] + 50, F[3] + 56], [F[0] - 50, F[3] + 56]]), '#4a3424', { w: 6 });
  C.raw(`<path d="M700,${F[3] + 30}L780,${F[3] - 60}L860,${F[3] + 30}" stroke="${INK}" stroke-width="10" fill="none"/><path d="M700,${F[3] + 30}L780,${F[3] - 60}L860,${F[3] + 30}" stroke="#a8844a" stroke-width="5" fill="none"/><circle cx="780" cy="${F[3] - 60}" r="10" fill="#a8844a" stroke="${INK}" stroke-width="3"/>`);
  C.safe('chart', 600, 465);
  return C.svg();
};
