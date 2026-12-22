'use strict';
// Cordial, al_snatch_from_the_door (B+ pass 2026-12-22). The door itself: black stone, grey light behind it, mist over the sill. The duelist is half through, his boots still across the threshold. He has gone down on one
// knee this side of it, one arm round the duelist's back, behind head and shoulders, and holds the weight up -> with the other he tips the warm cordial to the duelist's lips. Layers: hall, door -> mist -> duelist -> him -> arm -> flask.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), U = require('../parts_du2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_snatch_from_the_door', { land: [640, 400] }), c = A3.deathDoor(C), cold = '#e0e6ee', warm = '#ffd080';
  const od = { at: [470, 536], scale: 1.0, rot: 46, mirror: true, hide: ['rapier', 'dagger'] }, D = U.fit(C, 'duelist', { torso: 0, head: -26, cape: 0 }, od, { n: [500, 580], f: [440, 560], feet: { n: [226, 556], f: [186, 532] } }), S = D.J('upperarm_n'), dh = D.bbox('head'); PV.log('al_snatch', `D head ${dh.map(Math.round)} sh ${S.map(Math.round)} el ${D.J('forearm_n').map(Math.round)} pel ${D.J('thigh_n').map(Math.round)}`);
  const LP = [625, 339], k = 0.86, fa = -168, FL = [LP[0] - Math.sin(fa / 57.3) * 92 * k, LP[1] + Math.cos(fa / 57.3) * 92 * k], WR = [650, 424], o = { at: [862, 412], scale: 1.04, mirror: true, hide: ['flask', 'apron', 'hand_f'] }, R = A.fig(C, { torso: 14, head: 8, thigh_n: 4, shin_n: 86, thigh_f: -84, shin_f: 84 }, o, { f: [WR[0] - 14, WR[1]], n: [FL[0] + 10, FL[1] + 2] }); PV.log('al_snatch', `dn ${R.dn} df ${R.df} head ${R.bbox('head').map(Math.round)} FL ${FL.map(Math.round)}`); A2.shadow(C, 880, 596, 220, 15); K.lit(C, () => R.draw(), { dx: -7, dy: 3, rim: cold });
  A2.shadow(C, 430, 594, 280, 16); K.lit(C, () => D.draw(), { dx: -6, dy: -3, rim: cold });
  PV.halo(C, FL, 170, 0.45, warm); A2.bigFlask(C, FL, fa, k, '#f0a030', { shape: 2, level: 0.8, cork: null }); A.gobs(C, [[LP[0] - 3, LP[1] + 5, 3.4, 1.7, 1.6]], { body: '#f0a030', lite: '#fff4c8', deep: '#3a1c08' }); R.top(['upperarm_n', 'forearm_n']); A2.elbowSleeve(C, R, 'n', { from: 0.3, to: 0.5 }); R.top(['hand_n']);
  return C.svg();
};
