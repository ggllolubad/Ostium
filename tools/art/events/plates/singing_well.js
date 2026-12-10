'use strict';
// The Singing Well (Drowned Kingdom): a well sunk in the floor of the nave, its low stone ring wet; out of its dark rise
// pale breaths of song, rings of sound widening as they climb, singing the company's names.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('singing_well', { room: 'nave', crop: { cx: 0.5, zoom: 1.35, cy: 0.42, dim: 0.5 }, light: '#c8e8e0' });
  C.floor(640, '#1a2020');
  for (let i = 0; i < 8; i++) C.raw(`<path d="M${-200 + i * 200},1090L${300 + i * 90},650" stroke="#0c1212" stroke-width="3" opacity="0.7"/>`);
  for (const y of [720, 830, 980]) C.raw(`<path d="M-10,${y}L1210,${y - 10}" stroke="#0c1212" stroke-width="3" opacity="0.7"/>`);
  const c = [600, 820], rx = 300, ry = 96;
  // the dark of the well and the light far down in it
  C.raw(`<ellipse cx="${c[0]}" cy="${c[1]}" rx="${rx}" ry="${ry}" fill="#020404"/>`);
  C.glow(c[0], c[1] + 20, 140, '#a8e0d8', 0.5);
  // the stone ring: back half, then the songs rising, then the front half
  const ring = (a0, a1, n) => { for (let i = 0; i < n; i++) { const t0 = a0 + (a1 - a0) * i / n, t1 = a0 + (a1 - a0) * (i + 1) / n, P = (t, k) => [c[0] + Math.cos(t) * rx * k, c[1] + Math.sin(t) * ry * k], front = Math.sin((t0 + t1) / 2) > 0;
    const q = [P(t0, 1.18), P(t1, 1.18), P(t1, 1), P(t0, 1)]; C.cel(poly(q), front ? '#4a5654' : '#5a6664', { w: 5, rim: [-2, -3] });
    if (front) C.cel(poly([q[3], q[2], [q[2][0], q[2][1] + 50], [q[3][0], q[3][1] + 50]]), '#323c3a', { w: 4.5 }); } };
  ring(Math.PI, Math.PI * 2, 10);
  // the songs: pale ribbons of breath rising and curling, and rings of sound widening as they climb
  for (let i = 0; i < 5; i++) { const x = c[0] - 160 + i * 80, d = `M${x},${c[1]}C${x - 60},${c[1] - 200} ${x + 80},${c[1] - 340} ${x + (i - 2) * 50},${c[1] - 640}`;
    C.raw(`<path d="${d}" stroke="#d8f0ec" stroke-width="${14 - i}" fill="none" opacity="0.18" stroke-linecap="round"/><path d="${d}" stroke="#eefaf8" stroke-width="3" fill="none" opacity="0.5" stroke-linecap="round"/>`); }
  for (let k = 0; k < 6; k++) { const y = c[1] - 80 - k * 110, r = 120 + k * 60; C.raw(`<ellipse cx="${c[0]}" cy="${y}" rx="${r}" ry="${r * 0.22}" fill="none" stroke="#d8f0ec" stroke-width="${f(4 - k * 0.5)}" opacity="${(0.55 - k * 0.07).toFixed(2)}"/>`); }
  ring(0, Math.PI, 12);
  // water lying on the floor round it
  C.raw(`<path d="M200,980Q400,950 600,970T1000,960" stroke="#a8c8c0" stroke-width="4" fill="none" opacity="0.3"/>`);
  C.safe('well', c[0], c[1]);
  return C.svg();
};
