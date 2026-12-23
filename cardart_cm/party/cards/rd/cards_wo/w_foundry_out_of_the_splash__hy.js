'use strict';
// Leap Clear (WA, 2026-12-23). Under the ladle track of the foundry. A great ladle has tipped -> the Duelist has thrown himself at the Alchemist and knocks him out from under it, both off their feet's balance to the right -> the gout of bronze stands where they stood a breath ago, its splash like a crown.
// Anchor: the crown of bronze. Layers: shed, track, ladle -> crown back -> stream -> crown front -> Alchemist -> Duelist -> sparks.
const K = require('../r2kit'), PV = require('../parts_pv'), M4 = require('../parts_al4'), U = require('../parts_du2'), G = require('../parts_wo1'), { hy } = K;
module.exports = () => { const C = hy.card('w_foundry_out_of_the_splash', { land: [280, 480], course: 'fire' }), lit = '#ffd080';
  G.foundry(C, { v: [420, 270], H: 1.5, L: [-1, 1, 2.4], cols: [[-3.0, 6], [3.6, 6], [5.4, 4]], bolt: [[448, -10], [426, 44], [450, 84], [430, 116], [434, 136]], spires: [[120, 90, 40], [434, 134, 34], [560, 50, 32], [760, 90, 44], [930, 40, 34]], amb: 0.26 });
  const P = [250, 520]; PV.halo(C, P, 420, 0.7, '#ff9a38'); G.track(C, -10, 1130, 26); const lip = G.greatLadle(C, [150, 176], 74, 58, { y0: 30 });
  G.shade(C, 862, 598, 130, 12); G.shade(C, 540, 592, 160, 12);
  G.bronzePool(C, P, 150, { e: 0.2 }); G.hotCrown(C, P, 74, 130, 'back'); G.lipPour(C, [lip[0] - 13, lip[1] - 30], [lip[0] - 2, lip[1] - 5], [P[0] + 6, P[1] - 14], 21); G.hotCrown(C, P, 82, 104, 'front');
  const al = M4.man(C, { torso: 14, head: -10, thigh_n: 22, shin_n: 26, thigh_f: -34, shin_f: 22 }, { at: [846, 366], scale: 0.84, rot: 6, fore: [1, 1.25], lit: { dx: 6, dy: 4, rim: lit } }, { n: { to: [1030, 300], hand: 'open' }, f: { to: [1040, 176], hand: 'open' } }); al.put();
  const hn = [738, 300], hf = [742, 236], R = U.fit(C, 'duelist', { torso: 32, head: -12, cape: 50, sash: 40 }, { at: [536, 390], scale: 0.88, rot: 0, hide: ['rapier', 'dagger', 'hand_n', 'hand_f'] }, { n: [718, 302], f: [722, 240], feet: { n: [394, 540], f: [630, 574] } });
  const g = s => M4.gloveOut(C, R.J('forearm_' + s), s === 'n' ? hn : hf, { hand: 'open', k: 0.9, s: 25, cut: 0.62, lit: { dx: 2, dy: 1.4, rim: '#c8a060' } });
  g('f'); K.lit(C, () => R.draw(), { dx: 6, dy: 4, rim: lit, solid: 1 }); g('n');
  return C.svg(); };
