'use strict';
// Double Charge (repair 2026-12-21). Straight down onto a scarred bench by candlelight: his bow lies on it, wound, the string hard back
// on the nut -> one bolt is in the groove already -> and his fist is laying a second in beside it, tight against the first; the steel is
// bent further than it should be and a strand of the string has let go.
// 3D: seen from above, so the prod shows its whole curve; the butt is toward him at the lower right, both his arms come in from there.
// Layers: bench, candle, tallow -> bow3 (cant 84) -> far fist round the fore-end -> near limb -> bolts -> near fist on the second.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_double_charge', { land: [330, 300] }), a = 188 * Math.PI / 180, S2 = 1.9;
  A.bench(C, { L: [250, 120], seed: 4 });
  A.candle(C, [204, 132], 1.2);
  const B = { butt: [962, 386], dir: [Math.cos(a), Math.sin(a)] }, b3 = { s: S2, state: 'empty', cant: 80, span: 1.12, drop: 0 }, X = A.bow3(C, B, b3);
  C.raw(`<g opacity="0.55" filter="url(#soft)" transform="translate(14,26)"><path d="M${X.P(0, 0, 0).map(f)}L${X.P(4, 0, 0).map(f)}" stroke="#000" stroke-width="66"/><path d="M${X.tipF.map(f)}Q${X.P(4.1, 0, 0).map(f)} ${X.tipN.map(f)}" stroke="#000" stroke-width="26" fill="none"/></g>`);
  X.back(); X.front();
  // the two bolts, side by side in the one groove, nocks on the string
  const bl = (l, dx, head, vane, w) => { const q0 = X.P(2.2 + 0.14 + dx, 22, l), q1 = X.P(4.12 + dx, 22, l); A.bolt(C, q1, [q1[0] - q0[0], q1[1] - q0[1]], Math.hypot(q1[0] - q0[0], q1[1] - q0[1]), { w, head, vane }); return t => [q0[0] + (q1[0] - q0[0]) * t, q0[1] + (q1[1] - q0[1]) * t]; };
  C.raw('<g filter="url(#fig)">'); bl(-8.5, 0, 'heavy', ['#f4ead0', '#d8c8a0'], 15); const b2 = bl(9.5, 0.06, 'heavy', ['#b04a30', '#8a3422'], 15); C.raw('</g>');
  // his fists: rig limbs only
  const gN = b2(0.44), gF = X.P(1.05, 10, 0), straight = (sd, want) => { let best = null; for (let q = -170; q <= 170; q += 5) { const L = A.limb(C, 'pursuivant', sd, [500, 300], 0, 1, { pose: { ['forearm_' + sd]: q } }), a1 = A.ang(L.J('upperarm_' + sd), L.J('forearm_' + sd)), d = Math.abs(A.wrapD(a1 - want)); if (!best || d < best.d) best = { d, q }; } return { ['forearm_' + sd]: best.q }; };
  const S3 = 1.62, pn = straight('n', 14), pf = straight('f', -12), n = A.limb(C, 'pursuivant', 'n', [gN[0] + 4, gN[1] + 14], -112, S3, { pose: pn, up: true }), ff = A.limb(C, 'pursuivant', 'f', gF, 190, S3, { pose: pf, up: true });
  const SP = [[340, 440], [452, 486], [470, 506], [474, 530], [470, 640], [340, 640]];   // the sleeve's stray point (cheat sheet: THE SPIKE)
  for (const [L, sd] of [[ff, 'f'], [n, 'n']]) { A.figDraw(C, L.R, sd === 'n' ? pn : pf, { only: ['upperarm_' + sd, 'forearm_' + sd, 'hand_' + sd], bow: 'loosed', cut: sd === 'n' ? { 21: SP, 22: SP } : undefined }); A.log('pv_double_charge', `${sd} hand ${L.J('hand_' + sd).map(Math.round)} elbow ${L.J('forearm_' + sd).map(Math.round)} sh ${L.J('upperarm_' + sd).map(Math.round)}`); }
  A.log('pv_double_charge', `nut ${X.nutP.map(Math.round)} tips ${X.tipN.map(Math.round)} ${X.tipF.map(Math.round)} nose ${X.nose.map(Math.round)}`);
  return C.svg();
};
