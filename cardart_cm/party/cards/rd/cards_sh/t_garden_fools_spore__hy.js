'use strict';
// Fool's Spore (SE, 2026-12-23). The toadstool lawn of the Blighted Garden. The Billman has trodden on a puffball as big as a stool and it has burst: he stands in its yellow spore, grinning like a fool, his eyes gone round -> he swings his bill right round, level, at nobody -> it goes over the Alchemist, who has thrown himself down under it, both arms over his head, one eye wide with fright.
// Wide, whole figures. Anchor: the bill's haft over the Alchemist's back. Layers: hedge, lawn, ring -> puffball -> cloud behind -> track of the bill -> Billman -> Alchemist -> bill, fists -> grin -> thin spore before -> near toadstools.
const K = require('../r2kit'), BM = require('../parts_bm'), Z = require('../parts_al6'), X = require('../parts_sh4'), { G, G1, PV } = X, { hy } = K;
module.exports = () => { const C = hy.card('t_garden_fools_spore', { land: [330, 260], course: 'toxin' }), lit = '#f8f0a8', c = X.toadLawn(C);
  X.puffBurst(C, [1040, 596], 44, { whole: true, seed: 8 }); X.puffBurst(C, [134, 588], 72);
  X.sporeCloud(C, [[[[150, 500], [170, 400], [220, 290], [300, 190], [400, 130]], [16, 60, 96, 110, 60]], [[[160, 490], [120, 380], [130, 260], [200, 150], [320, 80]], [14, 46, 76, 84, 50]], [[[170, 480], [280, 420], [400, 360], [500, 320]], [10, 44, 56, 26]]], { seed: 6, op: 0.85, box: [60, 60, 540, 540] });
  const b = BM.bill(C, [222, 314], [880, 82], { side: 1, k: 0.86, hk: 1.4 }), P = BM.man(C, { at: [312, 372], scale: 0.86, pose: { torso: 6, head: -4 }, feet: { n: [226, 566], f: [416, 566] }, bill: b, n: 0.2, f: 0.38, lit, dx: -5 });
  G.shade(C, 320, 594, 170, 13, 0.6);   X.sweep(C, [[470, 66], [590, 24], [720, 16], [830, 42], [874, 84]], 11);
  X.halo(C, 0.3, () => P.putWith(b)); X.grin(C, [401, 171], 0.92, 1); X.madEye(C, [388, 142], 7);
  const ps = { torso: 53, head: -31, thigh_n: -18, shin_n: 78, thigh_f: -92, shin_f: 84 }, oo = { foot: [796, 588], scale: 0.79, mirror: true, lit: { dx: 5, dy: 4, rim: lit } }, hd = Z.al(C, ps, Object.assign({}, oo), {}).J('head');
  const R = Z.al(C, ps, oo, { n: { to: [hd[0] + 8, hd[1] - 78], hand: 'open', elbow: -1 }, f: { to: [hd[0] - 34, hd[1] - 72], hand: 'open', elbow: 1 } }); X.halo(C, 0.3, () => R.put()); G.wideEye(C, [624, 290], 1.25, -1, { skin: '#8a6048' });
  c.front(x => x < 220 || (x > 300 && x < 460) || (x > 480 && x < 1120));
  void G1; void PV; return C.svg(); };
