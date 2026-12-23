'use strict';
// Alarum (helper C, 2026-12-22, third go). The open top of a watch tower at night, beacons burning on the hills. The mace, in both his fists, takes a foe in the breast -> the foe is thrown back into the rim of the great bell -> the bell kicks over and shivers: that is the alarm. His door stands by the first arch.
// Anchor: the foe's back on the bell's rim. Layers: sky, arches, floor -> door -> bell, clapper -> foe -> him, mace.
const K = require('../r2kit'), W = require('../parts_bw'), Y = require('../parts_x2'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), PV = require('../parts_pv'), X = require('../parts_x1'), Z = require('../parts_bw7'), F3 = require('../parts_fix3'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_toll_of_the_tower', { land: [790, 280] }), L = [560, 330], lit = '#ffd094'; Z.openBelfry(C);
  // his door, set down by the first arch
  Z.door(C, [[44, 150], [164, 128], [150, 556], [16, 572]], [-18, 6], { L: [560, 300], seed: 5, tally: [0.2, 0.62, 0.18] });
  // the great bell, kicked over by what has just been thrown into its rim; the clapper swings late inside it
  const b = X.greatBell(C, [846, 34], 262, 148, -34, { e: 0.26, lx: -1, seed: 6 }), hit = [b.m[0] - 148 * Math.cos(34 * Z.D2) + 4, b.m[1] + 148 * Math.sin(34 * Z.D2) - 4]; F3.clapper(C, b, 148, 0.26, -34, 66, 214, 24); b.rim();
  X.oakBeam(C, [-20, 10], [1140, 10], 50); X.oakBeam(C, [782, 38], [912, 38], 28); PV.rivet(C, [846, 38], 10, '#8a9298');
  F3.arcs(C, b.m, [[178, 28, 108, 0.9], [214, 34, 106, 0.7], [250, 40, 104, 0.5]], { w: 6.4 });
  { const k = 0.8, M0 = { rim: lit }, o = (x, y) => [hit[0] - 74 + x, hit[1] - 46 + y]; BM.foeLeg(C, M0, o(-24, 112), o(-108, 136), o(-176, 98), -62, k); BM.foeLeg(C, M0, o(-6, 128), o(-70, 190), o(-136, 212), -34, k);
    const M = Y.foe(C, [o(-64, 148), o(-8, 100), o(22, 32), o(26, -40), o(18, -66)], k, -1, { L, lit, seed: 8, head: 4, eyes: 'wide', shadow: false }); B2.dent(C, o(-28, 12), 46, 0, lit); M.arm(o(0, -26), o(-78, -48), o(-120, -104), 'open'); M.arm(o(34, 6), o(26, 96), o(92, 140), 'fist'); }
  F3.soft(C, 1022, 556, 66, 9, 0.8); C.raw('<path d="M982,527L1060,569" stroke="#000" stroke-width="12" opacity="0.7" filter="url(#soft)"/>'); F3.soft(C, 1044, 604, 34, 7, 0.75); W.battleAxe(C, [986, 520], [1052, 556], { W: 48, sd: 1 }); 
  const R = W.him(C, { torso: 22, head: -12 }, { at: [362, 384], scale: 0.84, feet: { n: [254, 566], f: [502, 552] } }, { n: { to: [532, 298], len: 1.4, bend: 1, mace: true, grip: -1, maxBend: 100 }, f: { to: [596, 296], len: 1.5, bend: 1, grip: -1, maxBend: 100 } }); R.shadow(600); R.draw(); R.top('f', ['hand']); Z.maceOn(C, R, 1.16);
  return C.svg();
};
