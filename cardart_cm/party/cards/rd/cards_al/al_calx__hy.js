'use strict';
// Calx (B+ pass 2026-12-22). A dressing tent behind the field, its flap tied back. Close: the duelist's bare forearm lies across a keg, laid open;
// the Alchemist packs white calx on it with his fist from the bowl in his other hand -> the powder heaps on the cut, clings in it and drinks the
// blood; dust sifts down. The duelist takes it through his teeth, head turned away.
// Layers: tent -> duelist -> keg -> bare arm, cut -> heap -> Alchemist -> bowl -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), A2 = require('../parts_al2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_calx', { land: [560, 400] }); A2.fieldTent(C); const r = PV.rng11(4);
  const el = [352, 470], fs = [588, 448], oD = { cls: 'duelist', at: [172, 690], scale: 1.86, hide: ['rapier', 'dagger'] }, D = A.fig(C, { torso: 12, head: -10 }, oD, { n: fs, f: [330, 640] }); PV.log('al_calx', `D ${D.dn} el ${D.J('forearm_n').map(Math.round)} hand ${D.J('hand_n').map(Math.round)} head ${D.bbox('head').map(Math.round)}`); K.lit(C, () => D.draw(), { dx: 7, dy: 3, rim: '#f0e0b8' });
  // the keg
  const v = A.lathe(C, [480, 640], [[0, 150], [70, 164], [150, 156]], { e: 0.17, col: '#7a5636', dark: '#1e1209', lite: '#d8b080', w: 4.4, top: 'flat', lx: 1 }); for (const h of [34, 118]) A.seam(C, v, h, { nr: 0 });
  D.top(['upperarm_n', 'forearm_n', 'hand_n']);
  // sleeve rolled above the elbow, the forearm bare to the glove
  const B = A2.bareArm(C, [392, 414], [556, 446], 42, 31), at = B.at; { const q = [[-0.1, -1.18], [0.09, -1.16], [0.13, 0], [0.08, 1.2], [-0.12, 1.22], [-0.06, 0]].map(e => at(...e)); C.cel(smooth(q, true, 0.8), '#5a4a42', { w: 5, tone: 0.35, hatch: 0.2 }); for (const o of [-0.7, -0.2, 0.35, 0.8]) C.raw(`<path d="M${at(-0.07, o).map(f)}L${at(0.09, o + 0.08).map(f)}" stroke="#1a1210" stroke-width="3"/>`); }
  D.top(['hand_n']);
  U.rent(C, [at(0.13, -0.3), at(0.5, -0.04), at(0.98, 0.02)], 14, [], { seed: 4, lit: '#f0c0a0', cloth: '#6a3a2c', flap: 0.4 }); for (const [t, o, l, w] of [[0.25, 0.1, 74, 5.5], [0.9, 0.2, 40, 4]]) U.blood(C, at(t, o), l, w, Math.round(t * 20));
  // the heap: on the cut from wrist side to elbow side, spilling down the near flank
  A2.calxHeap(C, [at(0.4, 0.06), at(0.5, 0.0), at(0.66, 0.02), at(0.86, 0.08)], 34, { seed: 5 }); A2.calxHeap(C, [at(0.46, 0.66), at(0.58, 0.54), at(0.76, 0.6)], 13, { seed: 9 });
  // the keg's top under it is dusted
  for (let i = 0; i < 90; i++) { const a = r() * 6.28, k = Math.sqrt(r()); C.raw(`<circle cx="${f(500 + Math.cos(a) * k * 96)}" cy="${f(498 + Math.sin(a) * k * 13)}" r="${f(1 + r() * 2.6)}" fill="#f0ece0" opacity="0.8"/>`); }
  const R0 = A.fig(C, { torso: 12, head: 20 }, { at: [886, 640], scale: 1.6, mirror: true, hide: ['flask'] }, { n: [538, 384], f: [690, 500] }); PV.log('al_calx', `A ${R0.dn} ${R0.df} head ${R0.bbox('head').map(Math.round)} hf ${R0.J('hand_f').map(Math.round)}`); K.lit(C, () => R0.draw(), { dx: -7, dy: 3, rim: '#f0e0b8' });
  // the bowl of calx in his other hand
  { const b = [676, 544], w = A.lathe(C, b, [[0, 26], [8, 40], [30, 58], [46, 62]], { e: 0.28, col: '#7a6a58', dark: '#1c150e', lite: '#e0ccaa', top: 'open', inside: '#2a2018', w: 4, lx: -1 }); A2.calxHeap(C, [[b[0] - 50, b[1] - 46], [b[0], b[1] - 40], [b[0] + 50, b[1] - 46]], 30, { seed: 7 }); R0.top(['hand_f']); }
  A.siftFan(C, [[524, 400], [514, 424], [508, 450]], 20, 34, { seed: 5, n: 150, cols: ['#ffffff', '#e8e4d8', '#c8c4b8', '#f4f0e6'], puff: '#e8e4d8', op: 0.22 }); A.siftFan(C, [[472, 470], [470, 510], [474, 550]], 10, 26, { seed: 8, n: 120, cols: ['#ffffff', '#e8e4d8', '#c8c4b8'], puff: '#e8e4d8', op: 0.2 });
  R0.top(['forearm_n', 'hand_n']); for (let i = 0; i < 30; i++) { C.raw(`<circle cx="${f(500 + r() * 60)}" cy="${f(394 + r() * 24)}" r="${f(1 + r() * 2.6)}" fill="#f4f0e6"/>`); }
  A2.zoom(C, 1.2, [520, 420], [540, 392]);
  return C.svg();
};
