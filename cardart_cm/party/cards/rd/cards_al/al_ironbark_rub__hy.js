'use strict';
// Ironbark Rub (B+ pass 2026-12-22, third round). A camp in an oak wood at dusk, close; the fire is far back among the trees. The bulwark has laid a forearm on a tree stump; he rubs dark salve down it with his palm out of the
// stone pot standing by it -> behind his hand it has turned to plates of bark lapping down the whole forearm like armour. Layers: wood, far fire -> bulwark -> stump -> forearm -> bark, salve -> pot -> him -> his hands.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), AR = require('../parts_alr'), M4 = require('../parts_al4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_ironbark_rub', { land: [560, 330] }), lit = '#ffc080', lp = A3.lerp; A3.oakCamp(C, { fire: null, gy: 330 });
  { const p = [494, 350]; PV.halo(C, p, 150, 0.8, '#ff9a40'); C.raw(`<ellipse cx="${p[0]}" cy="${p[1] + 10}" rx="62" ry="9" fill="#ffb050" opacity="0.6" filter="url(#soft)"/>`); for (const [a, b] of [[-15, 9], [15, -9]]) PV.fbar(C, [[p[0] + a, p[1] + 9], [p[0] + b, p[1] + 3]], 5, { pal: { base: '#4a3422', dark: '#120b06', lite: '#8a6440', edge: '#ffb868' }, t: 2, grain: 1, seed: 3 }); A2.fireBody(C, [A2.tongue([p[0] - 5, p[1] + 5], -96, 24, 6, 20, 3), A2.tongue([p[0] + 3, p[1] + 5], -86, 34, 7, -20, 5), A2.tongue([p[0] + 10, p[1] + 5], -76, 18, 5, 20, 7)], { r: [1.2, 3, 5], glow: 0.4 }); }
  const ob = { cls: 'bulwark', at: [806, 486], scale: 1.32, mirror: true, hide: ['mace', 'door', 'upperarm_f', 'forearm_f', 'hand_f'] }, B = A.fig(C, { torso: 4, head: 16 }, ob, { n: [548, 372] }), E = B.J('forearm_n'), H = B.J('hand_n'); PV.log('al_iron', `B dn ${B.dn} sh ${B.J('upperarm_n').map(Math.round)} el ${E.map(Math.round)} h ${H.map(Math.round)} box ${B.bbox('forearm_n').map(Math.round)}`); K.lit(C, () => B.draw(), { dx: -6, dy: 4, rim: lit });
  const q = (t, o) => { const a = lp(E, H, t), u = [(H[1] - E[1]), -(H[0] - E[0])], l = Math.hypot(...u); return [a[0] + u[0] / l * o, a[1] + u[1] / l * o]; };
  const PT = [398, 430], F = q(1.2, -30), R = M4.man(C, { torso: 12, head: 18 }, { at: [164, 526], scale: 1.32, hide: ['flask'], fore: [1, 1.3], lit: { dx: 7, dy: 3, rim: lit } }, { f: { to: [F[0], F[1]], hand: 'open', front: true, elbow: -1, turn: 0 }, n: { to: [PT[0] - 44, PT[1] - 34], hand: 'clasp', span: 1.6 } }); R.put();
  A3.treeStump(C, [560, 408], 132, 220); C.raw(`<ellipse cx="590" cy="406" rx="86" ry="13" fill="#000" opacity="0.5" filter="url(#soft)"/>`); B.top(['upperarm_n', 'forearm_n', 'hand_n']);
  AR.barkTube(C, q(-0.1, 0), q(0.93, 0), [44, 42, 38, 33], { rows: 5, seed: 6, len: [0.36, 0.62], col: '#6e6252' }); B.top(['upperarm_n']);
  A.lathe(C, PT, [[0, 26], [8, 35], [38, 39], [58, 33], [64, 37]], { e: 0.24, col: '#7a7468', dark: '#1c1a16', lite: '#f0d8b0', w: 4.4, top: 'open', inside: '#1e1408', lx: 1 });
  R.put({ arms: true });
  A2.zoom(C, 1.42, [560, 296], [560, 306]);
  return C.svg();
};
