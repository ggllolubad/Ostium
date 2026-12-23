'use strict';
// Drag Under (bm, 2026-12-22). A mill weir at dusk. A foe tried to wade it below the sill -> from the stone bank he has the bill's hook in its belt and leans back with all his weight -> it is hauled off its feet and through the falling water toward him; where it breaks the surface water is flung up and blue sparks crawl over the wet.
// Anchor: the hook in the belt. Light: the sunset behind the mill. Layers: weir -> splash behind -> foe -> belt, bill, belt's loop -> splash in front, sparks -> him on the bank.
const K = require('../r2kit'), BM = require('../parts_bm'), PV = require('../parts_pv'), Y = require('../parts_x2'), T = require('../parts_tu'), { hy } = K;
module.exports = () => { const C = hy.card('bm_drag_under', { land: [420, 330] }), lit = '#ffd0a8', L = [600, 260]; BM.weir(C, { xb: 750, yb: 500 });
  BM.splash(C, [330, 520], 190, 120, { seed: 8, side: [1, 0.8], n: 20 });
  const clip = 'du' + C.id_(); C.def(`<clipPath id="${clip}"><path d="M-10,-10H1130V520Q460,548 400,536T200,528T-10,530Z"/></clipPath>`); C.raw(`<g clip-path="url(#${clip})">`);
  const b = BM.bill(C, [1062, 122], [408, 416], { side: -1, k: 0.96, hk: 1.5 }); b.put(); C.raw('</g>'); C.raw(`<g clip-path="url(#${clip})">`);
  const M = Y.foe(C, [[196, 610], [240, 540], [300, 464], [366, 388], [412, 322]], 0.96, 1, { L, lit, glow: 0.14, rimW: 4, wind: 0, eyes: 'wide', seed: 5, head: 8, shadow: false, far: { el: [430, 462], wr: [506, 484], hand: 'open' } }); C.raw('</g>');
  M.arm([330, 420], [262, 410], [192, 464], 'fist'); C.raw(`<path d="${K.smooth([[322, 372], [374, 362], [398, 462], [350, 486], [296, 450], [290, 408]], true, 0.7)}" fill="#0c0807"/>`); BM.clothPull(C, M, [372, 366], [392, 462], b.heel, { w: 17, tuft: 6, hang: 62 }); b.over(BM.HORN);
  const P = BM.man(C, { at: [916, 304], scale: 0.84, mirror: true, pose: { torso: -16, head: 10 }, feet: { n: [1030, 474], f: [806, 474] }, bill: b, n: 0.17, f: 0.52, lit, dx: -5, noBill: true, el: { n: -1 } }); P.put(); C.raw('<g clip-path="url(#dg)">'); C.def('<clipPath id="dg"><rect x="640" y="-20" width="520" height="660"/></clipPath>'); b.put(); C.raw('</g>'); P.over(['fist_f', 'arm_n', 'spaulder', 'fist_n']);
  T.arcs(C, [[[250, 520], [180, 548]], [[420, 520], [520, 556]], [[180, 470], [120, 520]], [[300, 450], [330, 510]]], { w: 4 });
  BM.splash(C, [330, 556], 230, 90, { seed: 5, side: [1, 0.9], n: 46, skip: M.eyesAt }); return C.svg(); };
