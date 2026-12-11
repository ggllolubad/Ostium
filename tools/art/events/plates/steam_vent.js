'use strict';
// The Steam Vent (Sundered Rime): a crack in the glacier floor breathing warm air in a steady plume; the snow melted back
// from its lips to wet rock, a rest-place if the ground holds; cracks spreading out through the ice round it.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('steam_vent', { room: 'rime_crevasse', crop: { cx: 0.5, zoom: 1.25, cy: 0.5, dim: 0.75 }, light: '#ffd8b0' });
  C.raw(`<path d="M-10,560Q600,520 1210,560L1210,1090L-10,1090Z" fill="#a8c4d4" stroke="${INK}" stroke-width="4"/>`);
  // the melted ring: wet dark rock round the vent
  const V = [600, 800];
  C.cel(smooth([[V[0] - 330, V[1] + 10], [V[0] - 250, V[1] - 70], [V[0] + 40, V[1] - 96], [V[0] + 300, V[1] - 60], [V[0] + 340, V[1] + 20], [V[0] + 200, V[1] + 100], [V[0] - 200, V[1] + 96]], true, 0.6), '#3a3e3c', { w: 5, hatch: 0.25 });
  C.lightPool(V[0], V[1], 280, '#ffb070', 0.35);
  // the vent itself: a ragged crack, warm light far down in it
  C.raw(`<path d="M${V[0] - 160},${V[1] + 10}L${V[0] - 70},${V[1] - 20}L${V[0] - 20},${V[1] + 6}L${V[0] + 60},${V[1] - 24}L${V[0] + 170},${V[1] + 4}L${V[0] + 70},${V[1] + 30}L${V[0] - 10},${V[1] + 22}L${V[0] - 90},${V[1] + 34}Z" fill="#1a0a04" stroke="${INK}" stroke-width="5"/>`);
  C.glow(V[0], V[1] + 6, 90, '#ff9a4a', 0.8);
  // cracks spreading out through the ice
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, L = 260 + C.r() * 200; let x = V[0] + Math.cos(a) * 300, y = V[1] + Math.sin(a) * 90, d = `M${f(x)},${f(y)}`;
    for (let k = 0; k < 4; k++) { x += Math.cos(a + (C.r() - 0.5)) * L / 4; y += Math.sin(a + (C.r() - 0.5)) * L / 12; d += `L${f(x)},${f(y)}`; }
    C.raw(`<path d="${d}" stroke="${INK}" stroke-width="4" fill="none"/><path d="${d}" stroke="#e8f4fa" stroke-width="1.5" fill="none" transform="translate(-2 -2)"/>`); }
  // the plume of steam, a steady column bending a little as it rises
  T.puffs(C, V[0], V[1] - 20, 760, 260, { op: 0.6, n: 18, drift: 120 });
  // a pack set down at the edge of the warm ring, as if someone thought of resting
  C.cel(smooth([[V[0] + 280, V[1] + 70], [V[0] + 300, V[1] - 20], [V[0] + 380, V[1] - 30], [V[0] + 400, V[1] + 60], [V[0] + 360, V[1] + 90]], true, 0.4), '#5a4632', { w: 5, rim: [-3, -3] });
  C.safe('vent', V[0], V[1]);
  return C.svg();
};
