'use strict';
// Invitation (batch du-b2, 2026-12-22). A castle court at noon. A steel gauntlet has been thrown down and lies huge at our feet -> the armed foe it was thrown to stands over it with its back to us -> across the hot flags he waits, arms wide and low, palms open, his blade still in the ground beside him.
// Anchor: the gauntlet. Layers: court -> him, rapier -> foe's back -> gauntlet.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), G = require('../parts_al3'), T = require('../parts_du4'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_open_guard', { land: [420, 520] }), L = [420, -200], lit = '#fff4d0'; T.noonCourt(C);
  const o = { at: [530, 262], scale: 0.72, hide: ['rapier', 'dagger', 'hand_n', 'hand_f'] }; C.raw('<ellipse cx="530" cy="494" rx="120" ry="12" fill="#2a1c0c" opacity="0.7" filter="url(#soft)"/>');
  U.rapier(C, [446, 352], 88, 130, { k: 1.0 }); C.raw('<ellipse cx="450" cy="498" rx="26" ry="6" fill="#2a1c0c" opacity="0.8"/>');
  const R = U.fit(C, 'duelist', { torso: -4, head: 4, cape: 14, sash: 6 }, o, { n: [642, 206], f: [416, 196], feet: { n: [582, 470], f: [484, 468] } }); K.lit(C, () => R.draw(), { dx: 2, dy: 7, rim: '#fff4d0' });
  for (const [s, u, fl] of [['n', [0.9, 0.3], true], ['f', [-0.9, 0.3], false]]) { const w = R.J('hand_' + s); G.gloveOpen(C, w, u, 0.62, { flip: fl }); }
  const M = Y.foe(C, [[930, 800], [928, 640], [916, 460], [890, 290], [872, 204]], 1.3, -1, { L, lit, rear: true, seed: 5, head: 2, rimW: 5, glow: 0.12, folds: 7 }); M.arm([820, 300], [748, 440], [724, 566], 'fist'); M.axe([1010, 320], [1080, 440], [1050, 540], -98, 190, 104, 1, 70);
  T.gauntlet(C, [164, 524], -5, 1.12);
  return C.svg();
};
