'use strict';
// Field Dressing (BA, 2026-12-23; the old picture kept). A chalk down at evening, behind a line of planted pavises. The duelist holds his cut sword arm out level; the alchemist bears it up by the wrist from below with one hand
// -> and with the other draws the roll of linen up off the last turn, taut; the blood has come through. Layers: down -> duelist -> alchemist -> the arm again -> linen -> strip, roll -> his far hand.
const K = require('../r2kit'), A = require('../parts_al'), A5 = require('../parts_al5'), AR = require('../parts_alr'), PV = require('../parts_pv'), U = require('../parts_du2'), Z = require('../parts_al6'), B = require('../parts_alb'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_field_dressing', { land: [620, 330] }), lit = '#ffe0a8'; B.downs(C, { mill: [758, 0.78], xs: [30, 168, 540, 690, 1086] });
  const hd = [600, 412], D = U.fit(C, 'duelist', { torso: -4, head: 8, cape: 4 }, { at: [884, 604], scale: 1.44, mirror: true, hide: ['rapier', 'dagger'] }, { n: hd, f: [958, 566], feet: { n: [856, 1004], f: [924, 1004] } });
  K.lit(C, () => D.draw(), { dx: 6, dy: 4, rim: lit, solid: 1 });
  const el = D.J('forearm_n'), wr = D.J('hand_n'), P = (t, o = 0) => { const l = Math.hypot(wr[0] - el[0], wr[1] - el[1]), u = [(wr[0] - el[0]) / l, (wr[1] - el[1]) / l]; return [el[0] + u[0] * l * t - u[1] * o, el[1] + u[1] * l * t + u[0] * o]; };
  PV.log('al_field', `el ${el.map(Math.round)} wr ${wr.map(Math.round)} head ${D.bbox('head').map(Math.round)} sh ${D.J('upperarm_n').map(Math.round)}`);
  const rl = [634, 214], cl = P(1.02, -46), ra = -24, rd = [Math.cos(ra * Z.D2), Math.sin(ra * Z.D2)], RR = 25, e0 = P(0.62, 30), S0 = [rl[0] + 4, rl[1] + 18];
  const R = Z.al(C, { torso: 14, head: 6 }, { at: [334, 634], scale: 1.3, ground: false, lit: { dx: 6, dy: 4, rim: lit } }, { n: { to: cl, hand: 'under' }, f: { to: rl, hand: 'fist', grip: ra + 180, front: true, held: X => { A5.tail(X, [e0, [e0[0] - 2, e0[1] - 50], [S0[0] + 16, S0[1] + 56], S0], 34, { seed: 5, fray: false }); A5.roll(X, [rl[0] - rd[0] * RR * 1.1, rl[1] - rd[1] * RR * 1.1], RR, 1, { a: ra, L: 2.2 }); } } });
  R.put();
  // the arm again, over his supporting hand; then the linen on it
  K.lit(C, () => D.top(['forearm_n', 'hand_n']), { dx: 1, dy: 2, rim: '#6a5a40' });
  AR.bandOn(C, P(0.0), P(0.76), 35, 5, { seed: 5 });
  { const id = 'fd' + C.id_(); C.def(`<clipPath id="${id}"><path d="${Z.PL([P(0.02, -34), P(0.02, 34), P(0.76, 34), P(0.76, -34)])}"/></clipPath>`); const a = Math.atan2(wr[1] - el[1], wr[0] - el[0]) / Z.D2; B.bloodIn(C, P(0.36, 0), 25, `url(#${id})`, { a: a + 60, seed: 6 }); }
  void A; void A5; void f; void smooth; void INK; return C.svg(); };
