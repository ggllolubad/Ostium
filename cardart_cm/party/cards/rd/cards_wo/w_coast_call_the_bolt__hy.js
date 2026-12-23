'use strict';
// Call the Bolt (WB, 2026-12-23). Tidal rocks at low water, every hollow full of sea. From a high stone the Elementalist pulls one bolt down out of the cloud -> it strikes the wet rock in the middle -> it runs out over the wet through four soaked foes, each burning white along its own outline.
// Layers: sky, sea -> flat of rock, pools -> bolt -> runs -> far foes, near foes -> his stone, him. Anchor: the bolt's foot and its four roads.
const K = require('../r2kit'), PV = require('../parts_pv'), M2 = require('../parts_el2'), H = require('../parts_wo2'), G = require('../parts_wo1'), { hy } = K;
module.exports = () => { const C = hy.card('w_coast_call_the_bolt', { land: [690, 440] }), cold = '#dce6ff', hz = 268, S0 = [696, 462];
  H.stormSky(C, hz, { seed: 17, top: '#10141e', mid: '#2c3646', low: '#7c8c94', lite: '#b8c8e0' }); PV.halo(C, [690, 40], 330, 0.8, '#b8c8ff');
  H.nightSea(C, hz, 400, { seed: 9, rows: 4, cols: ['#142430', '#2c4854', '#7c9ca0'] });
  H.slateRock(C, [[-20, 640], [-20, 372], [120, 356], [260, 372], [390, 354], [540, 366], [700, 352], [860, 366], [1010, 350], [1140, 362], [1140, 640]], { L: [S0[0], S0[1] - 40], R: 560, warm: '#c8d8ff', col: '#68747e', seed: 6, g: 92, amb: 0.2 });
  for (const [x, y, w, h, sd] of [[470, 412, 130, 20, 3], [900, 408, 150, 20, 5], [650, 548, 230, 34, 7], [1010, 520, 120, 26, 9], [330, 520, 110, 24, 11]]) H.openWater(C, Array.from({ length: 11 }, (_, i) => [x + Math.cos(i / 11 * 6.283) * w * (0.85 + 0.2 * Math.sin(i * 2 + sd)), y + Math.sin(i / 11 * 6.283) * h * (0.85 + 0.2 * Math.sin(i * 3 + sd))]), { seed: sd, far: '#a8b8d8', near: '#1c2834', rim: '#5c7074', rip: '#f0f6ff', n: 12 });
  const F = [[398, 438, 192, 1, 4], [992, 440, 192, -1, 6], [580, 590, 246, 1, 8], [846, 592, 254, -1, 5]];
  // the roads of the bolt over the wet
  const road = (x, y, w, sd) => { const a = S0, m = [(a[0] + x) / 2 + (sd % 2 ? 16 : -14), (a[1] + y) / 2 + 8]; H.zig(C, [a, m, [x, y]], w, { seed: sd, br: 4, amp: 0.08, len: 70, glow: 1.5 }); }; for (const [x, y, h, , sd] of F) road(x, y - 4, h > 220 ? 13 : 11, sd);
  H.zig(C, [[640, -20], [668, 70], [622, 160], [690, 236], [664, 330], [S0[0], S0[1]]], 16, { seed: 12, br: 6, amp: 0.1, len: 150, glow: 1.3 });
  const foe = ([x, y, Hh, face, sd], bend, head, wp, ar) => { const k = Hh / 1.8, s = -face, z = (a, b) => [x - a * k * s, y - b * k], q = e => z(e[0], e[1]); H.struck(C, () => { H.armed(C, { rim: cold }, q(wp[0]), q(wp[1]), q(wp[2]), Hh / 640, face > 0 ? 180 - wp[3] : wp[3], { L: Hh * 0.26, lw: 2.6, ...wp[4] }); return H.foe(C, [x, y], Hh, { k: Hh / 640, face, bend: bend.map(e => -e * k * s), head, L: S0, lit: cold, rimW: 3.4, eyes: 'wide', seed: sd, mark: 'weed', sd: -1, shadow: false, armN: [q(ar[0]), q(ar[1]), { hand: 'open', flip: face < 0, lw: 2.8 }] }); }, { k: Hh / 300, seed: sd }); };
  G.shade(C, F[0][0], F[0][1], 60, 7); foe(F[0], [0, 0, -0.04, -0.12, -0.18], -20, [[-0.2, 1.36], [-0.44, 1.18], [-0.5, 1.5], -76, { side: -1 }], [[0.24, 1.14], [0.4, 1.5]]);
  foe(F[1], [0, 0, -0.04, -0.12, -0.2], -22, [[-0.2, 1.36], [-0.44, 1.18], [-0.52, 1.5], -76, { side: 1 }], [[0.24, 1.14], [0.36, 1.52]]);
  H.strikeOn(C, S0, 58, { seed: 5 });
  foe(F[2], [0, 0.02, 0, -0.1, -0.18], -24, [[-0.2, 1.36], [-0.42, 1.08], [-0.5, 1.16], -84, { kind: 'spear', L: 104, back: 262 }], [[0.26, 1.2], [0.3, 1.6]]);
  foe(F[3], [0, 0.02, 0.0, -0.1, -0.2], -20, [[-0.2, 1.36], [-0.46, 1.16], [-0.54, 1.46], -74, { side: 1 }], [[0.26, 1.08], [0.44, 1.38]]);
  H.slateRock(C, [[-20, 640], [-20, 420], [60, 404], [170, 398], [262, 408], [290, 460], [300, 540], [340, 640]], { L: [640, 380], R: 620, warm: '#c8d8ff', col: '#5c6872', seed: 12, g: 74 });
  const s = 0.6, R = M2.mage(C, { torso: -4, head: -8 }, { at: [160, 400 - 296 * s], scale: s, course: 'lightning', lit: { dx: 5, dy: 3, rim: cold } }, { f: { to: [232, 238], grip: -60, bend: 1, len: 1 }, n: { to: [284, 132], open: true, spread: 0.7, bend: 1, len: 1.15, tips: ['lightning', 'lightning', 'lightning', 'lightning', 'lightning'] } });
  G.shade(C, 160, 402, 90, 9); H.zig(C, [[300, 126], [380, 92], [470, 128], [560, 100], [648, 118]], 5, { seed: 5, br: 4, amp: 0.1, len: 60 }); R.draw(); R.eye();
  return C.svg(); };
