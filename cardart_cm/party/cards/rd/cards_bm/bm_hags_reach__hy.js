'use strict';
// Hag's Reach (bm-j, 2026-12-22). The hexweaver's hut in the bog, herbs drying in the roof. Near us she tips a sewn cloth doll forward in her fist, pins and keepsakes stuck in it -> across the hut the foe tips exactly the same way, the same pins and keepsakes in its cloak -> and it comes stumbling on the hook, its shoulder cloth drawn out tight.
// Anchor: doll and foe at one slant. Light: the peat fire, low. Layers: hut -> bill, foe, pins, cloth, horn -> him -> hexweaver, doll.
const K = require('../r2kit'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), B3 = require('../parts_bm3'), B4 = require('../parts_bm4'), B7 = require('../parts_bm7'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), W = require('../parts_bw'), U = require('../parts_du2'), { hy } = K;
module.exports = () => { const C = hy.card('bm_hags_reach', { land: [560, 260] }), lit = '#ffcf90', L = [470, 560]; B7.hagHut(C, { win: [600, 742, 160, 292] });
  const F = { L, lit, glow: 0.12, rimW: 4, shadow: false }, M0 = B2.F0(C, F); BM.shade(C, 170, 594, 140); BM.shade(C, 560, 596, 150);
  const b = BM.bill(C, [18, 190], [500, 318], { side: 1, k: 0.86, hk: 1.45 }); b.put();
  W.sword(C, [470, 598], [330, 588], { w: 10 });
  BM.foeLeg(C, M0, [606, 462], [560, 524], [590, 584], 165, 0.86); BM.foeLeg(C, M0, [634, 462], [668, 520], [716, 566], 150, 0.86);
  const M = Y.foe(C, [[630, 506], [612, 430], [580, 356], [534, 290], [500, 250]], 0.86, -1, { ...F, eyes: 'wide', seed: 5, head: 0 }); BM.clothPeak(C, M, [512, 320], [548, 396], b.heel, { w: 17, hang: 50 }); b.over(BM.HORN); M.arm([590, 376], [560, 476], [478, 506], 'fist'); B7.keepsakes(C, [612, 430], -122, 250, 'foe');
  const P = BM.man(C, { at: [160, 372], scale: 0.84, pose: { torso: -8, head: 8 }, feet: { n: [56, 578], f: [262, 582] }, bill: b, n: 0.16, f: 0.6, lit, dx: 5, noBill: true, el: { n: 1 } }); P.putWith(b, 60);
  const H = U.fit(C, 'hexweaver', { torso: -6, head: -12 }, { at: [1040, 590], scale: 1.1, mirror: true, hide: ['pin', 'poppet'] }, { n: [850, 446], f: [930, 500] }); BM.litUp(C, () => H.draw(), { rim: lit, dx: -5 }); B7.sewnDoll(C, [842, 436], -122, 250, {}); B7.keepsakes(C, [842, 436], -122, 250, 'doll'); BM.litUp(C, () => H.top(['hand_n']), { rim: lit, dx: -5 }); return C.svg(); };
