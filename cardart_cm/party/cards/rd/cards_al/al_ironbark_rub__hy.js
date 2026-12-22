'use strict';
// Ironbark Rub (B+ pass 2026-12-22). A camp in an oak wood at dusk, close. The bulwark holds out his arm; with one hand he rubs a dark salve down it out of the stone pot in the other -> behind his palm the salve
// has turned to bark: thin plates that go round the forearm with it, steel showing between them, bare at elbow and wrist. Layers: wood, fire -> bulwark -> bark -> wet smear -> him -> pot -> his fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_ironbark_rub', { land: [560, 330] }), lit = '#ffc080'; A3.oakCamp(C, { fire: [560, 530], kettle: false });
  const lp = A3.lerp, ob = { cls: 'bulwark', at: [834, 486], scale: 1.32, mirror: true, hide: ['mace', 'door', 'upperarm_f', 'forearm_f', 'hand_f'] }, B = A.fig(C, { torso: 4, head: 16 }, ob, { n: [540, 350] }); PV.log('al_iron', `B dn ${B.dn} el ${B.J('forearm_n').map(Math.round)}`);
  // his forearm comes out toward us, so it is drawn nearer and larger than the rest of him
  const ob2 = Object.assign({}, ob, { hide: [...ob.hide, 'forearm_n', 'hand_n'] }), Bh = A.fig(C, B.pose, ob2, {}); K.lit(C, () => Bh.draw(), { dx: -6, dy: 4, rim: lit });
  const E0 = B.J('forearm_n'), LM = PV.limb(C, 'bulwark', 'n', [430, 372], 174, 2.25, { mirror: true }), E1 = LM.J('forearm_n'), sh = [E0[0] - E1[0] + 26, E0[1] - E1[1] + 14], L2 = PV.limb(C, 'bulwark', 'n', [430 + sh[0], 372 + sh[1]], 174, 2.25, { mirror: true }); L2.draw(); const E = L2.J('forearm_n'), H = L2.J('hand_n'); PV.log('al_iron', `E ${E.map(Math.round)} H ${H.map(Math.round)}`);
  const pts = [lp(E, H, -0.1), lp(E, H, 0.3), lp(E, H, 0.7), lp(E, H, 1.1)], W1 = [64, 64, 58, 48];
  { const q = (t, o) => { const a = lp(E, H, t), u = [(H[1] - E[1]), -(H[0] - E[0])], l = Math.hypot(...u); return [a[0] + u[0] / l * o, a[1] + u[1] / l * o]; }; A3.wetMass(C, [smooth([q(0.5, 42), q(0.72, 40), q(0.94, 26), q(0.98, 0), q(0.8, -20), q(0.62, -34), q(0.5, -40)], true, 0.7), A3.drip(q(0.7, -28), 60, 8), A3.drip(q(0.88, -8), 48, 6)], { body: '#5a4020', low: '#2e1e0c', lite: '#ffe0a8', deep: '#120a04', r: 5, clear: 0.8 }); }
  A3.barkPlates(C, pts, W1, [0.16, 0.6], { seed: 11, len: 0.24, rows: 6 });
  const o = { at: [172, 520], scale: 1.32, hide: ['flask'] }, F = lp(E, H, 0.72), P = [318, 440], R = A.fig(C, { torso: 10, head: 14 }, o, { f: [F[0] + 4, F[1] - 70], n: [P[0] - 48, P[1] - 4], flip: 'f' }); PV.log('al_iron', `R dn ${R.dn} df ${R.df} head ${R.bbox('head').map(Math.round)} F ${F.map(Math.round)}`); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: lit });
  A.lathe(C, [P[0], P[1] + 50], [[0, 34], [10, 45], [50, 50], [76, 42], [84, 47]], { e: 0.24, col: '#7a7468', dark: '#1c1a16', lite: '#f0d8b0', w: 5, top: 'open', inside: '#1e1408', lx: 1 });
  { const p = R.fist('f'); require('../parts_x1').body(C, smooth([[p[0] - 34, p[1] + 6], [p[0] - 14, p[1] - 20], [p[0] + 26, p[1] - 22], [p[0] + 46, p[1] + 2], [p[0] + 52, p[1] + 34], [p[0] + 30, p[1] + 28], [p[0] + 14, p[1] + 48], [p[0] - 6, p[1] + 34], [p[0] - 26, p[1] + 44]], true, 0.6), { col: '#a8946c', dark: '#2a1a0c', lite: '#fff0cc', w: 4.5, r: 14, inside: () => C.raw(`<ellipse cx="${f(p[0] + 14)}" cy="${f(p[1] + 40)}" rx="46" ry="20" fill="#2e1e0c" opacity="0.8" filter="url(#soft)"/>`) }); }
  R.top(['forearm_f', 'hand_f']); R.top(['hand_n']);
  return C.svg();
};
