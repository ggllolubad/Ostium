'use strict';
// Censer (repair 2026-12-23). A nave's aisle: from above his head he swings a big pierced brass censer on its chains -> it stops at the end of its chains, well short of the foe, its lid ridden up the chains -> what burned in it flies on: a fan of live coals and fire that strikes the foe's breast and shoulder and drives it back off its line, its sword beaten down.
// Anchor: the censer at the end of its swing. Layers: aisle -> foe, sword -> smoke along the arc -> him -> chains, censer -> coals, fire on the breast -> fist.
const K = require('../r2kit'), PV = require('../parts_pv'), M2 = require('../parts_vs2'), U = require('../parts_du2'), EL = require('../parts_el2'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), H = require('../parts_ve11'), G = require('../parts_ve10'), Z = require('../parts_ve12'), { hy } = K, { lerp } = M;
module.exports = () => { const C = hy.card('ve_censer', { land: [420, 300] }), lit = '#ffc070', hand = [668, 158], c = [506, 316], hit = [282, 332];
  M2.aisle(C); const lt = { dx: 5, rim: '#ffdca8' };
  V.shade(C, 196, 604, 150, 13, 0.6);
  const F = B.foe(C, [196, 690], 588, 1, { bend: [40, 26, -2, -14, -16], head: -4, L: [480, 300], lit, eyes: 'wide', seed: 6, far: null });
  V.foeArm(C, F, F.sh(-1), [82, 330], [62, 222], { open: -96, flip: true }, 0.84);
  C6.foeSword(C, Z.armed(C, F, 0.84), F.sh(1), [312, 440], [396, 478], 8, 186, 12);
  C6.softSmoke(C, C6.lobesAlong([[640, -30], [560, 10], [500, 70], [470, 150], [474, 240]], [16, 30, 34, 26, 12], 22, { seed: 5, j: 0.6 }), { cols: ['#5c5460', '#b8aca0', '#fff4e0'], op: 0.8, tear: 50, seed: 6 });
  const R = M.monk(C, { torso: 14, head: 4 }, { at: [840, 366], scale: 0.94, mirror: true, lit: lt, legs: { n: { a: [946, 566] }, f: { a: [748, 566] } } }, { n: { to: hand, grip: 139, bend: 1, len: 1.12, drop: 46 }, f: { to: [972, 306], open: true, view: 'back', point: 34, bend: -1, spread: 0.2, drop: 40 } });
  R.shadow(946, 596, 90); R.shadow(750, 596, 90); const T = { k: 1.12, tint: [1.05, 1, 0.94], w: 3.4 }; H.crisp(C, () => R.draw(), T); const O = Z.openCenser(C, [hand[0] - 6, hand[1] + 6], c, 58, { lift: 0.84 }); H.crisp(C, () => R.top('n', ['hand']), T); R.veins('n', 'fire', 0.8);
  { const g = lerp(O.gap[0], O.gap[1], 0.12); G.fireLick(C, [g, lerp(g, hit, 0.3), lerp(g, hit, 0.6), [hit[0] + 30, hit[1] - 10]], 17, { seed: 5 }); Z.coalFan(C, g, hit, 16, 96, { seed: 7, n: 66 }); }
  B.noWash(C, () => EL.hit(C, 'fire', hit, 78, { dir: [-1, -0.1], avoid: F.eyesAt, seed: 5 }));
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
