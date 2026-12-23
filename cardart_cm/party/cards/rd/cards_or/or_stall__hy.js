'use strict';
// Stall (urgent2, second try 2026-12-22). A stable by lantern light. A foe has struck through the stall doorway -> she throws her whole weight on the edge of the heavy sliding door and slams it along its rail onto the blade -> the great cleaver is caught fast between the door's edge and the post, wood splitting round it; all we see of the foe is a black glove
// on the handle in the gap. No rope. Anchor: the cleaver in the gap. Layers: stable -> dark gap, sleeve, glove -> cleaver -> post -> door, its split edge -> her, fists on the door.
const K = require('../r2kit'), PV = require('../parts_pv'), HX = require('../parts_hx'), H2 = require('../parts_hx2'), W = require('../parts_bw'), U = require('../parts_du2'), O = require('../parts_or2'), X = require('../parts_x1'), A3 = require('../parts_al3'), Y = require('../parts_x2'), Q = require('../parts_or4'), V = require('../parts_or5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_stall', { land: [740, 290] }), r = PV.rng11(6), lit = '#ffd8a0'; H2.stable(C, { L: [430, 80] }); PV.fbar(C, [[306, -10], [307, 504]], 92, { pal: { base: '#5c4028', dark: '#120b07', lite: '#8a6644', edge: '#ffd090' }, t: 7, grain: 9, seed: 31 });
  // the stall's front: post at the right, lintel, boards beyond it; the doorway dark
  C.raw(`<rect x="330" y="86" width="500" height="560" fill="#0c0807"/>`); PV.halo(C, [790, 300], 160, 0.35, '#8a6a58');
  // the foe in the doorway: hood and shoulder between door and post, its arm through the gap
  const u = [Math.cos(188 / 57.2958), Math.sin(188 / 57.2958)], w = [772, 330];
  PV.halo(C, [812, 230], 200, 0.55, '#a87c5c'); C.def('<clipPath id="stg"><path d="M740,90H870V640H740Z"/></clipPath>'); C.raw('<g clip-path="url(#stg)">'); Y.foe(C, [[880, 700], [872, 560], [858, 440], [838, 340], [826, 292]], 1.02, -1, { L: [560, 120], lit: '#ffd0a0', eyes: 'wide', seed: 5, head: 6, rimW: 4, glow: 0.4, shadow: false }); C.raw('</g>');
  Y.plankLeaf(C, [762, 100, 650], [466, 96, 656], { n: 5, lit, t: 26 }); for (const x of [528, 700]) { X.body(C, `M${x - 13},62L${x + 13},62L${x + 13},176L${x - 13},176Z`, { col: '#4a4e54', dark: '#101114', lite: '#e8d8c0', w: 4.4, r: 4 }); Y.nail(C, [x, 120], 0.8); Y.nail(C, [x, 156], 0.8); }
  // the door's edge broken in by the blade, the blade's edge sunk in it
  V.woodBite(C, 762, 262, 424, 44, { seed: 4 });
  { const a = -97 / 57.2958, v = [Math.cos(a), Math.sin(a)], p = [826, 470]; Q.T.clip(C, 'M744,60L734,300L742,340L732,380L744,640H900V60Z', () => HX.steelCleaver(C, p, v, 1, 1.62)); Q.T.line(C, [[739, 268], [735, 300], [742, 340], [733, 380], [740, 414]], 6, '#160b05', 0.9);
    PV.sleeve(C, [884, 420], [880, 560], [838, 504], 1.0, { col: '#0c0908', rim: '#e8b888', op: 0.95, hand: null, drop: 0, lw: 3.4 }); PV.gripFist(C, [p[0] - v[0] * 26, p[1] - v[1] * 26], v, 1.1, { col: '#0c0908', rim: '#ffd0a0', op: 0.95 }); }
  V.chips(C, [[748, 214, 6], [730, 196, 5], [716, 236, 4], [752, 176, 4]], { col: ['#dcb47c', '#b8864e'] });
  Y.beam(C, [896, 660], [896, 40], 78, { t: 14, grain: 16 }); Y.beam(C, [330, 66], [990, 62], 58, { t: 14, grain: 16 }); for (const x of [528, 700]) { X.body(C, `M${x - 13},50L${x + 13},50L${x + 13},176L${x - 13},176Z`, { col: '#4a4e54', dark: '#101114', lite: '#e8d8c0', w: 4.4, r: 4 }); Y.nail(C, [x, 120], 0.8); Y.nail(C, [x, 156], 0.8); C.raw(`<circle cx="${x}" cy="54" r="24" fill="#5a6068" stroke="${INK}" stroke-width="5"/><circle cx="${x}" cy="54" r="7" fill="#1a1c20"/><path d="M${x - 16},46A18,18 0 0 1 ${x},36" stroke="#ffe8c8" stroke-width="3" fill="none"/>`); }
  // the door's pull: an iron bar on two feet, near its free edge; both her fists on it
  const bx = 516, b0 = 236, b1 = 470; for (const y of [b0 + 10, b1 - 10]) X.body(C, `M${bx - 26},${y - 15}H${bx + 26}V${y + 15}H${bx - 26}Z`, { col: '#4a4e54', dark: '#101114', lite: '#e8d8c0', w: 4, r: 4 });
  const bar = () => { for (const [d, w, c2] of [[8, 20, '#0a0605'], [0, 19, INK], [0, 11, '#6c7078']]) X.line(C, [[bx + d, b0], [bx + d, (b0 + b1) / 2], [bx + d, b1]], w, c2, d ? 0.5 : 1); X.line(C, [[bx - 3, b0 + 6], [bx - 3, b1 - 6]], 2.6, '#f0dcc0', 0.8); };
  // her, all her weight on it
  const o = { at: [218, 452], scale: 1.2, torso: 22, head: 2, rot: 6, lit: { dx: -5, dy: 5, rim: lit } }; C.raw('<ellipse cx="216" cy="606" rx="200" ry="16" fill="#000" opacity="0.5" filter="url(#soft)"/>');
  const R = Q.seer(C, o, { n: { to: [bx, 400], hand: 'fist', abs: 0 }, f: { to: [bx, 306], hand: 'fist', abs: 0 } }); bar(); R.draw({ mid: () => { R.over('f', ['index', 'middle', 'ring', 'little', 'thumb']); } });
  return C.svg();
};
