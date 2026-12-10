'use strict';
// The Abandoned Anvil (Storm Foundry): an anvil on a silent line still glowing, a half-forged blade lying across it, its
// tang end bright, its point still a rough bar; the hammer left where it was set down; a quench trough beside it.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('abandoned_anvil', { room: 'foundry_floor', crop: { cx: 0.5, zoom: 1.3, cy: 0.42, dim: 0.45 }, light: '#ffa04a' });
  C.shade(500, 1080, 0.6); C.floor(900, '#120c08');
  // the quench trough behind on the right, dark water
  T.boxAt(C, [[780, 640], [1120, 650], [1120, 820], [780, 810]], [40, -30], { col: '#3a2a1c', top: '#1a120c', side: '#2a1c12' });
  C.raw(`<path d="M790,640L1120,650L1160,620L830,610Z" fill="#0a1214" stroke="${INK}" stroke-width="4"/>`);
  // the anvil on its stump, glowing from the heat in it
  const A = [480, 650];
  C.lightPool(A[0], A[1], 420, '#ff7a1a', 0.5);
  C.cel(smooth([[A[0] - 110, 900], [A[0] - 90, 760], [A[0] + 90, 760], [A[0] + 110, 900]], true, 0.3), '#3a2a1c', { w: 6, rim: [-3, -3], rimCol: '#ff9a4a' });
  C.cel(smooth([[A[0] - 250, A[1] - 20], [A[0] + 200, A[1] - 30], [A[0] + 300, A[1] - 10], [A[0] + 200, A[1] + 20], [A[0] + 120, A[1] + 30], [A[0] + 70, A[1] + 110], [A[0] - 60, A[1] + 110], [A[0] - 100, A[1] + 30], [A[0] - 230, A[1] + 20]], true, 0.3), '#3a2420', { w: 7, rim: [-4, -5], rimCol: '#ffb060', rimW: 10 });
  C.raw(`<path d="M${A[0] - 240},${A[1] - 16}L${A[0] + 280},${A[1] - 24}" stroke="#ff8a3a" stroke-width="8" opacity="0.8"/>`);
  C.glow(A[0], A[1] + 40, 160, '#ff6a1a', 0.5);
  // the half-forged blade across the face: the near half shaped and cooling dark, the point end a glowing rough bar
  const bg = 'bg' + C.id_(); C.def(`<linearGradient id="${bg}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a4440"/><stop offset="0.45" stop-color="#6a4a3a"/><stop offset="0.7" stop-color="#ff8a2a"/><stop offset="1" stop-color="#fff0b0"/></linearGradient>`);
  C.cel(`M${A[0] - 320},${A[1] - 40}L${A[0] - 40},${A[1] - 50}L${A[0] + 260},${A[1] - 56}L${A[0] + 300},${A[1] - 40}L${A[0] + 260},${A[1] - 26}L${A[0] - 40},${A[1] - 24}L${A[0] - 320},${A[1] - 26}Z`, `url(#${bg})`, { w: 5, hatch: 0, tone: 0 });
  C.glow(A[0] + 250, A[1] - 40, 70, '#ffd080', 0.9);
  C.raw(`<path d="M${A[0] - 320},${A[1] - 34}l-80,2" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M${A[0] - 320},${A[1] - 34}l-80,2" stroke="#4a4440" stroke-width="6" stroke-linecap="round"/>`);
  // the hammer set down on the floor against the stump
  C.raw(`<path d="M${A[0] + 120},880L${A[0] + 300},760" stroke="${INK}" stroke-width="18" stroke-linecap="round"/><path d="M${A[0] + 120},880L${A[0] + 300},760" stroke="#6a4a30" stroke-width="10" stroke-linecap="round"/>`);
  C.cel(T.box([A[0] + 310, 750], 40, 24), '#3a3836', { w: 5, rim: [-3, -3], rimCol: '#ff9a4a' });
  // sparks still lifting off the hot end
  for (let i = 0; i < 14; i++) C.raw(`<circle cx="${f(A[0] + 220 + C.r() * 120)}" cy="${f(A[1] - 80 - C.r() * 220)}" r="${f(1.5 + C.r() * 2.5)}" fill="#ffd080"/>`);
  C.safe('blade point', A[0] + 260, A[1] - 40);
  return C.svg();
};
