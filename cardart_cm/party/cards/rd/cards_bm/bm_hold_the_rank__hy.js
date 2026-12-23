'use strict';
// Hold the Rank (bm-e, 2026-12-22). Out of his own eyes. A dark guardroom, one doorway, a fire burning somewhere beyond it. Both gauntlets hold the bill levelled on the opening -> its head stands black in the light, waiting -> nobody is in the doorway yet, but on the passage wall behind it the shadow of an armed foe is already coming.
// Anchor: the bill's dark head in the light. Light: the passage. Layers: room -> doorway, passage wall, shadow -> haft, head -> far arm and fist -> near arm and fist.
const K = require('../r2kit'), BM = require('../parts_bm'), B3 = require('../parts_bm3'), PV = require('../parts_pv'), { hy } = K;
module.exports = () => { const C = hy.card('bm_hold_the_rank', { land: [560, 220] }), lit = '#ffc070'; PV.stoneRoom(C, { floorY: 452, L: [560, 300], R: 560, warm: '#7a5030', cold: '#0a080a', bw: 112, bh: 54, seed: 6, floorWarm: '#7a5430', floorCold: '#0c0908' });
  B3.roughDoor(C, { x0: 356, x1: 806, y0: 62, fy: 456, at: 0.2, seed: 5 }); B3.armedShade(C, [694, 470], 0.66, { face: -1, op: 0.8, clip: 'M358,454V66H804V454Z' });
  const a = [742, 730], t = [462, 96], b = BM.bill(C, a, t, { side: -1, k: 1.02, hk: 1.36, lift: 0.5, clean: true }); B3.farShaft(C, a, b.sock, 74, 25); b.head();
  const h = q => [a[0] + (b.sock[0] - a[0]) * q, a[1] + (b.sock[1] - a[1]) * q];
  BM.freeArm(C, [150, 760], [310, 660], h(0.68), b.a, 1.7, { far: true, lit, dx: 4, dy: 5 }); BM.freeArm(C, [1080, 880], [930, 730], h(0.4), b.a, 2.2, { lit, dx: -5, dy: 5, mir: -1 }); return C.svg(); };
