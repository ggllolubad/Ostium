'use strict';
// Slip (helper E, 2026-12-22). The gap between two loaded hay wagons at the end of the day. A foe up on the load has driven its spear straight down at him -> he has turned sideways and it goes by a hand in front of his breast, into the ground -> his blade is already across the forearm that holds it.
// Anchor: the spear's line; the blade on the forearm. Layers: field, left wagon -> foe -> right load -> spear -> forearm, fists -> him -> blade, wound.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T3 = require('../parts_du3'), T = require('../parts_du5'), D9 = require('../parts_du9'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_slip_and_cut', { land: [724, 195] }), L = [430, 260], lit = '#ffeab4'; const H = T.hayGap(C); H.left();
  const tip = [610, 586], hd = [690, 164], u = [(tip[0] - hd[0]), (tip[1] - hd[1])], l = Math.hypot(...u), S = d => [hd[0] + u[0] / l * d, hd[1] + u[1] / l * d], a0 = Math.atan2(u[1], u[0]) / U.D2;
  T.limb5(C, { col: '#0d0908', rim: '#dcc89c' }, [968, 226], [826, 66], S(-118), 0.82, { fade: 60 });
  const M = Y.foe(C, [[1030, 430], [1016, 340], [990, 268], [950, 212], [914, 178]], 0.82, -1, { L, lit, eyes: 'wide', seed: 5, head: 10, rimW: 4, glow: 0.16, shadow: false });
  H.right();
  T.spearTip(C, S(-260), tip, 17, { L: 104, sh: 8 }); M.grip(S(-118), a0);
  T.limb5(C, M, [952, 270], [824, 286], S(0), 0.82); M.grip(S(0), a0); T.clods(C, [609, 580], 0.9);
  U.feetShadow(C, [430, 552], 590, 0.9);
  const g = [620, 264], w = [752, 218], a = Math.atan2(w[1] - g[1], w[0] - g[0]) / U.D2, q = d => [w[0] + Math.cos(a * U.D2) * d, w[1] + Math.sin(a * U.D2) * d], o = { at: [524, 346], scale: 0.84, rot: 2, hide: ['rapier', 'dagger'] };
  T.slashOn(C, q(-24), q(26), 10, [], { bow: 0 });
  const R = T.fig5(C, { torso: -13, head: -8, cape: 40, sash: 34 }, o, { n: g, f: [390, 296], feet: { n: [548, 566], f: [414, 562] } }, { dx: 5, dy: 6, rim: '#ffeab4' }, { far: false });
  // the cape laid again over the glow that his far arm throws on it, then the arm, so that no light lies on either
  { const Rc = U.fit(C, 'duelist', { torso: -13, head: -8, cape: 40, sash: 34 }, o, { n: g, f: [390, 296], feet: { n: [548, 566], f: [414, 562] } }), lo = { dx: 5, dy: 6, rim: '#ffeab4' }; D9.under(C, R, ['torso', 'pelvis', 'head', 'upperarm_n'], () => { K.lit(C, () => Rc.top(['cape']), lo); K.lit(C, () => R.top(['upperarm_f', 'forearm_f']), { dx: 1, dy: 2, rim: '#c8a878' }); }); }
  T.rimmed(C, () => R.top(['forearm_f']), { from: R.J('forearm_f'), R: 74, r: 1.6 }); T.dag(C, [394, 284], 122, 0.95, { L: 170, q: 40 }); T.rimmed(C, () => R.top(['hand_f']), { from: R.J('forearm_f'), R: 60 });
  U.rapier(C, g, a, 190, { k: 1.45 }); T.smear(C, g, a, 190, 1.45, 0.5); R.top(['hand_n']);
  T3.thinRun(C, [q(-6), [745, 246], [742, 270], [745, 292]], 7); T3.thinRun(C, [q(12), [765, 234], [763, 250]], 5); C.raw('<path d="M746,308q6,9 0,16q-6,-7 0,-16Z" fill="#b81812" stroke="#2a0202" stroke-width="2"/>');
  return C.svg();
};
