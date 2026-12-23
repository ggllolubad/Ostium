'use strict';
// Thunderbolt (batch du-H, 2026-12-22). A street under flood by night. He comes from the right, long and low, one knee nearly in the water -> the bolt leaves his point and runs ahead of him over the flood -> it goes into the armed foe, which is thrown back off its feet -> the whole street of water lies lit white under it.
// Anchor: the bolt and the light under it. Layers: houses -> water -> its light -> foe -> bolt -> him, blade -> spray.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), B = require('../parts_bw3'), H = require('../parts_du8'), { hy } = K;
module.exports = () => { const C = hy.card('du_thunder_lunge', { land: [420, 330] }), L = [420, 330], lit = '#e4e8ff'; H.floodStreet(C);
  const M = Y.foe(C, [[292, 606], [290, 530], [274, 450], [248, 376], [226, 334]], 0.8, 1, { L, lit, eyes: 'wide', glow: 0.26, rimW: 4.6, head: -18, seed: 5, wind: 0.5, shadow: false });
  M.arm([282, 392], [338, 360], [330, 272], 'open', true); M.axe([222, 390], [104, 404], [54, 326], -98, 104, 60, 1, 70); H.wash(C, 286, 600, 130, 5);
  const o = { at: [866, 412], scale: 0.94, mirror: true, hide: ['rapier', 'dagger'] }, g = [672, 390], a = 178;
  const R = U.fit(C, 'duelist', { torso: 46, head: -34, cape: 58, sash: 60 }, o, { n: g, f: [984, 262], feet: { n: [724, 588], f: [1098, 572] }, heel: { f: 26 } });
  U.rapier(C, g, a, 182, { k: 1.4 }); K.lit(C, () => R.draw(), { dx: -7, dy: -3, rim: '#eef0ff' }); R.top(['hand_n']);
  PV.halo(C, [410, 330], 300, 0.6, '#8c9cf8');
  H.strike(C, [[494, 392], [440, 334], [366, 352], [282, 432]], 18, { seed: 21, end: 0.9, amp: 0.17, seg: 21, side: [[0.14, -64, 150], [0.36, -100, 140], [0.5, 66, 130], [0.68, -76, 110], [0.8, 84, 90]] }); H.strike(C, [[490, 396], [450, 410], [380, 408], [284, 436]], 7, { seed: 3, glow: 0.5, seg: 24, amp: 0.26, end: 0.6 });
  H.crackle(C, [282, 440], [[0, 0, 104, 110], [0, -6, -128, 90], [-6, 0, 160, 70]], 9, 5);
  H.wash(C, 724, 602, 110, 8); H.wash(C, 1080, 590, 76, 4); B.rain(C, 80, 26, { col: '#dfe4ff', op: 0.4 });
  return C.svg(); };
