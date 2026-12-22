'use strict';
// Cordial, al_snatch_from_the_door (B+ pass 2026-12-22). The door itself: black stone, grey light behind it, mist over the sill. The duelist is half through, his boots still across the threshold. He has gone down on one
// knee this side of it, one arm under the duelist's shoulders, and is hauling him in -> the cordial waits warm in his free hand, and its light has reached the duelist's face. Layers: hall, door -> mist -> duelist -> him -> arm -> flask.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), U = require('../parts_du2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_snatch_from_the_door', { land: [640, 400] }), c = A3.deathDoor(C), cold = '#e0e6ee', warm = '#ffd080';
  const od = { at: [424, 520], scale: 1.0, rot: 40, mirror: true, hide: ['rapier', 'dagger'] }, D = U.fit(C, 'duelist', { torso: 0, head: 10, cape: 0 }, od, { n: [470, 566], f: [420, 556], feet: { n: [214, 548], f: [176, 524] } }), S = D.J('upperarm_n'); PV.log('al_snatch', `D head ${D.bbox('head').map(Math.round)} sh ${S.map(Math.round)} ${D.J('upperarm_f').map(Math.round)}`);
  const FL = [796, 312], o = { at: [896, 416], scale: 1.04, mirror: true, hide: ['flask', 'apron'] }, R = A.fig(C, { torso: 20, head: 14, thigh_n: 4, shin_n: 86, thigh_f: -84, shin_f: 84 }, o, { f: [S[0] + 34, S[1] + 26], n: [FL[0] + 4, FL[1] + 10] }); PV.log('al_snatch', `dn ${R.dn} df ${R.df} head ${R.bbox('head').map(Math.round)}`); A2.shadow(C, 890, 596, 220, 15); K.lit(C, () => R.draw(), { dx: -7, dy: 3, rim: cold });
  A2.shadow(C, 400, 590, 280, 16); K.lit(C, () => D.draw(), { dx: -6, dy: -3, rim: cold });
  PV.halo(C, [FL[0], FL[1] - 40], 200, 0.5, warm); A2.bigFlask(C, FL, 0, 1.0, '#f0a030', { shape: 2, level: 0.8 }); R.top(['hand_n']); PV.halo(C, [FL[0], FL[1] - 30], 40, 0.4, '#fff0b0');
  return C.svg();
};
