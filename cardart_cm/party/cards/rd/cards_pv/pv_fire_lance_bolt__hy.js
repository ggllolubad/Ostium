'use strict';
// Fire-Lance Bolt (pv-b1, 2026-12-22). The head of a timber bridge at night, its gate-house burning. A heavy bolt comes flying in from the right with a fire-tube lashed along its shaft -> the tube is lit and roars ahead of the bolt's own point -> its jet is already in the faces of the two foes who hold the bridge; their hoods are alight before the iron arrives.
// Anchor: the jet. Layers: night, gate-house, deck -> foes -> jet -> bolt and tube -> sparks.
const K = require('../r2kit'), T9 = require('../parts_pvt'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), S = require('../parts_pvs'), G = S.G, { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_fire_lance_bolt', { land: [420, 280] }), lit = '#ffc070', L = [600, 260]; T9.gate().bridgehead(C);
  const B = Y.foe(C, [[112, 556], [114, 478], [116, 400], [114, 330], [108, 290]], 0.66, 1, { L, lit, eyes: 'wide', seed: 6, head: -10, rimW: 3.6, glow: 0.12 }); B.arm([104, 342], [48, 376], [42, 304], 'open', true); T9.fire(C, [[76, 206], [104, 204], [128, 226]], 74, { n: 3, seed: 9, lean: -0.2 });
  const A1 = Y.foe(C, [[402, 650], [404, 550], [396, 450], [372, 360], [342, 312]], 0.96, 1, { L, lit, eyes: 'wide', seed: 5, head: -22, rimW: 4.4, glow: 0.12 }); A1.arm([346, 402], [282, 474], [244, 546], 'open', true); A1.cleaver([396, 416], [474, 500], [552, 470], -48, -1);
  const tip = [640, 300], u = [-0.985, 0.174], l = Math.hypot(...u); u[0] /= l; u[1] /= l;
  const n = C.body.length, V = T9.lance().fireLance(C, tip, u, 640, 26), m = V.mouth; PV.log('fl', JSON.stringify(m));
  { const g = C.body.splice(n); PV.halo(C, [470, 250], 280, 0.7, '#ff9a34'); C.body.push(...g); } Z.fireJet(C, [m, [m[0] - 130, m[1] - 2], [560, 238], [470, 248], [402, 250]], 15, 48, { seed: 6 });
  PV.bolt(C, tip, u, 640, { w: 26, head: 'broad', keep: [0, 152], vane: '#f0dcb0' });
  return C.svg();
};
