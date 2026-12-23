'use strict';
// Common Table. Duelist, Billman and Alchemist eat at a long board in an orchard at evening; out of each one's place a stain of what ailed them runs down the cloth to the great bowl between his hands at the table's end.
// Anchor: the bowl. Layers: orchard -> the three -> cloth, plates, stains -> bowl -> him at the right, hands on it.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), W = require('../parts_bw'), BM = require('../parts_bm'), U = require('../parts_du2'), A3 = require('../parts_al3'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), { hy, f, INK } = K, { lerp } = M;
module.exports = () => { const C = hy.card('ve_common_table', { land: [820, 400] }); B.orchardEve(C, {}); const lit = '#ffe0a0', y0 = 390, y1 = 484, hide = ['flask', 'still', 'hose', 'pipe'];
  const D = BM.duel(C, { torso: 2, head: 4, cape: 2 }, { at: [170, 452], scale: 0.88 }, { n: [292, 292], f: [270, 384] }, { lit });
  const P = BM.man(C, { at: [388, 456], scale: 0.86, pose: { torso: 3, head: 0 }, n: [500, 318], f: [492, 384], noBill: true, lit, dx: 5 });
  const al = U.fit(C, 'alchemist', { torso: 6, head: 8 }, { at: [690, 456], scale: 0.88, mirror: true, hide }, { n: [588, 336], f: [600, 384] });
  D.put(); P.put(); const lt = fn => BM.litUp(C, fn, { dx: 5, dy: 4, rim: lit }); lt(() => al.draw());
  // what each holds: a cup, a piece of bread, a spoon
  V.beaker(C, [298, 276], 10, 0.62, {}); lt(() => D.top(['hand_n']));
  P.over(['fist_n']);
  B.clothTable(C, 50, 1070, y0, y1, 34, 150);
  const bw = [838, 420];
  const run = (p, c, s) => B.stainRun(C, p, [13, 9, 11, 8, 10, 7, 9, 8], c, s);
  run([[206, 432], [320, 452], [450, 446], [600, 462], [730, 454], [790, 440], [812, 424]], ['#7a3010', '#2c0e04', '#ffa040'], 3); run([[430, 424], [520, 434], [640, 428], [730, 436], [790, 430]], ['#2c5020', '#0c1a08', '#b4ec58'], 5); run([[640, 410], [690, 414], [740, 410], [790, 416]], ['#1c4470', '#081828', '#b8ecff'], 7);
  B.dish(C, [206, 422], 46, { fill: ([x, y]) => A3.loaf(C, [x, y + 4], 26) }); B.dish(C, [420, 416], 46, {}); B.dish(C, [620, 404], 42, {});
  const R = M.monk(C, { torso: 10, head: 10 }, { at: [968, 470], scale: 1.0, mirror: true, legs: null, lit: { dx: 7, rim: '#ffe8b0' } }, { n: { to: [920, 420], open: true, view: 'back', point: 160, bend: 1, drop: 40, curl: 0.3 }, f: { to: [790, 414], open: true, view: 'palm', point: 170, bend: 1 } });
  V.bright(C, 1.12, () => R.draw());
  return C.svg(); };
