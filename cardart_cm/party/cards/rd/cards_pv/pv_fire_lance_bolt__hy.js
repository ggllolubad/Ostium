'use strict';
// Fire-Lance Bolt (pv-b1, 2026-12-22). The head of a timber bridge at night, its gate-house burning. A heavy bolt comes flying in from the right with a fire-tube lashed along its shaft -> the tube is lit and roars ahead of the bolt's own point -> its jet is already in the faces of the two foes who hold the bridge; their hoods are alight before the iron arrives.
// Anchor: the jet. Layers: night, gate-house, deck -> foes -> jet -> bolt and tube -> sparks.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_fire_lance_bolt', { land: [420, 280] }), lit = '#ffc070', L = [600, 260]; Z.bridgehead(C);
  const B = Y.foe(C, [[150, 560], [150, 474], [142, 390], [122, 312], [102, 268]], 0.8, 1, { L, lit, eyes: 'wide', seed: 6, head: -20, rimW: 4, glow: 0.12 }); B.arm([118, 330], [56, 384], [40, 300], 'open', true);
  const A1 = Y.foe(C, [[372, 650], [374, 550], [364, 450], [336, 360], [306, 312]], 0.96, 1, { L, lit, eyes: 'wide', seed: 5, head: -22, rimW: 4.4, glow: 0.12 }); A1.arm([362, 412], [456, 462], [520, 400], 'open', true); A1.cleaver([312, 402], [250, 490], [192, 548], 150, 1);
  const tip = [640, 300], u = [-0.985, 0.174], l = Math.hypot(...u); u[0] /= l; u[1] /= l;
  const n = C.body.length, V = Z.fireLance(C, tip, u, 640, 26), bolt = C.body.splice(n), m = V.mouth; PV.log('fl', JSON.stringify(m));
  PV.halo(C, [470, 250], 280, 0.7, '#ff9a34'); Z.fireJet(C, [m, [m[0] - 130, m[1] - 2], [540, 236], [420, 240], [336, 228]], 15, 50, { seed: 6 }); Z.burning(C, [[128, 208, 110, 34, -18]], 9);
  C.body.push(...bolt);
  return C.svg();
};
