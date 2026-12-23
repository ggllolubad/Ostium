'use strict';
// Fire-Lance Bolt (pv-b1, 2026-12-22). The head of a timber bridge at night, its gate-house burning. A heavy bolt comes flying in from the right with a fire-tube lashed along its shaft -> the tube is lit and roars ahead of the bolt's own point -> its jet is already in the faces of the two foes who hold the bridge; their hoods are alight before the iron arrives.
// Anchor: the jet. Layers: night, gate-house, deck -> foes -> jet -> bolt and tube -> sparks.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), S = require('../parts_pvs'), G = S.G, { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_fire_lance_bolt', { land: [420, 280] }), lit = '#ffc070', L = [600, 260]; S.burningGate().bridgehead(C);
  const B = Y.foe(C, [[112, 556], [114, 478], [116, 400], [114, 330], [108, 290]], 0.66, 1, { L, lit, eyes: 'wide', seed: 6, head: -10, rimW: 3.6, glow: 0.12 }); B.arm([104, 342], [48, 376], [42, 304], 'open', true);
  const A1 = Y.foe(C, [[402, 650], [404, 550], [396, 450], [372, 360], [342, 312]], 0.96, 1, { L, lit, eyes: 'wide', seed: 5, head: -22, rimW: 4.4, glow: 0.12 }); A1.arm([392, 412], [486, 462], [550, 400], 'open', true); A1.cleaver([346, 402], [272, 446], [246, 488], 94, 1);
  const tip = [640, 300], u = [-0.985, 0.174], l = Math.hypot(...u); u[0] /= l; u[1] /= l;
  const n = C.body.length, V = Z.fireLance(C, tip, u, 640, 26), bolt = C.body.splice(n), m = V.mouth; PV.log('fl', JSON.stringify(m));
  PV.halo(C, [470, 250], 280, 0.7, '#ff9a34'); Z.fireJet(C, [m, [m[0] - 130, m[1] - 2], [560, 238], [470, 248], [402, 250]], 15, 48, { seed: 6 }); S.onFire(C, [128, 232], 46, 80, { n: 1, seed: 9, lean: -0.3 });
  C.body.push(...bolt);
  return C.svg();
};
