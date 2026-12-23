'use strict';
// Weigh the Wound (batch du-b2, 2026-12-22). A surgeon's chamber. Close: he holds a small brass balance up by its ring -> a lead weight in one pan, one fat drop of the foe's blood in the other, and the blood is the heavier -> between the pans, past them, the foe it came from, cut across the breast and still coming with its cleaver up.
// Anchor: the balance. Layers: room -> foe, cut -> him at the left -> balance, loads -> fist.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), X = require('../parts_x1'), T3 = require('../parts_du3'), T = require('../parts_du4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('du_weigh_the_wound', { land: [640, 360] }), L = [420, 120], lit = '#ffe0a8'; T.surgery(C);
  const M = Y.foe(C, [[700, 700], [698, 560], [692, 430], [676, 320], [664, 256]], 0.96, -1, { L, lit, eyes: 'wide', seed: 5, head: 4, rimW: 4, glow: 0.12 });
  M.cleaver([740, 350], [872, 390], [900, 292], -84, 1, 1.15); T3.slit(C, [[626, 374], [668, 402], [716, 412], [756, 404]], 7); for (const [q, w, k] of [[[[656, 398], [660, 440], [655, 476]], 5, 1], [[[700, 412], [704, 470], [699, 520]], 6, 2], [[[734, 410], [737, 440], [735, 458]], 4, 3]]) T3.thinRun(C, q, w, k);
  const g = [556, 96], o = { at: [206, 640], scale: 1.6, hide: ['rapier', 'dagger'] }, R = U.fit(C, 'duelist', { torso: 4, head: 6, cape: 8 }, o, { n: [430, 250], f: [110, 620], feet: { n: [280, 1100], f: [150, 1100] } }); K.lit(C, () => R.draw(), { dx: 7, dy: 5, rim: '#ffe0a8' });
  const h = [452, 236]; const B = T.brassBalance(C, [454, 262], { k: 1.05, a: 15, w: 82, arm: 176, stem: 60, drop: 130 });
  X.body(C, smooth([[B.L[0] - 26, B.L[1] + 4], [B.L[0] - 22, B.L[1] - 40], [B.L[0] + 22, B.L[1] - 40], [B.L[0] + 26, B.L[1] + 4]], true, 0.2), { col: '#6c7480', dark: '#1c2026', lite: '#f0f4f8', w: 5, r: 8 }); X.body(C, smooth([[B.L[0] - 9, B.L[1] - 40], [B.L[0] - 9, B.L[1] - 56], [B.L[0] + 9, B.L[1] - 56], [B.L[0] + 9, B.L[1] - 40]], true, 0.5), { col: '#6c7480', dark: '#1c2026', lite: '#f0f4f8', w: 4, r: 4 });
  { const [x, y] = B.R; C.raw(`<path d="${smooth([[x, y - 84], [x + 16, y - 48], [x + 38, y - 14], [x + 24, y + 10], [x - 24, y + 10], [x - 38, y - 14], [x - 16, y - 48]], true, 0.8)}" fill="#a81c12" stroke="#2c0403" stroke-width="5"/><path d="M${x - 20},${y - 14}Q${x - 18},${y - 36} ${x - 6},${y - 52}" stroke="#ffb8a4" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="${x - 16}" cy="${y - 2}" r="4" fill="#ffd8c8"/>`); }
  B.front(); T.ringTop(C, [454, 318], [440, 204]); R.top(['hand_n']);
  return C.svg();
};
