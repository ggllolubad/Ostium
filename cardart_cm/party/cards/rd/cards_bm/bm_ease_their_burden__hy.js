'use strict';
// Ease Their Burden (bm-f, 2026-12-22). A well-house in the evening. The oracle stands shaking with her hands drawn in -> he has come to her side and put his big hand on her shoulder -> the heavy black mantle that lay on her is drawn off her shoulder, along his arm and over his own, and he takes it without a word.
// Anchor: the hand on the shoulder. Light: the lamp, up right. Layers: house -> oracle -> him, bill in the crook of his arm -> mantle along the arm -> hand.
const K = require('../r2kit'), LV = require('../parts_lvm'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), B3 = require('../parts_bm3'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), W = require('../parts_bw'), U = require('../parts_du2'), { hy } = K;
module.exports = () => { const C = hy.card('bm_ease_their_burden', { land: [500, 280] }), lit = '#ffdca0'; require('../parts_or2').wellHouse(C, {}); PV.halo(C, [640, 220], 460, 0.45, '#ffd898');
  const oo = { at: [390, 590], scale: 1.34, hide: [] }, O = require('../parts_or2').orac(C, 'oracle', { torso: -8, head: -6 }, oo, { n: [462, 520], f: [474, 492], open: 'nf' }); const orac = () => BM.litUp(C, () => O.draw(), { dx: 5, dy: 4, rim: lit, k: 1.35 }); const sh = O.J('upperarm_n'), h = [sh[0] + 2, sh[1] - 38];
  const b = BM.bill(C, [846, 900], [840, 20], { side: 1, k: 1.22, hk: 1.3, clean: true });
  const P = BM.man(C, { at: [668, 636], scale: 1.24, mirror: true, pose: { torso: 0, head: 12 }, bill: b, n: b.haft(0.5), f: h, open: { f: 150 }, lit, dx: 5, noBill: true, el: { n: 1, f: 1 } }); orac(); P.put(); LV.calm(C, () => LV.again(C, orac), 0.4); LV.calm(C, () => LV.again(C, () => P.put()), 0.5); b.put(); LV.top(C, P, ['arm_n', 'spaulder', 'fist_n']);
  const c = P.S.f; LV.mantle(C, h, c, { lit });
  LV.calm(C, () => LV.solid(C, () => require('../parts_or2').palm(C, [h[0] + 12, h[1] + 2], 158, 1.3, { skin: '#6a4a30', spread: 0.34, curl: 0.02, flip: true })), 0.1); return C.svg(); };
