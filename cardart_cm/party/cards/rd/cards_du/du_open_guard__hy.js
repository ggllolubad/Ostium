'use strict';
// Invitation (batch du-b2, 2026-12-22). A castle court at noon. A steel gauntlet has been thrown down and lies huge at our feet -> the armed foe it was thrown to stands over it with its back to us -> across the hot flags he waits, arms wide and low, palms open, his blade stuck upright in the paving well away from him.
// Anchor: the gauntlet. Layers: court -> him, rapier -> foe's back -> gauntlet.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), O2 = require('../parts_or2'), T = require('../parts_du4'), F3 = require('../parts_fix3'), F2 = require('../parts_fix2'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_open_guard', { land: [420, 520] }), L = [420, -200], lit = '#fff4d0'; T.noonCourt(C);
  const o = { at: [530, 262], scale: 0.72, hide: ['rapier', 'dagger', 'hand_n', 'hand_f'] }; C.raw('<ellipse cx="530" cy="494" rx="120" ry="12" fill="#2a1c0c" opacity="0.7" filter="url(#soft)"/>');
  C.raw('<path d="M226,430L282,424L340,430L282,438Z" fill="#2a1c0c" opacity="0.55" filter="url(#soft)"/>'); U.rapier(C, [246, 284], 87, 142, { k: 1.0 }); C.raw('<path d="M234,430l10,-6l9,3l11,-3l6,7l-12,5l-14,1z" fill="#8c7a58" stroke="#1c1206" stroke-width="3.4" stroke-linejoin="round"/><path d="M244,429l18,-1" stroke="#1c1206" stroke-width="4"/>');
  const R = U.fit(C, 'duelist', { torso: -4, head: 4, cape: 14, sash: 6 }, o, { n: [642, 206], f: [416, 196], feet: { n: [582, 470], f: [484, 468] } }); K.lit(C, () => R.draw(), { dx: 2, dy: 7, rim: '#fff4d0' });
  for (const [s, u, fl] of [['n', 1, true], ['f', -1, false]]) { const w = R.J('hand_' + s), e = R.J('forearm_' + s), a = U.ang(e, w); void u; { O2.palm(C, [w[0] - Math.cos(a * U.D2) * 9, w[1] - Math.sin(a * U.D2) * 9], a, 0.86, { skin: '#5a4232', spread: 0.42, curl: 0.12, flip: fl }); } }
  const M = Y.foe(C, [[930, 800], [928, 640], [916, 460], [890, 290], [872, 204]], 1.3, -1, { L, lit, rear: true, seed: 5, head: 2, rimW: 5, glow: 0.12, folds: 7 }); M.arm([820, 300], [748, 440], [724, 566], 'fist'); M.axe([1000, 330], [1064, 450], [1012, 548], -92, 206, 78, 1, 60);
  F3.soft(C, 176, 522, 52, 7, 0.6); C.raw('<g transform="translate(142,512) scale(0.3,0.19)">'); T.gauntlet(C, [0, 0], -8, 1.0); C.raw('</g>');
  return C.svg();
};
