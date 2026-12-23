'use strict';
// Gilding. Behind a gilder's bench under a north window he blows a leaf of gold off the leather cushion on his palm; leaf after leaf flies over and lies down on a foe's hood and breast like a skin, and through it his courses burn in several colours.
// Anchor: the gilded foe and the leaves between. Layers: room, window, frames -> foe, gold, holes, its arms -> bench -> him, cushion, leaves.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), { hy, f, INK, smooth } = K;
module.exports = () => { const C = hy.card('ve_gilded_page', { land: [800, 260] }); C6.gilderShop(C, {}); const lit = '#e8eef0';
  C6.carvedFrame(C, [96, 150], 170, 220, 34, 1, 0, 4); C6.carvedFrame(C, [286, 104], 116, 146, 26, 0.45, 0, 6); 
  const F = V.foe(C, [856, 806], 680, -1, { bend: [0, 0, 0, 0, 0], L: [560, 160], lit, eyes: 'wide', seed: 5, head: 4, far: { el: [738, 452], wr: [700, 352], hand: 'open', drop: 30 } });
  const hood = [[-46, 28], [-66, -18], [-74, -66], [-74, -112], [-66, -152], [-46, -178], [-22, -170], [10, -152], [42, -130], [62, -98], [69, -54], [60, -8], [38, 26], [0, 38]].map(p => F.H(...p)), hd = smooth(hood, true, 0.85), bd = smooth(F.outline, true, 0.7);
  C6.foeSword(C, F, F.sh(-1), [1000, 470], [1046, 372], -84, 206, 13);
  // gold on the breast, then on the hood; the face stays a dark hollow
  { const g = [F.at(27, 1.3), F.at(24, 1.3), F.at(20, 1.3), F.at(14, 1.3), F.at(13, 0.9), F.at(14.5, 0.6), F.at(12, 0.3), F.at(14, 0), F.at(15, -0.25), F.at(17, -0.3), F.at(19.5, -0.6), F.at(24, -0.55), F.at(28, -0.7)], gd = smooth(g, true, 0.6); C6.goldSkin(C, bd, gd, [740, 320, 960, 660], { seed: 5, z: 66 }); }
  { const q = [[-20, -190], [20, -170], [60, -140], [90, -60], [80, 20], [30, 50], [-10, 50], [-14, 10], [-34, -20], [-26, -60], [-44, -100], [-34, -140]].map(p => F.H(...p)); C6.goldSkin(C, hd, smooth(q, true, 0.6), [730, 110, 960, 350], { seed: 8, z: 60, a: -14 }); const hol = [[22, -128], [50, -112], [64, -70], [60, -24], [38, 0], [12, -6], [0, -40], [2, -88]].map(p => F.H(...p)); V.P(C, smooth(hol, true, 0.85), '#040202', C6.ST(5)); F.eyesAt.forEach(p => { PV.halo(C, p, 24, 0.5, '#ffe8a0'); C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="7.4" fill="#ffe8b0"/>`); }); }
  for (const [o, i, R, c] of [[0.5, 22.6, 27, 'fire'], [-0.14, 19.6, 25, 'frost'], [0.56, 17, 27, 'lightning']]) C6.goldMark(C, F.at(i, o), R, c); C6.goldMark(C, F.H(-12, -118), 20, 'toxin');
  W.plankBench(C, 536, 600, { L: [560, 200] }); C6.gluePot(C, [566, 566], 1.1); C6.burnisher(C, [640, 578], [760, 570]);
  // him at the bench, the cushion on his palms just under his lips
  const at = [204, 492], sc = 1.08, pose = { torso: 6, head: 4 }, R = M.monk(C, pose, { at, scale: sc, lit: { dx: -4, rim: '#d0d4cc' } }, { n: { to: [404, 362], flat: true, cup: 0.1, point: -4, bend: 1 }, f: { to: [478, 350], flat: true, cup: 0.15, point: -6, bend: 1 } }), m = R.mouth();
  PV.halo(C, [230, 260], 280, 0.3, '#f0f4ec'); C6.inked(C, () => R.draw(), { k: 1.12 });
  const cu = [426, m[1] + 44]; C6.gildCushion(C, cu, 200, -4);
  // his breath over it, and the leaves it carries
  for (const [y, l, o] of [[-6, 60, 0.8], [2, 90, 0.9], [10, 70, 0.7]]) C6.L(C, [[m[0] + 12, m[1] + y * 0.4], [m[0] + 12 + l * 0.5, m[1] + y], [m[0] + 12 + l, m[1] + y * 1.5 - 3]], 3.4, '#f4f8f4', o);
  C6.goldLeaf(C, [560, 262], 40, -20, { seed: 3 }); C6.goldLeaf(C, [646, 208], 46, 24, { seed: 5, bend: 0.24, sq: 0.62 }); C6.goldLeaf(C, [730, 250], 46, -10, { seed: 8, bend: 0.2, sq: 0.9 });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
