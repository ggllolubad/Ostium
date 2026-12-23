'use strict';
// Sweep (batch du-F, 2026-12-22). A salt marsh at sunset. He goes down on his front leg and brings the long blade round flat at the height of a knee -> every reed in its way is a stump, the whole band of plumes hangs in the air -> two foes have jumped, too late: the blade is through the first one's shins.
// Anchor: the level blade. Layers: marsh -> standing reeds -> far foe, near foe -> swish -> him -> blade -> flying plumes -> stumps.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), W = require('../parts_bw'), T = require('../parts_du6'), { hy } = K;
module.exports = () => { const C = hy.card('du_sweep', { land: [700, 460] }), L = [640, 300], lit = '#ffc878', r = PV.rng11(6); T.saltMarsh(C, { sun: [560, 296] });
  for (let i = 0; i < 9; i++) T.reedStem(C, 1010 + i * 15 + r() * 8, 560 + r() * 20, 250 + r() * 90, 7, 10 + r() * 24, { seed: i + 3 });
  const F0 = B2.F0(C, { L, lit, glow: 0.2 });
  T.ell(C, 752, 588, 96, 9, '#000', 0.5, 'filter="url(#soft)"'); T.ell(C, 992, 576, 84, 8, '#000', 0.5, 'filter="url(#soft)"');
  // the far one, off to the right, knees up
  BM.foeLeg(C, F0, [980, 400], [932, 452], [958, 506], 150, 0.78); BM.foeLeg(C, F0, [1004, 400], [980, 462], [1012, 510], 150, 0.78);
  const A2 = Y.foe(C, [[1002, 436], [1006, 380], [1006, 316], [996, 250], [984, 206]], 0.72, -1, { L, lit, eyes: 'wide', seed: 9, head: 8, rimW: 3.8, glow: 0.16, shadow: false }); A2.arm([976, 262], [930, 316], [902, 390], 'open'); A2.axe([1010, 262], [1066, 230], [1078, 160], -100, 74, 50, 1, 50);
  // the near one
  BM.foeLeg(C, F0, [790, 400], [778, 462], [816, 530], 146, 0.92); BM.foeLeg(C, F0, [742, 396], [682, 440], [706, 528], 158, 0.92);
  const A1 = Y.foe(C, [[768, 440], [772, 380], [770, 318], [756, 236], [740, 184]], 0.86, -1, { L, lit, eyes: 'wide', seed: 5, head: 12, rimW: 4, glow: 0.16, shadow: false }); A1.arm([752, 256], [676, 236], [628, 168], 'open'); A1.sword([786, 262], [850, 214], [846, 132], -78, 150, 10);
  const arc = Array.from({ length: 17 }, (_, i) => { const t = (196 - i * 12.6) * U.D2; return [470 + Math.cos(t) * 440, 500 + Math.sin(t) * 62]; }); B2.trail(C, arc, 34, { op: 0.7, side: -1, pw: 0.8 });
  const o = { at: [226, 420], scale: 0.96, hide: ['rapier', 'dagger'] }, g = [400, 482], a = 1; U.feetShadow(C, [80, 340], 600, 1);
  const R = U.fit(C, 'duelist', { torso: 52, head: -30, cape: 40, sash: 40 }, o, { n: g, f: [130, 260], feet: { n: [336, 566], f: [60, 572] }, heel: { f: 30 } });
  T.steel(C, g, a, 372, { w: 10, part: 'blade', wet: [0.74, 0.98] }); K.lit(C, () => R.draw(), { dx: 5, dy: 4, rim: lit }); T.steel(C, g, a, 100, { k: 1.3, part: 'hilt' }); R.top(['hand_n']);
  BM.cut(C, [[674, 474], [694, 480], [716, 474]], 15, [[8, 34, 6]], { seed: 4 });
  T.gobs(C, [[738, 478, 9, 0.1, 1.8], [764, 462, 7, -0.3, 1.7], [790, 480, 8, 0.1, 1.7], [838, 466, 6, -0.3, 1.8], [866, 480, 5, 0, 1.6]]);
  for (const [x, y, an, l, L2] of [[458, 404, -64, 30, 76], [500, 300, -76, 38, 92], [530, 392, -30, 28, 78], [544, 330, -82, 40, 96], [596, 386, -52, 34, 86], [612, 318, -20, 30, 84], [636, 424, -14, 24, 74], [660, 366, -98, 30, 80], [856, 424, -34, 30, 84], [872, 356, -74, 38, 90], [930, 440, -10, 26, 76], [1062, 410, -46, 32, 86]]) T.cutReed(C, [x, y], an, l, 7, L2, x);
  let x = 388; for (let i = 0; i < 40 && x < 1130; i++) { x += 9 + r() * r() * 46; T.reedStem(C, x, 606 + r() * 20, 58 + r() * 26, 6.5 + r() * 2.5, (r() - 0.5) * 20, { cut: true, seed: i }); }
  return C.svg(); };
