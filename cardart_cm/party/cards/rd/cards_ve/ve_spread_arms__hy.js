'use strict';
// Cope. In a cathedral porch he stands broad in a stiff embroidered cope and holds its edges out like wings; the Duelist and the Billman shelter inside, a head under each forearm, and two axes glance off the gold.
// Anchor: the gold bell of the cope with the two heads in it. Layers: porch -> foes -> lining -> companions -> him -> cope's two sides, clasp -> his fists on its edges -> axes, sparks.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), G = require('../parts_ve10'), { hy } = K;
module.exports = () => { const C = hy.card('ve_spread_arms', { land: [560, 260] }), lit = '#fff0cc', hw = { k: 1.12 }; G.cathedralPorch(C, {});
  const o = { neck: [566, 206], hold: { l: [340, 350], r: [784, 350] }, l0: [232, 326], l1: [150, 640], r0: [896, 326], r1: [976, 640] };
  const F1 = B.foe(C, [64, 640], 560, 1, { bend: [-20, -6, 0, 6, 14], dy: [0, 0, 0, 2, 4], head: 4, L: [300, 60], lit, eyes: 'open', seed: 5 }), F2 = B.foe(C, [1064, 640], 540, -1, { bend: [20, 6, 0, -6, -14], dy: [0, 0, 0, 2, 4], head: 4, L: [700, 60], lit, eyes: 'open', seed: 8 });
  G.cope(C, o, 'lining');
  const D = BM.duel(C, { torso: 4, head: 0 }, { at: [426, 668], scale: 0.84, mirror: true, hide: ['rapier', 'dagger', 'cape'] }, { n: [386, 640], f: [396, 660], feet: { n: [470, 860], f: [400, 860] } }, { lit, dx: 5 }); C6.inked(C, () => D.put(), hw);
  const bl = BM.bill(C, [800, 760], [770, 560], { k: 0.7 }), P = BM.man(C, { at: [690, 640], scale: 0.84, pose: { torso: 4, head: 0 }, feet: { n: [660, 860], f: [730, 860] }, bill: bl, n: 0.5, f: 0.66, lit, dx: 5, noBill: true }); C6.inked(C, () => P.put(), hw);
  const R = M.monk(C, { torso: 0, head: 0 }, { at: [560, 420], scale: 1.1, lit: { dx: 5, rim: lit } }, { n: { to: o.hold.l, grip: 96, bend: -1, drop: 22 }, f: { to: o.hold.r, grip: -84, view: 'palm', bend: 1, drop: 26 } });
  C6.inked(C, () => R.draw(), hw); G.cope(C, o, 'left'); G.cope(C, o, 'right'); G.cope(C, o, 'morse'); C6.inked(C, () => { R.top('n', ['hand']); R.top('f', ['hand']); }, hw);
  const hit = (p, a) => { PV.halo(C, p, 80, 0.7, '#fff0b8'); for (const [d, l, w] of [[a - 46, 46, 1.8], [a - 20, 78, 2.4], [a + 4, 60, 2], [a + 30, 84, 2.2], [a + 52, 40, 1.8]]) { const t = d * Math.PI / 180, u = [Math.cos(t), Math.sin(t)], q = k => [p[0] + u[0] * k, p[1] + u[1] * k]; G.P(C, G.pl([q(12), [q(l * 0.5)[0] - u[1] * w, q(l * 0.5)[1] + u[0] * w], q(l), [q(l * 0.5)[0] + u[1] * w, q(l * 0.5)[1] - u[0] * w]]), '#fff6d0', G.ST(1.4, '#8a5418')); } };
  V.foeArm(C, F1, F1.sh(-1), [6, 338], [48, 420], { open: 76, curl: 0.4 }, 0.8); V.foeArm(C, F2, F2.sh(-1), [1122, 338], [1084, 424], { open: 104, curl: 0.4, flip: true }, 0.78);
  V.axe(C, F1, F1.sh(1), [96, 330], [156, 236], -24, 90, 96, 1, 46, 17); V.axe(C, F2, F2.sh(1), [1052, 342], [984, 246], 204, 80, 96, -1, 46, 17); hit([312, 280], -52); hit([842, 290], -128);
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
