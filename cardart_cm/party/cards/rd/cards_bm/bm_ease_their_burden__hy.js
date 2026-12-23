'use strict';
// Ease Their Burden (bm-f, 2026-12-22). A well-house in the evening. The oracle stands shaking with her hands drawn in -> he has come to her side and put his big hand on her shoulder -> the heavy black mantle that lay on her is drawn off her shoulder, along his arm and over his own, and he takes it without a word.
// Anchor: the hand on the shoulder. Light: the lamp, up right. Layers: house -> oracle -> him, bill in the crook of his arm -> mantle along the arm -> hand.
const K = require('../r2kit'), LV = require('../parts_lvm'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), B3 = require('../parts_bm3'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), W = require('../parts_bw'), U = require('../parts_du2'), { hy } = K;
module.exports = () => { const C = hy.card('bm_ease_their_burden', { land: [500, 280] }), lit = '#ffdca0'; require('../parts_or2').wellHouse(C, { L: [736, 120] }); PV.halo(C, [640, 220], 460, 0.45, '#ffd898');
  const oo = { at: [390, 590], scale: 1.34, hide: [] }, O = require('../parts_or2').orac(C, 'oracle', { torso: -8, head: -6 }, oo, { n: [462, 520], f: [474, 492], open: 'nf' }); const orac = () => BM.litUp(C, () => O.draw(), { dx: 5, dy: 4, rim: lit, k: 1.35 }); const sh = O.J('upperarm_n'), h = [sh[0] + 2, sh[1] - 38];
  const b = BM.bill(C, [846, 900], [840, 20], { side: 1, k: 1.22, hk: 1.3, clean: true });
  const P = BM.man(C, { at: [668, 636], scale: 1.24, mirror: true, pose: { torso: 0, head: 12 }, bill: b, n: b.haft(0.5), f: h, open: { f: 150 }, lit, dx: 5, noBill: true, el: { n: 1, f: 1 } }); orac(); P.put(); LV.calm(C, () => LV.again(C, orac), 0.4); LV.calm(C, () => LV.again(C, () => P.put()), 0.5); b.put(); LV.top(C, P, ['arm_n', 'spaulder', 'fist_n']);
  const c = P.S.f; LV.sharedCloak(C, h, c, { lit }); 
  // his arm lies over the cloak along her shoulders; the front of the cloak falls from HIS shoulder over the root of that arm, so it comes out from under the cloth
  C.def('<clipPath id="etb"><path d="M200,280H519V500H200Z"/></clipPath>'); C.raw('<g clip-path="url(#etb)">'); LV.calm(C, () => LV.solid(C, () => P.over(['arm_f'])), 0.35); C.raw('</g>'); LV.cloakFront(C, c, { lit });
  LV.calm(C, () => require('../parts_fix8').layGlove(C, [h[0] + 22, h[1] + 6], 178, 1.12, { lit, flip: true, col: '#6a4a30', fan: 0.7 }), 0.1); return C.svg(); };
