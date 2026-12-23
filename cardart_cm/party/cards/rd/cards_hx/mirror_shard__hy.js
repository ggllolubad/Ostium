'use strict';
// Mirror Shard (hx-b2 2026-12-22). A field camp at first light. The bulwark holds his door upright before him, face to us -> on one knee, she binds a long jagged piece of looking-glass to its face with leather, one hand on the glass, the other hauling the strap tight -> in the glass, bright as day, stands what is coming: a hooded foe, cleaver up.
// Anchor: the shard. Layers: camp -> him -> door -> shard, reflection -> straps -> her -> her hands.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), A2 = require('../parts_al2'), X = require('../parts_x1'), Y = require('../parts_x2'), O = require('../parts_or2'), H = require('../parts_hx3'), F2 = require('../parts_fix2'), OE = require('../parts_grip'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('mirror_shard', { land: [560, 300] }), lit = '#ffe2b0'; H.dawnCamp(C);
  const R = W.him(C, { torso: 6, head: 6 }, { at: [262, 372], scale: 0.98, feet: { n: [196, 588], f: [330, 580] }, lit: { dx: -6, dy: 5, rim: lit } }, { n: { to: [404, 296], len: 1.3, bend: 1, grip: -84 }, f: { to: [486, 92], len: 1.4, bend: -1, grip: 10 } }); R.shadow(606); F2.noFists(C, R, () => { R.draw(); R.only(['head']); }, ['n']);
  H.shade(C, 540, 598, 170, 14); const P = X.frontDoor(C, [[424, 84], [672, 116], [672, 572], [424, 604]], { th: 26 }); R.top('f', ['hand'], true); OE.overEdge(C, [410, 300], 0, 1.0);
  const q = [[506, 126], [566, 166], [592, 140], [648, 236], [630, 292], [644, 340], [602, 380], [574, 506], [534, 414], [496, 398], [492, 346], [446, 290], [478, 236], [462, 190]];
  A2.strapBand(C, [[424, 214], [540, 208], [672, 210]], 24, { col: '#6a4028' });
  H.mirrorShard(C, q, () => { PV.halo(C, [610, 190], 130, 0.8, '#fff4d8'); const M = Y.foe(C, [[570, 620], [568, 520], [562, 430], [552, 356], [538, 304]], 0.62, -1, { L: [640, 180], lit: '#fff0d0', eyes: 'wide', seed: 5, head: 4, shadow: false, glow: 0.1 }); M.cleaver([580, 350], [622, 372], [618, 292], -100, 1, 1.0); });
  const gn = [776, 402], gf = [676, 300], o = { at: [972, 462], scale: 1.12, mirror: true, hide: ['pin', 'poppet', 'hand_f'] }, R2 = U.fit(C, 'hexweaver', { torso: 14, head: -4 }, o, { n: gn, f: gf, feet: { n: [1092, 594], f: [872, 594] } }); H.shade(C, 972, 604, 170);
  A2.strapBand(C, [[424, 372], [540, 380], [660, 392], [gn[0] - 6, gn[1] - 2]], 26, { col: '#7a4a2e' }); K.lit(C, () => R2.draw(), { dx: 7, dy: 4, rim: lit });
  require('../parts_hxu').palm6(C, R2.J('hand_f'), U.ang(R2.J('forearm_f'), R2.J('hand_f')), 1.12, { side: -1 }); A2.strapBand(C, [[gn[0] + 8, gn[1] + 4], [gn[0] + 34, gn[1] - 14], [gn[0] + 44, gn[1] - 44]], 22, { col: '#7a4a2e' }); R2.top(['hand_n']);
  return C.svg();
};
