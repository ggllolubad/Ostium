'use strict';
// Shield Wall (WC, 2026-12-23). A bridge of ice over a burning cleft. The Alchemist has caught fire and is down behind them -> the Bulwark and the Pursuivant have set door and pavise edge over edge -> the scalding steam blown at them along the bridge breaks on the two shields and goes up over them.
// Anchor: the lap of the two shields. Layers: cleft, bridge -> steam behind -> Pursuivant, pavise -> Bulwark, door, fingers -> Alchemist, flames -> steam on the shields.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), X = require('../parts_x1'), Z = require('../parts_pv3'), G4 = require('../parts_pv4'), A = require('../parts_al'), A2 = require('../parts_al2'), M4 = require('../parts_al4'), { overEdge } = require('../parts_grip'), G = require('../parts_wo1'), I = require('../parts_wo3'), { hy } = K;
module.exports = () => { const C = hy.card('w_rime_shield_wall', { land: [640, 330], course: 'fire' }), lit = '#ffe0b4';
  I.iceBridge(C, { gap: [330, 640], cracks: [] });
  const st = { body: '#dcd4d0', shade: '#7c8c98', lite: '#ffffff' };
  G.steamCloud(C, [[[1140, 250], [1010, 210], [930, 120], [820, 40], [640, 20], [470, 30], [380, 0], [420, -40], [1140, -40]]], { ...st, seed: 9, thin: 0.42, op: 0.7, tear: 80, blur: 3 });
  const pv = G4.man(C, { torso: 14, head: 0, thigh_f: -20, thigh_n: 16 }, { at: [640, 334], scale: 0.82, lit: { dx: 5, dy: 4, rim: lit } }, { n: { to: [740, 304], hand: 'fist', grip: -90 }, f: { to: [756, 244], hand: 'fist', grip: -90 } }); G.shade(C, 640, 580, 150, 10); G.clip(C, 'M-10,-10H1130V622H604V440H-10Z', () => pv.put());
  G.shade(C, 830, 570, 110, 9); I.curvedPavise(C, [742, 922, 150, 562], { seed: 6, boss: 0.32 }); I.hoarOn(C, [[752, 568], [832, 580], [914, 566]], 8, { seed: 5 });
  const R = W.him(C, { torso: 16, head: -4 }, { at: [476, 366], scale: 0.88, feet: { n: [368, 574], f: [576, 574] }, lit: { dx: 5, dy: 4, rim: lit } }, { n: { to: [596, 336], len: 1.4, bend: 1, grip: -80 }, f: { to: [616, 226], len: 1.5, bend: 1, grip: -80 } });
  R.shadow(604); G.shade(C, 700, 594, 120, 10); R.draw(); X.frontDoor(C, [[608, 190], [776, 174], [784, 576], [614, 598]], { th: 18, seed: 4 }); overEdge(C, [606, 326], 4, 1.0, { lit });
  const al = M4.man(C, { torso: 34, head: 10, thigh_n: -6, shin_n: 84, thigh_f: -84, shin_f: 80 }, { at: [150, 452], scale: 0.8, fore: [1, 1.25], lit: { dx: 4, dy: 3, rim: '#ffc070' } }, { n: { to: [262, 420], hand: 'open' }, f: { to: [286, 330], hand: 'open' } }); C.raw('<g transform="translate(20,0)">'); G.shade(C, 170, 602, 150, 12);
  PV.halo(C, [180, 260], 230, 0.8, '#ff9a38'); A2.tornFire(C, [A2.tongue([120, 330], -112, 190, 40, -14, 2), A2.tongue([170, 250], -98, 200, 44, 16, 3), A2.tongue([90, 440], -120, 150, 34, -18, 4), A2.tongue([230, 240], -80, 130, 28, 16, 5), A2.tongue([60, 520], -110, 120, 28, 14, 6), A2.tongue([280, 260], -70, 90, 20, 18, 7)], [], { seed: 5, warp: 30, r: [6, 13, 22], eat: 0.2, glow: 0.8 });
  al.put();
  A2.tornFire(C, [A2.tongue([196, 330], -104, 110, 22, -16, 8), A2.tongue([232, 300], -86, 80, 16, 16, 9), A2.tongue([160, 380], -112, 100, 20, 14, 10), A2.tongue([110, 480], -100, 110, 24, -16, 11), A2.tongue([70, 560], -96, 90, 22, 12, 12), A2.tongue([160, 520], -88, 80, 16, -14, 13), A2.tongue([262, 420], -80, 60, 12, 16, 14)], [], { seed: 9, warp: 26, r: [4, 10, 16], eat: 0.5, glow: 0.4 });
  C.raw('</g>');
  // the steam: a jet from the right, breaking on the shields, up over them and along the ice
  
  G.steamCloud(C, [[[1150, 300], [1000, 262], [940, 196], [900, 146], [850, 118], [790, 116], [800, 74], [880, 56], [950, 100], [1010, 170], [1150, 216]], [[1150, 380], [1010, 420], [950, 500], [900, 574], [950, 612], [1040, 600], [1090, 540], [1150, 500]]], { ...st, seed: 14, thin: 0.34, op: 0.9, tear: 56, blur: 2 });
  G.steamCloud(C, [[[1150, 290], [1040, 286], [980, 268], [926, 210], [896, 250], [914, 330], [900, 420], [922, 480], [980, 420], [1040, 392], [1150, 396]]], { ...st, body: '#f4f0ec', seed: 21, thin: 0.16, op: 1, tear: 40, blur: 1.2 });
  for (const [a, b] of [[[1150, 322], [960, 262]], [[1150, 334], [930, 306]], [[1150, 344], [936, 372]], [[1150, 352], [980, 420]]]) C.raw(I.P0(A.ribD([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 3], b], [1, 6, 0.6], 20, 0.3, 4), '#ffffff', `opacity="0.8" ${G.blur(C, 2)}`)); G.spray(C, [912, 260], 11, 130, 190, 300, { seed: 5, z: 4.6, x: 16, col: '#ffffff' });
  void A2; return C.svg(); };
