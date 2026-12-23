'use strict';
// Field Dressing (BA, 2026-12-23; the old picture kept). A chalk down at evening, behind a line of planted pavises. The duelist holds his cut sword arm out level; the alchemist bears it up by the wrist from below with one hand
// -> and with the other draws the roll of linen up off the last turn, taut; the blood has come through. Layers: down -> duelist -> alchemist -> the arm again -> linen -> strip, roll -> his far hand.
const K = require('../r2kit'), A = require('../parts_al'), A5 = require('../parts_al5'), AR = require('../parts_alr'), PV = require('../parts_pv'), U = require('../parts_du2'), Z = require('../parts_al6'), B = require('../parts_alb'), G = require('../parts_sh1'), Y = require('../parts_fxf'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_field_dressing', { land: [620, 330] }), lit = '#ffe0a8'; B.downs(C, { mill: [758, 0.78], xs: [30, 168, 540, 690, 1086] });
  const hd = [600, 412], D = U.fit(C, 'duelist', { torso: -4, head: 8, cape: 4 }, { at: [884, 604], scale: 1.44, mirror: true, hide: ['rapier', 'dagger', 'upperarm_n', 'forearm_n', 'hand_n'] }, { n: hd, f: [958, 566], feet: { n: [856, 1004], f: [924, 1004] } });
  K.lit(C, () => D.draw(), { dx: 6, dy: 4, rim: lit, solid: 1 });
  const el = [760, 384], wr = [640, 408], P = (t, o = 0) => { const l = Math.hypot(wr[0] - el[0], wr[1] - el[1]), u = [(wr[0] - el[0]) / l, (wr[1] - el[1]) / l]; return [el[0] + u[0] * l * t - u[1] * o, el[1] + u[1] * l * t + u[0] * o]; };
  PV.log('al_field', `el ${el.map(Math.round)} wr ${wr.map(Math.round)} head ${D.bbox('head').map(Math.round)} sh ${D.J('upperarm_n').map(Math.round)}`);
  const rl = [590, 200], cl = P(1.02, -46), ra = -24, rd = [Math.cos(ra * Z.D2), Math.sin(ra * Z.D2)], RR = 25, e0 = P(0.66, -22), S0 = [rl[0] + 4, rl[1] + 18];
  // his hurt arm: down from the shoulder, elbow by his ribs, the sleeve cut away at it; the forearm bare, the open hand lying in the alchemist's palm
  const SK = { col: '#c09472', dark: '#4a2818', lite: '#ffe6c4' }, arm = X => { G.limbSkin(X, Y.limb2([P(-0.12), P(0.4), P(0.8), P(1.02)], [36, 33, 26, 22]), { ...SK, hair: 0 }); G.slackHand(X, P(1.0), 171, 0.56, { ...SK, flip: -1, curl: 0.45, w0: 40, shadow: true }); };
  const R = Z.al(C, { torso: 14, head: 6 }, { at: [334, 634], scale: 1.3, ground: false, lit: { dx: 6, dy: 4, rim: lit } }, { n: { to: cl, hand: 'under', held: X => arm(X) }, f: { to: rl, hand: 'fist', grip: ra + 180, front: true, fore: [0.66, 1.12], held: X => { A5.tail(X, [[e0[0] + 3, e0[1] + 8], [e0[0] + (S0[0] - e0[0]) * 0.34 + 3, e0[1] + (S0[1] - e0[1]) * 0.34], [e0[0] + (S0[0] - e0[0]) * 0.68 + 3, e0[1] + (S0[1] - e0[1]) * 0.68], S0], 34, { seed: 5, fray: false }); A5.roll(X, [rl[0] - rd[0] * RR * 1.1, rl[1] - rd[1] * RR * 1.1], RR, 1, { a: ra, L: 2.2 }); } } });
  R.put();
  R.put({ arms: 'f' });
  AR.bandOn(C, P(0.0), P(0.76), 35, 5, { seed: 5 });
  Y.duArm(C, [[968, 306], [936, 340], [880, 366], [812, 386], [752, 387]], [34, 46, 44, 37, 38], { k: 1.44, fade: [0.03, 0.25], seam: 0.15, cuts: [0.36, 0.62], cuff: 0.07, lit, col: '#463a31', folds: [[0.7, 0.98, 0.76, 0.1, 5], [0.76, 0.98, 0.84, 0.3, 4], [0.68, -0.96, 0.74, -0.3, 3.6], [0.8, -0.96, 0.78, -0.2, 3.4]] });
  { const id = 'fd' + C.id_(); C.def(`<clipPath id="${id}"><path d="${Z.PL([P(0.02, -34), P(0.02, 34), P(0.76, 34), P(0.76, -34)])}"/></clipPath>`); const a = Math.atan2(wr[1] - el[1], wr[0] - el[0]) / Z.D2; B.bloodIn(C, P(0.36, 0), 25, `url(#${id})`, { a: a + 60, seed: 6 }); }
  void A; void A5; void f; void smooth; void INK; return C.svg(); };
