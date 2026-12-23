'use strict';
// Thurible. In the crossing of a great church he hangs on the pull rope with his feet off the floor; at its other end a man-high censer flies up the nave, and its smoke comes down behind it like a breaking wave over four foes.
// Anchor: the censer. Layers: nave -> ropes -> smoke behind -> foes -> smoke over them -> censer -> rope, him.
const K = require('../r2kit'), PV = require('../parts_pv'), S = require('../surf'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), { hy, f, INK } = K;
module.exports = () => { const C = hy.card('ve_heavy_air', { land: [420, 330] }); C6.crossingNave(C, {}); const lit = '#ffd8a0';
  const cen = [236, 158], a = 50, LA = C6.lobesAlong;
  // the back of the wave
  C6.smokeMass(C, [...LA([[330, 190], [430, 180], [520, 178]], [12, 22, 34], 12, { seed: 3 }), ...LA([[800, 600], [806, 470], [772, 340], [700, 250], [600, 200], [510, 190]], [54, 60, 58, 50, 44, 36], 34, { seed: 5 }), ...LA([[700, 580], [712, 450], [690, 350], [620, 280]], [60, 60, 54, 44], 16, { seed: 6 })], { box: [440, 120, 860, 600], seed: 5 });
  const foe = (x, y, H, s, seed, b, o = {}) => V.foe(C, [x, y], H, s, { bend: b, L: [600, 60], lit, eyes: 'wide', seed, head: -8, far: null, ...o });
  const F1 = foe(606, 600, 320, 1, 9, [0, 8, 4, -10, -20]);
  const F2 = foe(412, 604, 330, 1, 7, [6, 0, -6, -16, -26]); F2.arm(F2.sh(1), [470, 424], [492, 352], 'open');
  const F3 = foe(244, 604, 326, 1, 4, [0, 0, -4, -10, -16]); C6.foeSword(C, F3, F3.sh(-1), [170, 424], [158, 348], -98, 118, 10); F3.arm(F3.sh(1), [292, 436], [296, 512], 'open');
  const F4 = foe(70, 602, 322, 1, 6, [0, 0, 0, -6, -10]); F4.arm(F4.sh(1), [116, 432], [122, 506], 'open');
  // the wave's lip coming over them and its foot round their hems
  C6.smokeMass(C, [...LA([[640, 262], [560, 224], [500, 232], [456, 262], [440, 296]], [44, 38, 32, 24, 12], 22, { seed: 8 }), ...LA([[660, 330], [640, 420], [650, 520], [610, 590]], [34, 40, 44, 40], 13, { seed: 9 })], { box: [380, 180, 760, 600], seed: 9 });
  C6.smokeMass(C, LA([[640, 604], [540, 606], [440, 610], [330, 612], [220, 614]], [40, 32, 28, 22, 12], 22, { seed: 12, j: 0.4 }), { box: [200, 560, 700, 640], seed: 12 });
  // ropes: the censer's to the vault, his from it
  const g = C6.greatCenser(C, cen, 74, a), top = [640, -70]; S.rope(C, [g.ring, M.lerp(g.ring, top, 0.5), top], 13);
  const x = 946, R = M.monk(C, { torso: -2, head: -2 }, { at: [930, 312], scale: 0.8, mirror: true, rot: 6, lit: { dx: 7, rim: '#c4a478' }, legs: { n: { a: [972, 496] }, f: { a: [936, 512] } } }, { n: { to: [870, 224], grip: -88, bend: 1, drop: 40 }, f: { to: [866, 116], grip: -88, bend: 1, drop: 40 } });
  V.shade(C, 940, 602, 110, 12, 0.6); V.bright(C, 1.12, () => R.draw()); S.rope(C, [[866, -20], [870, 140], [872, 300], [862, 430], [878, 560], [850, 606]], 13); V.bright(C, 1.12, () => { R.top('f', ['hand']); R.top('n', ['hand']); }); void x;
  return C.svg(); };
