'use strict';
// All In (batch du-b1, 2026-12-22). A fencing hall by day, floor boards, tall windows. He has thrown his whole length behind it, back leg straight out -> the rapier is in to the hilt under the foe's collar, the robe drawn into folds round it -> its point stands out of the back, red.
// The foe's own sword is still raised over it. Anchor: the hilt against the breast. Layers: hall -> foe's point, foe -> folds -> him, hilt.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), T = require('../parts_du3'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_all_in', { land: [700, 330] }), L = [420, 80], lit = '#ffe2b0'; PV.hall(C, { win: [[250, 48], [560, 48], [870, 48]], L: [420, 160] });
  const g = [668, 340], a = -7, u = [Math.cos(a * U.D2), Math.sin(a * U.D2)], P = d => [g[0] + u[0] * d, g[1] + u[1] * d];
  const M = Y.foe(C, [[884, 600], [856, 500], [822, 400], [786, 306], [756, 236]], 0.98, -1, { L, lit, eyes: 'wide', seed: 5, head: 4, rimW: 4, glow: 0.2, wind: 0.2 });
  const w = [946, 160]; M.sword([836, 320], [930, 262], w, -122, 236, 12);
  T.through(C, P(206), a, 158); T.pinch(C, P(44), a, 74); 
  M.arm([800, 372], [832, 462], [804, 536], 'open');
  const o = { at: [372, 392], scale: 0.98, rot: 0, hide: ['rapier', 'dagger'] }; U.feetShadow(C, [78, 560], 600);
  const R = U.fit(C, 'duelist', { torso: 40, head: -26, cape: 48, sash: 40 }, o, { n: g, f: [196, 300], feet: { n: [566, 570], f: [96, 570] }, heel: { f: 22 } }); K.lit(C, () => R.draw(), { dx: 5, dy: 5, rim: '#ffe2b0' });
  U.rapier(C, g, a, 60, { k: 1.25, part: 'hilt' }); R.top(['hand_n']);
  PV.flipCard(C); return C.svg();
};
