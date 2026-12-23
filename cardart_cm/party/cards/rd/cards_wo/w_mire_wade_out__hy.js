'use strict';
// Wade Out (WB, 2026-12-23). The stake road over the fen in the morning mist. The Billman hauls himself by a stake out of the green pool on to a sunken plank: one boot up, one leg still in -> black mud to his thighs -> it slides off him and takes the green skin along.
// Layers: sky, far stakes -> scum, his open wake -> planks -> stake, bill, him -> mud, green rags -> water at his leg. Anchor: fists on the stake, the mud on his legs.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), H = require('../parts_wo2'), G = require('../parts_wo1'), { hy } = K;
module.exports = () => { const C = hy.card('w_mire_wade_out', { land: [560, 400] }), lit = '#f4f0c0', hz = 262;
  H.fenSky(C, hz, { top: '#7c8464', mid: '#b0b48c', low: '#e4e2b8', sun: [860, 120, 40], seed: 9, tree: '#94986c', clouds: 6 });
  H.scum(C, hz + 6, 622, { cols: ['#74863a', '#c0cc64', '#2c3818'], seed: 8, skip: (x, y) => y > 300 && x > 600 && Math.abs(y - (448 + (x - 700) * -0.12)) < 16 + (y - 300) * 0.3 });
  C.raw(`<rect x="-10" y="${hz - 50}" width="1140" height="150" fill="${H.lin(C, [0, hz - 50], [0, hz + 100], [[0, '#e4e2b8', 0], [0.4, '#e4e2b8', 0.9], [1, '#e4e2b8', 0]])}"/>`);
  for (const [x, y, h, w, l, k] of [[30, 330, 90, 12, 6, 0.6], [110, 318, 74, 10, -4, 0.68], [178, 310, 62, 8, 4, 0.74], [236, 303, 54, 7, 3, 0.8], [980, 352, 110, 16, -8, 0.5], [1080, 372, 140, 20, 8, 0.4], [900, 336, 90, 12, 5, 0.6]]) H.stakeAt(C, [x, y], [x + l, y - h], w, { far: k, seed: x, mist: '#d8d8b0' });
  // the wake he has torn in the skin
  C.raw(H.P0(H.G0([[1140, 372], [980, 396], [820, 420], [690, 446], [600, 486], [590, 580], [700, 604], [830, 548], [980, 484], [1140, 440]]), H.lin(C, [0, 380], [0, 590], [[0, '#4c5438'], [0.4, '#1c2114'], [1, '#0c0f09']]), 'stroke="#c0cc64" stroke-width="5" stroke-opacity="0.8"')); H.ripples(C, [620, 1100, 400, 560], 26, { seed: 5, col: '#e4ecb4', op: 0.6 });
  H.board(C, [-20, 420], [420, 446], [30, -26], 20, { seed: 7 }); H.stakeAt(C, [150, 470], [156, 300], 24, { seed: 3, tide: false });
  H.board(C, [-20, 486], [640, 512], [46, -44], 30, { seed: 4 });
  const s = 0.92, b = BM.bill(C, [846, 474], [706, 22], { k: s, hk: 1.35, side: -1 }), o = { at: [676, 338], scale: s, mirror: true, pose: { torso: 10, head: 0 }, feet: { f: [530, 464], n: [800, 594] }, free: { f: [452, 196], n: [448, 262] }, gripA: { f: -86, n: -86 }, noBill: true, lit, dx: 5 };
  H.stakeAt(C, [434, 498], [456, 146], 36, { seed: 6 }); G.shade(C, 520, 490, 80, 9, 0.7); C.raw(H.P0(H.G0([[450, 492], [480, 484], [520, 487], [560, 480], [606, 486], [596, 496], [560, 497], [530, 503], [486, 499]]), '#1a130d', 'stroke="#060403" stroke-width="3"'));
  const P = BM.man(C, o); b.put(); C.def(`<clipPath id="wob"><path d="M-60,-60H1180V528H644V700H-60Z"/></clipPath>`); C.raw('<g clip-path="url(#wob)">'); P.put(); C.raw('</g>');
  { const st = (q, w) => C.raw(`<path d="${H.G0(q, false)}" stroke="#0e0805" stroke-width="${w + 4.5}" fill="none"/><path d="${H.G0(q, false)}" stroke="#4e301c" stroke-width="${w}" fill="none"/><path d="${H.G0(q.map(e => [e[0] - w * 0.3, e[1]]), false)}" stroke="#a87c50" stroke-width="1.4" fill="none" opacity="0.7"/>`); st([[704, 168], [684, 206], [656, 254], [634, 300]], 8); st([[708, 184], [738, 200], [766, 214]], 7); st([[752, 226], [770, 220], [786, 212]], 7); P.over(['arm_n']); }
  const J = n => P.J(n), wl = 528; H.mudLeg(C, J('thigh_f'), J('shin_f'), J('foot_f'), 31, { t0: 0.16, seed: 4, green: 0.5, runs: 6 });
  C.def(`<clipPath id="wol"><path d="M-10,-10H1130V${wl}H-10Z"/></clipPath>`); C.raw('<g clip-path="url(#wol)">'); H.mudLeg(C, J('thigh_n'), J('shin_n'), J('foot_n'), 33, { t0: 0.24, seed: 7, green: 0.9, runs: 6, hang: true }); C.raw('</g>');
  // the water closes over his boot; mud and skin slide back into it
  const k = J('shin_n'), a = J('foot_n'), wx = k[0] + (a[0] - k[0]) * (wl - k[1]) / (a[1] - k[1]);
  C.raw(H.P0(H.G0([[wx - 70, wl + 4], [wx - 30, wl - 3], [wx + 34, wl - 2], [wx + 70, wl + 4], [wx + 40, wl + 58], [wx - 40, wl + 58]]), '#10130b', H.blur(C, 2))); H.rings(C, [wx, wl + 4], 48, 0.22, 3, { col: '#e8ecb0', w: 4, seed: 6 }); H.crownLow(C, [wx, wl + 6], 46, 34, { n: 9, cols: ['#e8e8b0', '#8c9450', '#10130b'], seed: 8 });
  H.sedge(C, [1052, 612], 90, 170, { seed: 5 }); P.over(['fist_f', 'fist_n']); console.log(J('thigh_n'), J('shin_n'), J('foot_n'), J('thigh_f'), J('shin_f'), J('foot_f'), P.headBox);
  return C.svg(); };
