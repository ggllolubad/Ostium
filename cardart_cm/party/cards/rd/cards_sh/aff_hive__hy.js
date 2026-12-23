'use strict';
// Venom Tremor (SC, 2026-12-23). The plain at the foot of the Venom Spires under a violet sky. A wasp of the hive has left its sting in the Duelist's sword hand and flies off without it -> the finger round it has swollen purple, green in its veins -> the hand will not be still: it shakes in three outlines, the fingers open -> his rapier is already falling.
// Close. Anchor: the stung finger. All in one enlarged group. Layers: sky, spires, plain -> wasp -> him -> rapier -> after-images of forearm, hand and sting -> the hand itself -> near sleeve.
const K = require('../r2kit'), U = require('../parts_du2'), E6 = require('../parts_el6'), D = require('../parts_wo4'), X = require('../parts_sh3'), { H, G, G1, PV } = X, { hy } = K;
module.exports = () => { const C = hy.card('aff_hive', { land: [640, 300], course: 'toxin' }), hz = 392, z = 1.24;
  C.raw(`<g transform="translate(${-40 * z},${-112 * z}) scale(${z})">`);
  D.hiveSky(C, hz, { seed: 31, cols: ['#1c1230', '#4c3870', '#a88cd0', '#f0e4fc'] }); for (const [x, h, w, z0, sd] of [[470, 200, 34, 0.74, 41], [600, 130, 24, 0.82, 43], [330, 140, 24, 0.84, 47], [790, 210, 38, 0.66, 45]]) D.spire(C, [x, hz + 6], h, w, { haze: z0, seed: sd, pits: 6 });
  D.spirePlain(C, hz, { L: [560, 520], seed: 16 }); D.spire(C, [1010, 640], 900, 170, { seed: 22, pits: 26, green: 5, side: 2, lx: -1, top: 0.4 }); D.wasp(C, [764, 190], 0.86, -22, { wing: 0.9, out: false, flip: false });
  const lit = { dx: -5, dy: 4, rim: '#e8d8ff', solid: 1 }, at = [186, 664], s = 1.5, op = { at, scale: s, hide: ['rapier', 'dagger', 'upperarm_n', 'forearm_n', 'hand_n'] }, R = U.fit(C, 'duelist', { torso: 2, head: 10, cape: 6 }, op, { f: [360, 560] }), RA = U.fit(C, 'duelist', { torso: 2, head: 6 }, { at, scale: s }, { n: [330, 420] });
  X.halo(C, 0.12, () => K.lit(C, () => R.draw(), lit)); const el = [376, 452], wr = [520, 366];
  // the rapier, let go
  { const g = [616, 474]; for (const [x, y, l] of [[590, 446, 34], [640, 448, 44], [700, 462, 40], [770, 480, 44], [840, 498, 36]]) C.raw(`<path d="M${x - 1.6},${y}L${x},${y - l}L${x + 1.6},${y}Z" fill="#f4ecff" opacity="0.7"/>`); U.rapier(C, g, 14, 330, { k: 1.05 }); }
  // forearm, hand and sting
  const FO = G.limbOf([[368, 452], [440, 416], [514, 370]], [33, 31, 22]), O6 = { side: 1, sk: '#b88c6c', light: 0, spread: 1.15, fg: { index: { d: -26 }, thumb: { d: -66 }, middle: { d: 4 }, ring: { d: 18, b: [10, 14] }, little: { d: 34, b: [12, 16] } } };
  const arm = () => { const hh = E6.hand6(C, [wr[0] + 4, wr[1] - 3], -24, 0.78, O6); hh.draw(); const P = hh.P, PF = X.swollenFinger(C, P(90, -29), P(206, -84), [13, 17, 22, 22, 15]);
    X.body(C, FO.d, { col: '#4a4034', dark: '#120c0a', lite: '#d8c4e8', w: 5, r: 14, sh: [3, 10] }); for (const t of [0.3, 0.55]) G.line(C, [FO.P(t, -0.9), FO.P(t + 0.05, 0), FO.P(t, 0.9)], 2.8, '#15100c', 0.6); const cf = [FO.P(0.86, -1.2), FO.P(1.02, -1.24), FO.P(1.05, 0), FO.P(1.02, 1.24), FO.P(0.86, 1.2), FO.P(0.89, 0)]; X.body(C, X.S(cf, true, 0.5), { col: '#5c4c3a', dark: '#15100c', lite: '#e0cce8', w: 4.4, r: 6 });
    const sp = PF(0.5, -0.7); D.sting(C, [sp[0], sp[1] + 7], 112, 84, 11, { keep: 14, knot: false, bead: false, seed: 4, bend: 0.12 }); C.raw(`<ellipse cx="${sp[0] + 3}" cy="${sp[1] - 2}" rx="9" ry="4.4" fill="none" stroke="#3c0c24" stroke-width="2.6"/>`); G.clearDrop(C, [sp[0] - 9, sp[1] + 5], 3.6, { col: '#b8f050', rim: '#2c4c0c' }); };
  X.ghosts(C, arm, el, [[-4, 10, 5.6, 1], [3, -10, -5.6, 1]], { op: 0.95, fill: 0.4, ink: 3.4 }); arm();
  X.swing(C, RA, 'upperarm_n', 'forearm_n', el, { dx: -3, dy: 3, rim: '#c8b0e8' });
  C.raw('</g>'); return C.svg(); };
