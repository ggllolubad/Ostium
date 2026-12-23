'use strict';
// Keep Watch. By night in a hill fort the Oracle sleeps on the turf; he stands over her and holds his lantern up, and the foe whose head comes over the palisade looks straight into the light.
// Anchor: the lantern in his fist and the lit hood over the stakes. Layers: night -> beam -> foe -> palisade, turf -> foe's gripping hand -> him -> lantern, his fist -> the sleeper in front.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), C6 = require('../parts_ve6'), B2 = require('../parts_bm2'), D = require('../parts_ve7'), { hy } = K;
module.exports = () => { const C = hy.card('ve_keep_watch', { land: [640, 220] }), lit = '#ffd890', lp = [636, 152]; D.hillFort(C, 'back', { L: [640, 230] });
  PV.halo(C, [640, 230], 420, 0.6, '#ffb860'); D.lampBeam(C, [650, 226], [900, 130], 120, 0.6);
  const F = B.foe(C, [902, 556], 508, -1, { bend: [0, 0, -4, -14, -26], head: 6, L: [640, 230], lit: '#ffdf9c', eyes: 'wide', seed: 6, k: 0.86 });
  V.axe(C, F, F.sh(-1), [1022, 196], [1036, 96], -104, 60, 74, -1, 54, 13);
  D.hillFort(C, 'wall', { L: [640, 230], yt: 206 });
  D.L(C, [[790, 226], [812, 236], [838, 232]], 16, '#000', 0.5, 'filter="url(#soft)"'); F.arm(F.sh(1), [798, 206], [776, 292], null); F.grip([774, 318], 2, 1.2);
  const R = M.monk(C, { torso: 2, head: 2 }, { at: [452, 322], scale: 0.82, lit: { dx: 7, rim: lit } }, { f: { to: lp, grip: 0, bend: 1, drop: 40, len: 1.1 }, n: { to: [400, 424], open: true, view: 'back', point: 128, bend: -1, drop: 26 } });
  R.shadow(452, 580, 130); PV.halo(C, [470, 220], 240, 0.3, '#ffc070'); V.bright(C, 1.18, () => R.draw(), [1.05, 1, 0.9]);
  B2.lantern(C, [lp[0], lp[1] + 4], 0, 0.95, { glow: 0.8 }); PV.halo(C, [lp[0], lp[1] + 80], 60, 0.9, '#ffd070'); V.bright(C, 1.18, () => R.top('f', ['hand']), [1.05, 1, 0.9]);
  C6.asleep(C, 'oracle', [128, 556], 0.86, 1, { col: '#5a4a72', trim: '#c8a870', len0: 400, h: 84, neck: 206, seed: 7, cut: 74 });
  return C.svg(); };
