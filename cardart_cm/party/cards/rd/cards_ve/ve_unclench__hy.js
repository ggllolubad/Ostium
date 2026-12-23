'use strict';
// Almsgiving. In a church porch a robber has held out his hand; he opens both fists over it, and coins, each alive with a course, rain down on hand, arm and breast and burn there, each its own way. Behind him the Billman stands up straight.
// Anchor: the rain of coins. Layers: porch, door, bench, lights -> Billman -> foe -> hits on it -> coins -> him on the step, hands open.
const K = require('../r2kit'), A = require('../parts_al'), EL = require('../parts_el2'), PV = require('../parts_pv'), BM = require('../parts_bm'), E6 = require('../parts_el6'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), H = require('../parts_ve11'), X = require('../parts_fxb'), { hy } = K;
const N30 = require('../parts_el30'); // VF, 23 Dec: no blunt ice blocks, pointed crystals out of one bank of rime
module.exports = () => N30.frost30(() => { const C = hy.card('ve_unclench', { land: [660, 300] }), lit = '#fff4d0'; H.almsPorch(C, {});
  // the step before the church door
  { H.P(C, H.pl([[-10, 566], [482, 566], [534, 444], [-10, 444]]), '#a8967a', H.ST(4.4)); for (const [a, b] of [[[60, 566], [226, 444]], [[250, 566], [350, 444]]]) H.L(C, [a, b], 3, '#3c3226', 0.8); H.L(C, [[-10, 500], [510, 500]], 3, '#3c3226', 0.8); H.P(C, H.pl([[-10, 566], [482, 566], [482, 594], [-10, 594]]), '#7c6c54', H.ST(5)); H.L(C, [[-10, 570], [480, 570]], 3.4, '#fff0cc', 0.7); H.P(C, H.pl([[482, 566], [534, 444], [534, 456], [482, 594]]), '#5c4e3c', H.ST(5)); for (const x of [120, 290]) H.L(C, [[x, 568], [x - 3, 592]], 3, '#2c2218', 0.8); V.shade(C, 260, 598, 270, 8, 0.5); }
  const b = BM.bill(C, [84, 560], [84, 40], { side: -1, k: 0.79, hk: 1.3, shine: true, lift: 0.8 }), P = BM.man(C, { at: [128, 326], scale: 0.77, pose: { torso: -2, head: -2 }, feet: { n: [100, 544], f: [166, 540] }, bill: b, n: 0.63, f: null, free: { f: [196, 330] }, lit, dx: -5, noBill: true });
  V.shade(C, 130, 562, 90, 10, 0.6); H.crisp(C, () => { b.put(); P.put(); P.over(['fist_n']); }, { k: 1.12 });
  const F = B.foe(C, [850, 598], 452, -1, { bend: [14, 6, 4, -14, -34], dy: [0, 0, 0, 4, 8], head: -10, L: [600, 160], lit, eyes: 'wide', seed: 5, far: null });
  V.shade(C, 850, 598, 120, 12, 0.6); F.sword(F.sh(-1), [946, 356], [986, 286], -62, 168, 12);
  const hand = [664, 378];
  const R = M.monk(C, { torso: 12, head: 8 }, { at: [352, 314], scale: 0.8, lit: { dx: -4, rim: lit }, legs: { n: { a: [292, 538] }, f: { a: [414, 536] } } }, { n: { to: [522, 238], open: true, view: 'back', point: 30, bend: 1, drop: 40, curls: [0.1, 0.12, 0.16, 0.22], spread: 0.2 }, f: { to: [592, 172], open: true, view: 'back', point: 24, bend: 1, drop: 36, curls: [0.1, 0.12, 0.16, 0.22], spread: 0.2 } });
  V.shade(C, 352, 558, 130, 12, 0.6);
  B.noWash(C, () => { for (const [c, p, R0] of [['frost', [848, 488], 42], ['fire', [862, 384], 44]]) E6.hit6(C, c, p, R0, { dir: [0.2, -1], avoid: F.eyesAt }); });
  V.foeArm(C, F, F.sh(1), [752, 414], hand, { open: 184, curl: 0.12 }, 0.96); // whole from shoulder to fingers, over the hits
  const cs = ['fire', 'water', 'frost', 'lightning', 'toxin', 'void'];
  const fall = [[566, 244], [552, 272], [586, 258], [572, 290], [602, 276], [590, 312], [620, 298], [606, 334], [636, 322], [614, 232], [636, 252], [656, 276], [662, 306], [650, 344], [624, 352], [686, 292], [682, 330], [716, 306], [752, 312] , [770, 296]];
  fall.forEach(([x, y], i) => { const u = [x - 560, y - 190], l = Math.hypot(...u); const g = EL.CC[cs[i % 6]], v = i % 6 === 5; H.P(C, A.ribD([[x - u[0] / l * 56, y - u[1] / l * 56 - 8], [x - u[0] / l * 22, y - u[1] / l * 22 - 1], [x, y]], [0.5, 6, 11], 16, 0.3, i), v ? '#8a4ad0' : g[0], 'opacity="0.9"'); H.P(C, A.ribD([[x - u[0] / l * 28, y - u[1] / l * 28 - 2], [x - u[0] / l * 12, y - u[1] / l * 12], [x, y]], [0.3, 1.6, 3.4], 12, 0.3, i), g[1], 'opacity="0.9"'); });
  fall.forEach(([x, y], i) => H.courseCoin(C, [x, y], 13.5 + (i * 7) % 4, (i * 47) % 150 - 70, 0.42 + ((i * 5) % 6) * 0.1, cs[i % 6]));
  // two lie in its palm already
  H.courseCoin(C, [626, 372], 13, -8, 0.42, 'fire'); H.courseCoin(C, [644, 366], 13, 6, 0.42, 'void');
  H.crisp(C, () => R.draw(), { k: 1.12 });
  return C.svg(); });
