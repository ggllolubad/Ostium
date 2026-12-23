'use strict';
// Leap Clear (WA, 2026-12-23). Under the ladle track of the foundry. A great ladle has tipped -> the Duelist has thrown himself at the Alchemist and knocks him out from under it, both off their feet's balance to the right -> the gout of bronze stands where they stood a breath ago, its splash like a crown.
// Anchor: the crown of bronze. Layers: shed, track, ladle -> crown back -> stream -> crown front -> Alchemist -> Duelist -> sparks.
const K = require('../r2kit'), PV = require('../parts_pv'), M4 = require('../parts_al4'), U = require('../parts_du2'), G = require('../parts_wo1'), { hy } = K;
module.exports = () => { const C = hy.card('w_foundry_out_of_the_splash', { land: [280, 480], course: 'fire' }), lit = '#ffd080';
  G.foundry(C, { v: [420, 270], H: 1.5, L: [-1, 1, 2.4], cols: [[-3.0, 6], [3.6, 6], [5.4, 4]], bolt: null, spires: [[120, 90, 40], [434, 134, 34], [560, 50, 32], [760, 90, 44], [930, 40, 34]], amb: 0.26 });
  const P = [250, 520]; PV.halo(C, P, 420, 0.7, '#ff9a38'); G.track(C, -10, 1130, 26); const lip = G.greatLadle(C, [150, 176], 74, 58, { y0: 30 });
  G.shade(C, 862, 598, 130, 12); G.shade(C, 540, 592, 160, 12);
  G.bronzePool(C, P, 150, { e: 0.2 }); G.hotCrown(C, P, 74, 130, 'back'); G.lipPour(C, [lip[0] - 13, lip[1] - 30], [lip[0] - 2, lip[1] - 5], [P[0] + 6, P[1] - 14], 21); G.hotCrown(C, P, 82, 104, 'front');
  const al = M4.man(C, { torso: 14, head: -10, thigh_n: 22, shin_n: 26, thigh_f: -34, shin_f: 22 }, { at: [846, 366], scale: 0.84, rot: 6, fore: [1, 1.25], lit: { dx: 6, dy: 4, rim: lit } }, { n: { to: [1030, 300], hand: 'open' }, f: { to: [1040, 176], hand: 'open' } }); al.put();
  // both palms flat on the pack: dark gloves, fingers spread up over the copper, laid on last so that nothing glows over them
  const hn = [786, 295], hf = [775, 247], R = U.fit(C, 'duelist', { torso: 32, head: -12, cape: 50, sash: 40 }, { at: [586, 390], scale: 0.88, rot: 0, hide: ['rapier', 'dagger', 'hand_n', 'hand_f'] }, { n: [768, 306], f: [764, 244], feet: { n: [440, 540], f: [676, 574] } });
  K.lit(C, () => R.draw(), { dx: 6, dy: 4, rim: lit, solid: 1 });
  require('../parts_fix8').layGlove(C, hf, -28, 0.84, { col: '#3e2c20', lit: '#b08a5c' }); require('../parts_fix8').layGlove(C, hn, -22, 0.86, { col: '#46311f', lit: '#b8925e' });
  return C.svg(); };
