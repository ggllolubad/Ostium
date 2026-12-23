'use strict';
// Crow Skull (pact_of_bones; HX2 2026-12-22, was hx-b2 with a cut palm). High in a rookery at nightfall, close. The fight tore her shoulder open -> the blood runs down her bare arm, over the back of the hand and off the fingertips -> on to the brow of a crow's skull as big as her own head, down into its eye pit and along the beak; her other hand steadies the bone. It drinks a great deal: she is grey and hollow with it. A rook on the bough looks round.
// She makes no wound; none on forearm, wrist or palm. Anchor: fingertips over the brow. Layers: sky, tree -> far arm -> her -> skull -> far fingers -> bare near arm, hand -> wound, blood.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), E6 = require('../parts_el6'), H = require('../parts_hx3'), J = require('../parts_hx4'), L6 = require('../parts_hx6'), Z = require('../parts_hxt'), N = require('../parts_hxu'), { hy, f, smooth } = K;
module.exports = () => {
  const C = hy.card('pact_of_bones', { land: [640, 380] }), lit = '#ffc4b0', sk = J.SK || '#b8967a'; N.rookTree2(C);
  const s = 1.7, o = { at: [190, 540], scale: s, hide: ['pin', 'poppet', 'upperarm_n', 'forearm_n', 'hand_n', 'upperarm_f', 'forearm_f', 'hand_f'] }, R = U.fit(C, 'hexweaver', { drained: true, torso: 4, head: 8 }, o, {});
  const sh = R.J('upperarm_n'), c = [622, 484], Rk = 104, wr = [536, 334], el = [sh[0] + 158, sh[1] + 86], arm = Z.bareArm(C, R, s, sh, el, wr, { sleeve: 0, seed: 7, end: 9 }), q = arm.at; if (process.env.HXDBG) require('fs').appendFileSync('/tmp/du.log', 'HY pact ' + [sh, el, wr].join(' ') + '\n');
  const fw = [502, 538]; require('../parts_hxz').farUnder(C, R, { dx: 6, dy: 4, rim: lit }, () => require('../parts_hxz').bentArm(C, [sh[0] + 112, sh[1] + 40], [sh[0] + 196, sh[1] + 170], fw, 1.5, { cuff: 0.34, cords: true }));
  const Q = H.crowSkull(C, c, Rk, 8);
  C.raw(`<path d="${smooth([[-0.3, -0.94], [0.0, -1.03], [0.42, -0.99], [0.68, -0.8], [0.5, -0.72], [0.34, -0.8], [0.12, -0.82], [-0.12, -0.83]].map(p => Q(...p)), true, 0.9)}" fill="#a01c12" stroke="#2c0403" stroke-width="3.5"/>`); C.raw(`<path d="${smooth([[-0.1, -0.93], [0.2, -0.95], [0.5, -0.85]].map(p => Q(...p)), false)}" stroke="#ff9a80" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.8"/>`);
  for (const [z, w, k] of [[[[0.26, -0.86], [0.3, -0.6], [0.26, -0.34], [0.31, -0.1]], 5.4, 1], [[[-0.02, -0.9], [-0.2, -0.56], [-0.27, -0.16]], 4, 2], [[[0.6, -0.78], [0.96, -0.5], [1.3, -0.34], [1.44, -0.08]], 4.4, 3]]) N.unevenRun(C, z.map(p => Q(...p)), [[0, w * 1.5], [0.25, w * 0.7], [0.6, w * 1.1], [0.85, w * 0.6], [1, w * 1.3]], k); H.bloodDrop(C, Q(0.32, 0.1), 4);
  J.plain(C, () => E6.hand6(C, fw, -12, 0.62, { fade: true, sk, light: 0, side: -1, fg: { thumb: { d: -40, b: [-18], w: 32 }, index: { d: -2, b: [14, 18] }, middle: { d: 8, b: [14, 18] }, ring: { d: 17, b: [12, 18] }, little: { d: 26, b: [12, 16] } } }).draw());
  J.litClean(C, { draw() { arm.put(); } }, { dx: 3, dy: 3, rim: lit });
  require('../parts_hxz').underShawl(C, R, [[234, 250], [256, 274], [262, 306], [250, 340], [218, 366]], arm, s, { dx: 6, dy: 4, rim: lit });
  N.armMend(C, q, { col: '#b09e8c' });
  let h; J.plain(C, () => { h = E6.hand6(C, wr, 12, 0.6, { fade: true, sk: '#b09e8c', light: 0, side: 1, fg: { thumb: { d: -28, b: [20] }, index: { d: 0, b: [22, 24] }, middle: { d: 8, b: [24, 26] }, ring: { d: 16, b: [26, 26] }, little: { d: 26, b: [26, 24] } } }); h.draw(); });
  const w0 = q(0.64, -0.1); require('../parts_hxz').gash(C, w0, 30, 14, 34, [], { seed: 4, drops: 0 });
  N.unevenRun(C, [q(0.7, 0.2), q(0.78, 0.5), q(0.88, 0.5), q(0.95, 0.78), q(1.02, 0.86), q(1.12, 0.66)], [[0, 6], [0.3, 3.4], [0.7, 5.6], [1, 2.6]], 3);
  N.unevenRun(C, [q(0.74, -0.2), q(0.84, -0.12), q(0.94, -0.3), q(1.02, 0.0), q(1.08, 0.14), q(1.18, 0.42)], [[0, 4], [0.5, 2.6], [0.8, 4], [1, 2]], 5);
  N.unevenRun(C, [q(1.08, 0.5), q(1.22, 0.66), q(1.42, 0.3), q(1.62, 0.52), q(1.84, 0.1), h.P(-2, 0), h.P(26, 8)], [[0, 2.4], [0.25, 5.4], [0.45, 2.6], [0.7, 4.8], [1, 3]], 7);
  N.unevenRun(C, [h.P(18, 6), h.P(50, -4), h.P(86, -8), h.P(116, -10), h.P(148, 2), h.P(172, 22), h.tips[2]], [[0, 3], [0.4, 4.8], [1, 3]], 8);
  N.unevenRun(C, [h.P(26, 8), h.P(62, 16), h.P(98, 16), h.P(130, 24), h.P(152, 44), h.tips[3]], [[0, 2.4], [0.5, 3.6], [1, 2.6]], 9);
  { const b1 = q(0.99, 0.96); Z.trickle(C, [[b1[0], b1[1] - 3], [b1[0] + 1, b1[1] + 9], [b1[0] - 1, b1[1] + 22]], 6, 50, { bead: true }); H.bloodDrop(C, [b1[0], b1[1] + 50], 4); }
  for (const i of [2, 3]) { const t = h.tips[i]; Z.trickle(C, [[t[0], t[1] - 4], [t[0] + 1, t[1] + 6], [t[0], t[1] + 14]], 6, 20 + i, { bead: true }); }
  return C.svg();
};
