'use strict';
// Drag Under (bm, 2026-12-22). A mill weir at dusk. A foe tried to wade it below the sill -> from the stone bank he has the bill's hook in its belt and leans back with all his weight -> it is hauled off its feet and through the falling water toward him; where it breaks the surface water is flung up and blue sparks crawl over the wet.
// Anchor: the hook in the belt. Light: the sunset behind the mill. Layers: weir -> splash behind -> foe -> belt, bill, belt's loop -> splash in front, sparks -> him on the bank.
const K = require('../r2kit'), BM = require('../parts_bm'), PV = require('../parts_pv'), Y = require('../parts_x2'), T = require('../parts_tu'), { hy } = K;
module.exports = () => { const C = hy.card('bm_drag_under', { land: [420, 330] }), lit = '#ffd0a8', L = [600, 260]; BM.weir(C, { xb: 750, yb: 500 });
  BM.splash(C, [330, 520], 190, 120, { seed: 8, side: [1, 0.8], n: 20 });
  const clip = 'du' + C.id_(); C.def(`<clipPath id="${clip}"><path d="M-10,-10H1130V520Q460,548 400,536T200,528T-10,530Z"/></clipPath>`); C.raw(`<g clip-path="url(#${clip})">`);
  const M = Y.foe(C, [[230, 590], [270, 530], [330, 460], [402, 384], [452, 322]], 0.98, 1, { L, lit, glow: 0.14, rimW: 4, wind: 0, eyes: 'wide', seed: 5, head: -10, shadow: false, far: { el: [330, 300], wr: [276, 226], hand: 'open' } }); C.raw('</g>');
  M.arm([420, 400], [520, 452], [590, 400], 'open'); PV.wetRuns(C, [404, 380], [[-30, 90, 5], [10, 70, 4], [34, 110, 5]]);
  const b = BM.bill(C, [1046, 196], [322, 428], { side: -1, k: 0.96, hk: 1.45 });
  b.put(); void T; const P = BM.man(C, { at: [902, 330], scale: 0.84, mirror: true, pose: { torso: -14, head: 8 }, feet: { n: [1006, 474], f: [812, 474] }, bill: b, n: 0.2, f: 0.55, lit, dx: -5, noBill: true }); P.put();
  BM.beltPulled(C, [238, 492], [392, 478], b.heel, 26);
  T.arcs(C, [[[250, 520], [180, 548]], [[420, 520], [520, 556]], [[180, 470], [120, 520]], [[330, 440], [300, 500]]], { w: 4 });
  BM.splash(C, [350, 556], 230, 84, { seed: 5, side: [1, 0.9], n: 46, skip: M.eyesAt }); return C.svg(); };
