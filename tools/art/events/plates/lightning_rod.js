'use strict';
// The Lightning Rod (Stormwrack Coast): a tall iron rod on the clifftop, black with old strikes, the rock round its foot
// scarred with branching burns (lightning is shown as burns, never as bolts in the air); the storm coming in dark over
// the sea, rain beginning.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('lightning_rod', { room: 'coast_cliffs', crop: { cx: 0.72, zoom: 1.4, cy: 0.4, dim: 0.55 }, light: '#c8d0d8' });
  T.darkSky(C, 640, { col: '#06080c', op: 0.75 });
  // the clifftop: bare rock, the edge falling away on the right
  C.cel(smooth([[-20, 700], [300, 680], [700, 690], [920, 720], [1000, 820], [980, 1100], [-20, 1100]], true, 0.4), '#2e2c28', { w: 6, hatch: 0.25, rim: [-3, -4] });
  // the burns: branching black scars spreading over the rock from the rod's foot
  const R = [520, 790];
  const burn = (x, y, a, L, w) => { let pts = [[x, y]]; for (let k = 0; k < 6; k++) { const p = pts[pts.length - 1], b = a + (C.r() - 0.5) * 1.1; pts.push([p[0] + Math.cos(b) * L / 6, p[1] + Math.sin(b) * L / 6 * 0.35]);
      if (C.r() < 0.5 && w > 2) burn(pts[pts.length - 1][0], pts[pts.length - 1][1], b + (C.r() < 0.5 ? 0.8 : -0.8), L * 0.45, w * 0.55); }
    C.raw(`<path d="M${pts.map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="#0a0806" stroke-width="${f(w)}" fill="none" stroke-linecap="round"/>`); };
  for (let i = 0; i < 7; i++) burn(R[0], R[1], i / 7 * Math.PI * 2, 420, 9);
  C.raw(`<ellipse cx="${R[0]}" cy="${R[1]}" rx="90" ry="26" fill="#0a0806"/>`);
  // the rod: a tall iron shaft in a stone socket, black with strikes, its tip forked
  C.cel(T.box([R[0], R[1] - 20], 50, 26), '#4a4844', { w: 6 });
  C.raw(`<path d="M${R[0]},${R[1] - 40}L${R[0] + 6},90" stroke="${INK}" stroke-width="26"/><path d="M${R[0]},${R[1] - 40}L${R[0] + 6},90" stroke="#1e1c1a" stroke-width="16"/><path d="M${R[0] - 4},${R[1] - 60}L${R[0]},110" stroke="#6a6a68" stroke-width="3" opacity="0.6"/>`);
  C.raw(`<path d="M${R[0] - 30},60L${R[0] + 6},94L${R[0] + 40},56M${R[0] + 6},94L${R[0] + 8},40" stroke="${INK}" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M${R[0] - 30},60L${R[0] + 6},94L${R[0] + 40},56M${R[0] + 6},94L${R[0] + 8},40" stroke="#2a2826" stroke-width="7" fill="none" stroke-linecap="round"/>`);
  for (let i = 0; i < 6; i++) C.raw(`<path d="M${R[0] - 8},${200 + i * 90}l16,4" stroke="#0a0806" stroke-width="5"/>`);
  T.rain(C, { n: 140, ang: 75, op: 0.32, len: 60 });
  C.safe('rod', R[0], 300);
  return C.svg();
};
