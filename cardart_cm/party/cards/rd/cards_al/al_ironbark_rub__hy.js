'use strict';
// Ironbark Rub (B+ pass 2026-12-22). A camp in an oak wood at dusk, close. The bulwark holds out his arm; with one hand he rubs a dark salve down it out of the stone pot in the other -> behind his palm the salve
// has already turned to bark: thick ridged plates, one solid arm from the shoulder to a clear edge -> ahead of it the steel is only wet. Layers: wood, fire -> bulwark -> bark -> wet smear -> him -> pot -> his fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_ironbark_rub', { land: [560, 330] }), lit = '#ffc080'; A3.oakCamp(C, { fire: [520, 520], kettle: false });
  const FB = [520, 352], ob = { cls: 'bulwark', at: [826, 492], scale: 1.32, mirror: true, hide: ['mace', 'door', 'upperarm_f', 'forearm_f', 'hand_f'] }, B = A.fig(C, { torso: 4, head: 14 }, ob, { n: FB }), S = B.J('upperarm_n'), E = B.J('forearm_n'), H = B.J('hand_n'); PV.log('al_iron', `B dn ${B.dn} head ${B.bbox('head').map(Math.round)} sh ${S.map(Math.round)} el ${E.map(Math.round)} h ${H.map(Math.round)}`);
  K.lit(C, () => B.draw(), { dx: -6, dy: 4, rim: lit });
  const lp = A3.lerp, pts = [lp(S, E, -0.06), lp(S, E, 0.4), lp(S, E, 0.8), lp(E, H, 0.12), lp(E, H, 0.5), lp(E, H, 1.0)], W1 = [66, 60, 52, 48, 42, 36];
  B.top(['forearm_n', 'hand_n']);
  // the salve, wet on the steel ahead of the bark
  { const X = A3.barkArm(new (require('../kit').Card)('x', { back: false }), pts, W1, { to: 0.8 }), q = o => [54, 60, 68, 76, 83].map((i, k) => X.at(i, o * (k > 3 ? 0.7 : 1) + (k % 2 ? 0.1 : -0.06))); A3.wetMass(C, [smooth([...q(-0.86), X.at(88, -0.1), ...q(0.5).reverse()], true, 0.7), A3.drip(X.at(66, 0.6), 62, 8), A3.drip(X.at(78, 0.4), 40, 6)], { body: '#5a4020', low: '#2e1e0c', lite: '#ffe0a8', deep: '#120a04', r: 6 }); }
  const bk = A3.barkArm(C, pts, W1, { to: 0.6, seed: 4, cell: 40 });
  const o = { at: [176, 520], scale: 1.32, hide: ['flask'] }, F = bk.at(bk.m + 5, 0.8), P = [392, 398], R = A.fig(C, { torso: 8, head: 14 }, o, { f: [F[0] - 2, F[1] - 22], n: [P[0] - 48, P[1] - 4] }); PV.log('al_iron', `R dn ${R.dn} df ${R.df} head ${R.bbox('head').map(Math.round)} F ${F.map(Math.round)}`); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: lit });
  A.lathe(C, [P[0], P[1] + 50], [[0, 34], [10, 45], [50, 50], [76, 42], [84, 47]], { e: 0.24, col: '#7a7468', dark: '#1c1a16', lite: '#f0d8b0', w: 5, top: 'open', inside: '#1e1408', lx: 1 });
  { const p = R.fist('f'); require('../parts_x1').body(C, smooth([[p[0] - 34, p[1] + 6], [p[0] - 14, p[1] - 20], [p[0] + 26, p[1] - 22], [p[0] + 46, p[1] + 2], [p[0] + 52, p[1] + 34], [p[0] + 30, p[1] + 28], [p[0] + 14, p[1] + 48], [p[0] - 6, p[1] + 34], [p[0] - 26, p[1] + 44]], true, 0.6), { col: '#a8946c', dark: '#2a1a0c', lite: '#fff0cc', w: 4.5, r: 14, inside: () => C.raw(`<ellipse cx="${f(p[0] + 14)}" cy="${f(p[1] + 40)}" rx="46" ry="20" fill="#2e1e0c" opacity="0.8" filter="url(#soft)"/>`) }); }
  R.top(['forearm_f', 'hand_f']); R.top(['hand_n']);
  return C.svg();
};
