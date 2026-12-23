'use strict';
// Master's Eye (batch du-b1, 2026-12-22). A duelling ground at dawn, mist over the grass. Very close: his face, dead still, one eye catching the light -> it is fixed on the one thing sharp in the near dark, the open wound below the neck of the armed foe whose back fills the frame's edge, red and running.
// Anchor: the eye. Layers: field, mist -> him -> foe's back, sword -> seam.
const K = require('../r2kit'), F9 = require('../parts_fix9'), F8 = require('../parts_fix8'), F5 = require('../parts_fix5'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du3'), F6 = require('../parts_fix6'), X = require('../parts_x1'), LV = require('../parts_lvd'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_duellists_eye', { land: [440, 230] }), L = [520, 60], lit = '#f4e8c8'; T.duelGround(C);
  const o = { at: [128, 1428], scale: 4.6, hide: ['rapier', 'dagger'] }, R = U.fit(C, 'duelist', { torso: 6, head: 2, cape: 10 }, o, { n: [440, 1100], f: [-60, 1100] }); K.lit(C, () => LV.noRing(C, () => R.draw()), { dx: 9, dy: 4, rim: '#f4e8c8' });
  LV.ring(C, R); F9.litEye(C, R, [374, 244]);   // the near eye caught by the light
  // the foe's back at the frame's edge: the cut someone has already given it there bleeds down the robe
  { const M = Y.foe(C, [[1010, 980], [1006, 800], [996, 640], [972, 440], [950, 330]], 1.75, -1, { L, lit, rear: true, seed: 5, head: 4, rimW: 6, glow: 0.12, folds: 7 }), hd = [748, 482], A = -161; M.arm([914, 446], [846, 546], hd, null); F6.foeSword(C, M, null, null, hd, A, 214, 16, { s: 1.55, arm: false }); const Q = F8.FR(hd, A); { const e = Q(-68, 0); C.raw(`<circle cx="${e[0]}" cy="${e[1]}" r="18.5" fill="#1b1410"/>`); } X.body(C, F8.PL([Q(-30, -8), Q(-86, -7.4), Q(-86, 7.4), Q(-30, 8)]), { col: '#5a3a26', dark: '#1a0e08', lite: '#e0b884', w: 4.6, r: 6 }); for (const z of [-50, -62, -74]) X.line(C, [Q(z, -8), Q(z - 3, 8)], 2.6, '#1a0e08'); { const e = Q(-94, 0); C.raw(`<circle cx="${e[0]}" cy="${e[1]}" r="14" fill="#7c7a72" stroke="#120d0a" stroke-width="5"/><circle cx="${e[0] - 4}" cy="${e[1] - 5}" r="4.4" fill="#f4ecd8"/>`); } M.grip(hd, A, 1.02);
F6.veinCut(C, [1034, 440], [984, 582], 17, { runs: [[0.34, 74, 7], [0.6, 150, 9], [0.86, 64, 6]], seed: 6, peak: 0.45 }); }
  return C.svg();
};
