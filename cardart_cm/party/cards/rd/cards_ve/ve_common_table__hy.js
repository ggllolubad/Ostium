'use strict';
// Common Table. Duelist, Billman and Alchemist eat at a long board in an orchard at evening; out of each one's place a stain of what ailed them runs down the cloth to the great bowl between his hands at the table's end.
// Anchor: the bowl. Layers: orchard -> the three -> cloth, plates, stains -> bowl -> him at the right, hands on it.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), W = require('../parts_bw'), BM = require('../parts_bm'), U = require('../parts_du2'), A3 = require('../parts_al3'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), { hy, f, INK } = K, { lerp } = M;
module.exports = () => { const C = hy.card('ve_common_table', { land: [820, 400] }); B.orchardEve(C, {}); const lit = '#ffe0a0', y0 = 390, y1 = 484, hide = ['flask', 'still', 'hose', 'pipe'];
  const D = BM.duel(C, { torso: 2, head: 4, cape: 2 }, { at: [170, 452], scale: 0.88 }, { n: [292, 292], f: [270, 384] }, { lit });
  const P = BM.man(C, { at: [388, 456], scale: 0.86, pose: { torso: 3, head: 0 }, n: [500, 318], f: [492, 384], noBill: true, lit, dx: 5 });
  const al = U.fit(C, 'alchemist', { torso: 6, head: 8 }, { at: [690, 456], scale: 0.88, mirror: true, hide }, { n: [590, 322], f: [600, 384] });
  D.put(); P.put(); const lt = fn => BM.litUp(C, fn, { dx: 5, dy: 4, rim: lit }); lt(() => al.draw());
  // what each holds: a cup, a piece of bread, a spoon
  V.beaker(C, [298, 278], 10, 0.6, {}); lt(() => D.top(['hand_n']));
  B.hunk(C, [512, 300], 24, -30); P.over(['fist_n']);
  B.tableSpoon(C, [588, 350], [604, 262], 7, '#8a5a30'); lt(() => al.top(['hand_n']));
  const R = M.monk(C, { torso: 6, head: 12 }, { at: [962, 452], scale: 0.98, mirror: true, legs: null, lit: { dx: 7, rim: '#ffe8b0' } }, { n: { to: [898, 420], open: true, view: 'back', point: 170, bend: 1, drop: 34, len: 1.02, curls: [0.3, 0.35, 0.4, 0.5] }, f: { to: [806, 288], open: true, view: 'palm', point: -112, bend: 1, drop: 30, fold: [2, 3], spread: 0.04 } });
  V.bright(C, 1.12, () => R.draw({ near: false }));
  B.clothTable(C, 50, 1070, y0, y1, 34, 150);
  const bw = [836, 402], ST = [['#7a3010', '#2c0e04', '#ffa040'], ['#2c5020', '#0c1a08', '#b4ec58'], ['#1c4470', '#081828', '#b8ecff']], W0 = [9, 14, 9, 7, 8, 6, 7, 7];
  // the great bowl: the three runs climb its wall and go down in it
  PV.halo(C, bw, 150, 0.5, '#ffe0a0'); B.bigBowl(C, bw, 80, 62, { fill: ([x, y], a, b) => C.raw(`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#201612"/><path d="M${x + a * 0.2},${y + b * 0.62}q${a * 0.3},-1 ${a * 0.5},-${b * 0.4}" stroke="#ffe8b8" stroke-width="2.6" fill="none" opacity="0.7" stroke-linecap="round"/>`) });
  const W1 = [9, 14, 10, 8, 9, 7, 8, 7, 7, 6, 6, 5, 0.6];
  B.stainRun(C, [[640, 414], [690, 416], [736, 424], [762, 420], [768, 406], [776, 396], [812, 392], [856, 394]], W1, ST[2], 7);
  B.stainRun(C, [[420, 422], [510, 436], [620, 432], [710, 444], [764, 446], [786, 438], [786, 420], [794, 406], [828, 402], [866, 404]], W1, ST[1], 5);
  B.stainRun(C, [[196, 436], [290, 456], [420, 452], [560, 468], [690, 464], [780, 468], [812, 456], [812, 434], [816, 416], [846, 412], [874, 413]], W1, ST[0], 3);
  V.flagon(C, [100, 432], 0.72, 1); { A3.loaf(C, [326, 424], 40); }
  B.dish(C, [196, 428], 46, { fill: ([x, y]) => { for (const [dx, dy] of [[-16, -6], [14, -6], [0, -18]]) B.fruit(C, [x + dx, y + dy], 12, dx ? '#b8442c' : '#c88a34'); } }); B.dish(C, [420, 414], 44, { fill: ([x, y]) => { B.hunk(C, [x - 8, y - 6], 22, 10); } });
  B.bigBowl(C, [628, 398], 34, 24, { fill: ([x, y], a, b) => C.raw(`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#a8702c"/><path d="M${x - 14},${y - 1}h12M${x + 4},${y + 2}h12" stroke="#f0d090" stroke-width="3"/>`), col: '#8a6440', dark: '#2c1a0c', lite: '#e0b080' });
  V.bright(C, 1.12, () => R.top('n'));
  return C.svg(); };
