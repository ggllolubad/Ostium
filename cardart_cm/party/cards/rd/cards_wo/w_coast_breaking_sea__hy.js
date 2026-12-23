'use strict';
// Breaking Sea (WB, 2026-12-23). A strand under a black sky, a wreck's ribs on it. The Vessel kneels at the edge and holds his hands low over the wash -> a wave six men high stands up over the strand, its lip already falling, lightning walking in its glass -> three foes stand under it.
// Layers: sky -> wave -> backwash, strand -> wreck -> foes -> him. Anchor: the wave over the three small black figures.
const K = require('../r2kit'), PV = require('../parts_pv'), M4 = require('../parts_ve4'), W5 = require('../parts_bw5'), H = require('../parts_wo2'), G = require('../parts_wo1'), { hy } = K;
module.exports = () => { const C = hy.card('w_coast_breaking_sea', { land: [420, 260] }), lit = '#c8f0e8';
  H.stormSky(C, 430, { seed: 6 });
  C.raw(`<rect x="-10" y="436" width="1140" height="60" fill="${H.lin(C, [0, 436], [0, 496], [[0, '#8ca8a4'], [0.3, '#4c7478'], [1, '#24444c']])}"/>`); H.ripples(C, [600, 1120, 438, 490], 26, { col: '#f0faf4', op: 0.8, seed: 4 });
  H.wreck(C, [1196, 492], 0.9, { far: 0.22, seed: 3, mast: false }); H.ripples(C, [700, 960, 478, 492], 9, { col: '#f0faf4', op: 0.9, seed: 9 });
  H.breaker(C, [[600, 512], [500, 492], [412, 440], [366, 356], [372, 252], [416, 166], [492, 122], [574, 116], [642, 150], [676, 206]], [[-60, 600], [-60, 520], [-60, 420], [-60, 310], [-50, 200], [70, 112], [240, 50], [430, 28], [604, 74], [692, 194]], { seed: 6, bolts: [[[[70, 486], [130, 410], [92, 330], [160, 240], [148, 170], [230, 100]], 8], [[[318, 480], [262, 410], [300, 330], [256, 236], [318, 150], [400, 78]], 7]] });
  H.strand(C, [[-20, 500], [200, 508], [460, 500], [700, 492], [900, 478], [1140, 470]], { seed: 7 });
  H.wash(C, [[-30, 498], [160, 492], [420, 496], [640, 486], [860, 482], [820, 500], [640, 512], [520, 536], [360, 524], [200, 540], [60, 528], [-30, 544]], { foam: 8, op: 0.6, cols: ['#f4faf6', '#5c908c', '#182c32'], dir: [-1, -0.1], seed: 5 });
  W5.foam(C, [[-20, 500], [120, 496], [280, 504], [430, 506], [560, 512], [700, 498], [860, 484], [1000, 478]], [16, 22, 12, 24, 20, 10, 6, 2], 0, { s: 0.8, n: 190, lite: '#ffffff', mid: '#d0e4e0', deep: '#3c6468', seed: 9 });
  const q = (p, k) => (a, b) => [p[0] + a * k, p[1] - b * k];
  const foe = (p, Hh, face, sd, bend, head, wp, arms) => { const k = Hh / 1.8, z = q(p, k); H.armed(C, { rim: lit }, ...wp.slice(0, 3).map(e => z(...e)), Hh / 640, wp[3], { lw: 2.2, L: Hh * 0.26, back: 40, ...wp[4] }); H.foe(C, p, Hh, { k: Hh / 660, face, bend: bend.map(e => e * k), head, L: [380, 120], lit, rimW: 2.6, eyes: 'wide', seed: sd, mark: 'weed', sd: -face, low: true, armN: [z(...arms[0]), z(...arms[1]), { lw: 2.4, ...arms[2] }] }); };
  foe([486, 548], 176, -1, 4, [0, 0, 0.04, 0.1, 0.14], -18, [[0.2, 1.36], [0.46, 1.2], [0.54, 1.54], -76, { kind: 'axe', side: 1 }], [[-0.3, 1.1], [-0.42, 1.52], { hand: 'open', flip: true }]);
  foe([606, 578], 204, -1, 6, [0.1, 0.06, 0.04, 0.1, 0.16], -24, [[0.2, 1.36], [0.42, 1.06], [0.5, 1.2], -86, { kind: 'spear', L: 128, back: 380 }], [[-0.26, 1.18], [-0.36, 1.58], { hand: 'open', flip: true }]);
  foe([738, 548], 170, -1, 9, [-0.1, -0.04, 0.02, 0.1, 0.16], -14, [[0.2, 1.36], [0.42, 1.14], [0.5, 1.46], -76, { kind: 'axe', side: 1 }], [[-0.3, 1.02], [-0.42, 1.36], { hand: 'open', flip: true }]);
  G.shade(C, 1000, 604, 130, 12, 0.7);
  const R = M4.monk(C, { torso: 24, head: -14 }, { at: [1010, 468], scale: 0.76, mirror: true, legs: { n: { a: [1084, 590], k: [1018, 588] }, f: { a: [926, 572] } }, lit: { dx: 5, dy: 4, rim: '#d8f4ec' } }, { n: { to: [874, 476], flat: true, flip: true, point: 176, bend: 1, len: 1.12, hand: 88 }, f: { to: [862, 398], open: true, view: 'back', point: 176, bend: 1, len: 1.15, spread: 0.12, hand: 82 } }); R.draw();
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
