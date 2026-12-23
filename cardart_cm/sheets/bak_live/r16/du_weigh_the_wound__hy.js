'use strict';
// Weigh the Wound (batch du-b2, 2026-12-22). A surgeon's chamber. Close: he holds a small brass balance up by its ring -> a lead weight in one pan, one fat drop of the foe's blood in the other, and the blood is the heavier -> between the pans, past them, the foe it came from, cut across the breast and still coming with its cleaver up.
// Anchor: the balance. Layers: room -> foe, cut -> him at the left -> balance, loads -> fist.
// Repair 2026-12-22: the stem runs through the fist, the pivot hangs under it; the loose needle is gone.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), X = require('../parts_x1'), T3 = require('../parts_du3'), T = require('../parts_du4'), F6 = require('../parts_fix6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('du_weigh_the_wound', { land: [640, 360] }), L = [420, 120], lit = '#ffe0a8'; T.surgery(C);
  const M = Y.foe(C, [[700, 700], [698, 560], [692, 430], [676, 320], [664, 256]], 0.96, -1, { L, lit, eyes: 'wide', seed: 5, head: 4, rimW: 4, glow: 0.12 });
  F6.noGlow(C, () => M.cleaver([740, 350], [872, 390], [900, 292], -84, 1, 1.15)); T3.slit(C, [[626, 374], [668, 402], [716, 412], [756, 404]], 7); for (const [q, w, k] of [[[[656, 398], [660, 440], [655, 476]], 5, 1], [[[700, 412], [704, 470], [699, 520]], 6, 2], [[[734, 410], [737, 440], [735, 458]], 4, 3]]) T3.thinRun(C, q, w, k);
  const g = [474, 224], o = { at: [214, 640], scale: 1.6, hide: ['rapier', 'dagger'] }, R = U.fit(C, 'duelist', { torso: 4, head: 6, cape: 8 }, o, { n: g, f: [110, 620], feet: { n: [280, 1100], f: [150, 1100] } }); F6.him(C, R, { dx: 7, dy: 5, rim: '#ffe0a8' });
  // the balance hangs from his fist: one stem from the ring, down through the closed fingers, to the pivot below
  const B = F6.hangBalance(C, g, { top: 58, stem: 152, a: 13, w: 78, arm: 150, drop: 118 }); F6.weight(C, B.L);
  { const [x, y] = B.R; C.raw(`<path d="${smooth([[x, y - 84], [x + 16, y - 48], [x + 38, y - 14], [x + 24, y + 10], [x - 24, y + 10], [x - 38, y - 14], [x - 16, y - 48]], true, 0.8)}" fill="#a81c12" stroke="#2c0403" stroke-width="5"/><path d="M${x - 20},${y - 14}Q${x - 18},${y - 36} ${x - 6},${y - 52}" stroke="#ffb8a4" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="${x - 16}" cy="${y - 2}" r="4" fill="#ffd8c8"/>`); }
  B.front(); F6.over(C, R, ['hand_n']);
  return C.svg();
};
