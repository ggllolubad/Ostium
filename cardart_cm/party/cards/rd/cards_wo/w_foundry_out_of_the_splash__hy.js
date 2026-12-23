'use strict';
// Leap Clear (WA, 2026-12-23). Under the ladle track of the foundry. A great ladle has tipped -> the Duelist has thrown himself at the Alchemist and knocks him out from under it, both off their feet's balance to the right -> the gout of bronze stands where they stood a breath ago, its splash like a crown.
// Anchor: the crown of bronze. Layers: shed, track, ladle -> crown back -> stream -> crown front -> Alchemist -> Duelist -> sparks.
const K = require('../r2kit'), PV = require('../parts_pv'), M4 = require('../parts_al4'), U = require('../parts_du2'), G = require('../parts_wo1'), { hy } = K;
module.exports = () => { const C = hy.card('w_foundry_out_of_the_splash', { land: [280, 480], course: 'fire' }), lit = '#ffd080';
  G.foundry(C, { v: [420, 270], H: 1.5, L: [-1, 1, 2.4], cols: [[-3.0, 6], [3.6, 6], [5.4, 4]], bolt: [[640, -10], [622, 60], [648, 120], [630, 200], [642, 240]], spires: [[120, 90, 40], [560, 50, 32], [760, 90, 44], [930, 40, 34]], amb: 0.26 });
  const P = [250, 520]; PV.halo(C, P, 420, 0.7, '#ff9a38'); G.track(C, -10, 1130, 26); const lip = G.greatLadle(C, [150, 176], 74, 58, { y0: 30 });
  G.shade(C, 862, 598, 130, 12); G.shade(C, 540, 592, 160, 12);
  G.bronzePool(C, P, 150, { e: 0.2 }); G.hotCrown(C, P, 74, 130, 'back'); G.hotStream(C, lip, [P[0], P[1] - 16], 24, 27); G.hotCrown(C, P, 82, 104, 'front');
  const al = M4.man(C, { torso: 14, head: -4, thigh_n: 16, shin_n: 10, thigh_f: -12, shin_f: 20 }, { at: [842, 372], scale: 0.84, mirror: true, rot: 24, fore: [1, 1.25], lit: { dx: 6, dy: 4, rim: lit } }, { n: { to: [986, 330], hand: 'open' }, f: { to: [1020, 160], hand: 'open' } }); al.put();
  const R = U.fit(C, 'duelist', { torso: 34, head: -14, cape: 50, sash: 40 }, { at: [572, 390], scale: 0.88, rot: 0, hide: ['rapier', 'dagger'] }, { n: [788, 300], f: [780, 250], feet: { n: [414, 540], f: [650, 574] } });
  K.lit(C, () => R.draw(), { dx: 6, dy: 4, rim: lit, solid: 1 });
  return C.svg(); };
