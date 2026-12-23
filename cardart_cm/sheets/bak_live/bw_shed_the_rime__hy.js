'use strict';
// Icicle Fringe (repair 2026-12-22). Under the eaves of a timber hall, snow on its thatch: he puts his shoulder to the corner post and heaves -> the whole fringe of
// long icicles breaks off the eave and comes down on three foes: some still falling, some bursting on their hoods and arms.
// Anchor: the eave's edge. Layers: night, hall wall -> foes -> falling ice behind -> eave, thatch, what still hangs -> post -> him -> bursting ice in front.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), { hy, f, smooth, INK } = K, { D } = W;
module.exports = () => {
  const C = hy.card('bw_shed_the_rime', { land: [700, 300] }), r = PV.rng11(6), L = [520, 60], lit = '#cfe4f2';
  const E = W.eaveHall(C); 
  const foe = (sp, k, face, o) => PV.cloak(C, Object.assign({ spine: sp, k, face, L, lit, eyes: 'wide', glow: 0.24 }, o));
  foe([[1066, 612], [1070, 530], [1060, 450], [1036, 392], [1024, 360]], 0.8, -1, { seed: 4, head: 14, near: { el: [1002, 480], wr: [980, 408], hand: 'open' }, far: { el: [1096, 440], wr: [1096, 344], hand: 'open' } });
  foe([[540, 616], [546, 540], [562, 470], [588, 416], [602, 390]], 0.76, 1, { seed: 7, head: 20, far: { el: [640, 500], wr: [664, 570], hand: 'open' }, near: { el: [512, 420], wr: [520, 326], hand: 'open', sh: [560, 440] } });
  for (const [x, y, l, w, a] of [[536, 176, 84, 10, 4], [664, 196, 120, 12, -4], [716, 236, 78, 9, 7], [768, 160, 110, 12, 3], [884, 240, 92, 10, -8], [946, 176, 104, 11, 5], [1052, 180, 84, 10, -5]]) W.icicle(C, [x, y], l, w, { seed: x, a, off: 1 });
  foe([[872, 650], [870, 584], [856, 530], [832, 490], [820, 464]], 0.98, -1, { seed: 9, head: 22, eyes: 'shut', near: { el: [752, 566], wr: [728, 486], hand: 'open' }, far: { el: [946, 540], wr: [966, 466], hand: 'open' } });
  E.post(); E.eave();
  const R = W.him(C, { torso: 22, head: -6 }, { at: [258, 366], scale: 0.92, feet: { n: [110, 556], f: [286, 562] } }, { n: { to: [404, 392], len: 1.4, bend: 1, open: true, curl: 0.4 } });
  R.shadow(604); R.draw(); E.postFront(); R.top('n', ['fore', 'hand']);
  // the shaken post and thatch: cracks of frost, snow sliding off the edge
  for (const [x, y, z] of [[470, 150, 16], [560, 176, 12], [690, 158, 18], [908, 172, 14], [1060, 160, 17]]) C.raw(`<path d="${smooth(Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 6.283, m = z * (0.8 + r() * 0.5); return [x + Math.cos(a) * m * 1.4, y + Math.sin(a) * m]; }), true, 0.9)}" fill="#eef6fa" stroke="#3a607e" stroke-width="2.4"/>`);
  // bursting on hoods and hands
  W.icicle(C, [820, 176], 124, 15, { seed: 3, a: 3, off: 1 }); W.iceBurst(C, [826, 326], 86, { seed: 4, n: 18 }); W.iceBurst(C, [612, 272], 62, { seed: 9, n: 12 }); W.iceBurst(C, [1098, 300], 54, { seed: 13, n: 10 });
  for (const [x, y, l, w, a] of [[498, 520, 60, 9, 82], [902, 594, 66, 10, -78], [690, 590, 40, 8, 66]]) W.icicle(C, [x, y], l, w, { seed: x, a, off: 1 });
  PV.snowFall(C, 50, 5);
  return C.svg();
};
